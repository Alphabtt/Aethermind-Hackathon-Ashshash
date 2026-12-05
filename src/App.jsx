import React, { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { Avatar, Brand, Button, Icon, IconButton, LanguageSwitch, reduceMotion } from './ui.jsx';
import { Borrower, BorrowerHelp, BorrowerPassbook } from './borrower.jsx';
import { OfficerCollections, OfficerFollowUp, OfficerOutbox, OfficerShift } from './officer.jsx';
import { ManagerApprovals, ManagerBorrowers, ManagerCases, ManagerHandover, ManagerOverview, ManagerPar30, ManagerSettings } from './manager.jsx';
import { NgoAudit, NgoBranches, NgoExceptions, NgoOverview, NgoReports, NgoRules, NgoStaff } from './ngoAdmin.jsx';
import { Dialogs } from './dialogs.jsx';
import { Landing } from './landing.jsx';
import { StoryEmbed } from './story/embed.jsx';
import { StoryPage } from './story/StoryPage.jsx';
import {
  accountById,
  branchById,
  branchSummary,
  byId,
  CASH_REF_AMINA,
  DEMO_DATE,
  dispatch,
  EMBED,
  getDemo,
  getSession,
  NGO_NAME,
  NGO_NAME_BN,
  openDiscrepancyCount,
  pendingApprovalCount,
  PRIMARY_ID,
  primary,
  signInAccount,
  signOutAccount,
  statement,
  subscribe,
  subscribeSession,
  WALLET_REF_AMINA,
} from './demo.js';
import { fmtMoney, getLang, setLang, subscribeLang, tr } from './i18n.js';

const roleNav = {
  ngo_admin: [
    { bn: 'ওভারভিউ', en: 'Overview', shortBn: 'ওভারভিউ', shortEn: 'Overview', icon: 'home', route: 'ngo-admin' },
    { bn: 'শাখাসমূহ', en: 'Branches', shortBn: 'শাখা', shortEn: 'Branches', icon: 'card', route: 'ngo-admin/branches' },
    { bn: 'কর্মী ও অ্যাক্সেস', en: 'Staff & access', shortBn: 'কর্মী', shortEn: 'Staff', icon: 'users', route: 'ngo-admin/staff' },
    { bn: 'নীতিমালা', en: 'Rules', shortBn: 'নীতিমালা', shortEn: 'Rules', icon: 'sliders', route: 'ngo-admin/rules' },
    { bn: 'ব্যতিক্রম', en: 'Exceptions', shortBn: 'ব্যতিক্রম', shortEn: 'Exceptions', icon: 'alert', route: 'ngo-admin/exceptions' },
    { bn: 'রিপোর্ট ও PAR30', en: 'Reports', shortBn: 'রিপোর্ট', shortEn: 'Reports', icon: 'chart', route: 'ngo-admin/reports' },
    { bn: 'অডিট ইতিহাস', en: 'Audit', shortBn: 'অডিট', shortEn: 'Audit', icon: 'book', route: 'ngo-admin/audit' },
    { bn: 'লগআউট', en: 'Sign out', icon: 'logout', action: 'signOut', utility: true },
  ],
  manager: [
    { bn: 'ওভারভিউ', en: 'Overview', shortBn: 'ওভারভিউ', shortEn: 'Overview', icon: 'home', route: 'manager' },
    { bn: 'হস্তান্তর ও ক্লোজ', en: 'Handover & close', shortBn: 'হস্তান্তর', shortEn: 'Close', icon: 'card', route: 'manager/handover' },
    { bn: 'ব্যতিক্রম যাচাই', en: 'Exceptions', shortBn: 'যাচাই', shortEn: 'Cases', icon: 'alert', route: 'manager/cases' },
    { bn: 'অনুমোদন ও অডিট', en: 'Approvals & audit', shortBn: 'অনুমোদন', shortEn: 'Approvals', icon: 'shield', route: 'manager/approvals' },
    { bn: 'PAR30 ঝুঁকি', en: 'PAR30', shortBn: 'PAR30', shortEn: 'PAR30', icon: 'chart', route: 'manager/par' },
    { bn: 'ডেটা ও নিয়ম', en: 'Data & rules', shortBn: 'সেটিংস', shortEn: 'Settings', icon: 'sliders', route: 'manager/settings' },
    { bn: 'সদস্য তালিকা', en: 'Borrowers', shortBn: 'সদস্য', shortEn: 'Borrowers', icon: 'users', route: 'manager/borrowers', hiddenTab: true },
    { bn: 'লগআউট', en: 'Sign out', icon: 'logout', action: 'signOut', utility: true },
  ],
  officer: [
    { bn: 'সমিতি শিট', en: 'Collections', shortBn: 'শিট', shortEn: 'Sheet', icon: 'nodes', route: 'officer' },
    { bn: 'অফলাইন আউটবক্স', en: 'Outbox', shortBn: 'আউটবক্স', shortEn: 'Outbox', icon: 'upload', route: 'officer/outbox' },
    { bn: 'ফলো-আপ', en: 'Follow-up', shortBn: 'ফলো-আপ', shortEn: 'Follow-up', icon: 'phone', route: 'officer/followup' },
    { bn: 'নগদ শিফট', en: 'My shift', shortBn: 'শিফট', shortEn: 'Shift', icon: 'cash', route: 'officer/shift' },
    { bn: 'সেটিংস', en: 'Settings', icon: 'gear', dialog: 'settings', utility: true },
    { bn: 'লগআউট', en: 'Sign out', icon: 'logout', action: 'signOut', utility: true },
  ],
  borrower: [
    { bn: 'আমার কিস্তি', en: 'Installment', shortBn: 'কিস্তি', shortEn: 'Home', icon: 'home', route: 'borrower' },
    { bn: 'পাসবই ও সূচি', en: 'Passbook', shortBn: 'পাসবই', shortEn: 'Passbook', icon: 'book', route: 'borrower/passbook' },
    { bn: 'সহায়তা', en: 'Help', shortBn: 'সহায়তা', shortEn: 'Help', icon: 'help', route: 'borrower/help' },
    { bn: 'সেটিংস', en: 'Settings', icon: 'gear', dialog: 'settings', utility: true },
    { bn: 'লগআউট', en: 'Sign out', icon: 'logout', action: 'signOut', utility: true },
  ],
};

const storyFromHash = () => (location.hash.match(/^#\/story\/([a-z_]+)/)?.[1] ?? null);

function resolveRoute(account) {
  if (!account) return { route: '', blocked: false };
  const items = roleNav[account.role] ?? [];
  const allowed = new Set(items.map((entry) => entry.route).filter(Boolean));
  const destination = location.hash.replace(/^#\/?/, '');
  if (!destination) return { route: account.homeRoute, blocked: false };
  if (allowed.has(destination)) return { route: destination, blocked: false };
  return { route: account.homeRoute, blocked: true };
}

function savePreference(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Preference active for session. */ }
}

function MobileDock({ navItems, route, lang, open, go, counts }) {
  const tabs = navItems.filter((entry) => entry.route && !entry.hiddenTab).slice(0, 4);
  return <nav className="tabbar" aria-label="Mobile navigation">
    {tabs.map((entry) => {
      const active = route === entry.route;
      const badgeCount = counts[entry.route];
      return <a key={entry.route} href={`#/${entry.route}`} className="tabbar__item" aria-current={active ? 'page' : undefined} onClick={(event) => { event.preventDefault(); go(entry.route); }}>
        <span className="tabbar__ico"><Icon name={entry.icon} size={20} />{!!badgeCount && <span className="tabbar__badge">{badgeCount}</span>}</span>
        <span>{lang === 'en' ? entry.shortEn : entry.shortBn}</span>
      </a>;
    })}
    <button className="tabbar__item" type="button" onClick={() => open({ type: 'more' })}>
      <span className="tabbar__ico"><Icon name="grid" size={20} /></span>
      <span>{lang === 'en' ? 'More' : 'আরও'}</span>
    </button>
  </nav>;
}

function AppHeader({ account, navItems, route, badge, lang, theme, toggleTheme, data, go, open, onSignOut }) {
  const [showMenu, setShowMenu] = useState(false);
  const menuWrap = useRef(null);
  const button = useRef(null);

  const primaryItems = navItems.filter((entry) => entry.route && !entry.hiddenTab);
  const scopeSubtitle = account.role === 'ngo_admin'
    ? `${tr(lang, NGO_NAME_BN, NGO_NAME)} · Head Office`
    : account.role === 'manager'
      ? `${branchById(account.branchId, data).name} (${branchById(account.branchId, data).code})`
      : account.detail;

  const scope = account.role === 'ngo_admin' ? 'all' : (account.branchId ?? 'central');
  const unread = account.role === 'borrower'
    ? Boolean(data.cashDrafts?.[account.borrowerId]?.status === 'pendingConfirm') || (account.borrowerId === PRIMARY_ID && data.transactions.some((t) => t.id === CASH_REF_AMINA) && !data.noticeRead)
    : openDiscrepancyCount(data, scope) > 0;

  useEffect(() => {
    if (!showMenu) return;
    function outside(event) { if (!menuWrap.current.contains(event.target)) setShowMenu(false); }
    function escape(event) { if (event.key === 'Escape') { setShowMenu(false); button.current.focus(); } }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [showMenu]);

  return <header className="app-header">
    <div className="topbar">
      <div className="topbar__inner">
        <a href={`#/${account.homeRoute}`} className="topbar__brand" aria-label="Ashshash Home" onClick={(event) => { event.preventDefault(); go(account.homeRoute); }}>
          <Brand />
          <span className="topbar__title">
            <strong><span lang="bn">আশ্বাস</span> <small>Ashshash</small></strong>
            <span className="topbar__branch">{scopeSubtitle}</span>
          </span>
        </a>

        <div className="topbar__tools">
          <LanguageSwitch lang={lang} onChange={setLang} onDark />
          {account.role !== 'borrower' && (
            <IconButton icon="search" label="Search" className="ibtn--top" onClick={() => { setShowMenu(false); open({ type: 'finder' }); }} />
          )}
          <IconButton icon={theme === 'dark' ? 'sun' : 'moon'} label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} className="ibtn--top ibtn--theme" onClick={(event) => toggleTheme(event.currentTarget)} />
          <IconButton icon="bell" label={unread ? 'Notifications, unread updates' : 'Notifications'} className="ibtn--top" onClick={() => open({ type: 'notifications' })}>
            {unread && <span className="notification-dot" aria-hidden="true" />}
          </IconButton>

          <div className="role-menu-wrap" ref={menuWrap}>
            <button className="wsbtn wsbtn--top" aria-label={`Account menu for ${account.name}`} aria-expanded={showMenu} aria-controls="account-menu" type="button" ref={button} onClick={() => setShowMenu((value) => !value)}>
              <Avatar initials={account.initials} tone={account.tone} />
              <span className="workspace-text"><b>{account.name}</b><small>{account.id}</small></span>
              <Icon name="down" size={16} />
            </button>
            {showMenu && <div className="role-menu" id="account-menu" aria-label="Account options">
              <div className="role-menu__meta">
                <b>{account.name}</b>
                <small>{account.roleLabel} · {account.id}</small>
                <small>{scopeSubtitle}</small>
              </div>
              <button type="button" onClick={() => { setShowMenu(false); open({ type: 'settings' }); }}><Icon name="gear" size={18} /><span>{tr(lang, 'অ্যাকাউন্ট ও থিম', 'Preferences')}</span></button>
              <div className="role-menu__sep" />
              <button type="button" className="is-danger" onClick={() => { setShowMenu(false); onSignOut(); }}><Icon name="logout" size={18} /><span>{tr(lang, 'লগআউট', 'Sign out')}</span></button>
            </div>}
          </div>
        </div>
      </div>
    </div>

    <nav className="subnav" aria-label="Main navigation">
      <div className="subnav__inner">
        <div className="subnav__tabs">
          {primaryItems.map((entry) => {
            const active = route === entry.route;
            const countVal = badge[entry.route];
            return (
              <a key={entry.route} href={`#/${entry.route}`} className="subnav__item" aria-current={active ? 'page' : undefined} onClick={(event) => { event.preventDefault(); go(entry.route); }}>
                <Icon name={entry.icon} size={18} />
                {lang === 'bi'
                  ? <span className="subnav__label"><span lang="bn">{entry.bn}</span><small>{entry.en}</small></span>
                  : <span>{tr(lang, entry.bn, entry.en)}</span>}
                {!!countVal && <span className="subnav__count">{countVal}</span>}
              </a>
            );
          })}
        </div>
        <button type="button" className="subnav__util" onClick={() => open({ type: 'settings' })}>
          <Icon name="gear" size={17} />
          <span>{tr(lang, 'পছন্দ', 'Prefs')}</span>
        </button>
      </div>
    </nav>
  </header>;
}

export function App() {
  const data = useSyncExternalStore(subscribe, getDemo);
  const account = useSyncExternalStore(subscribeSession, getSession);
  const lang = useSyncExternalStore(subscribeLang, getLang);
  const [route, setRoute] = useState(() => resolveRoute(account).route);
  const [overlay, setOverlay] = useState(null);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
  const [toast, setToast] = useState('');
  const toastTimeout = useRef(null);
  const [storyId, setStoryId] = useState(() => (EMBED ? null : storyFromHash()));

  useEffect(() => {
    if (EMBED) return undefined;
    const sync = () => setStoryId(storyFromHash());
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  function notify(message) {
    clearTimeout(toastTimeout.current);
    setToast(message);
    toastTimeout.current = setTimeout(() => setToast(''), 4200);
  }

  useEffect(() => {
    function changed() {
      setOverlay(null);
      if (!EMBED && storyFromHash()) return;
      const currentAccount = getSession();
      const { route: resolved, blocked } = resolveRoute(currentAccount);
      setRoute(resolved);
      if (currentAccount && location.hash !== `#/${resolved}`) {
        history.replaceState(null, '', `#/${resolved}`);
        if (blocked) notify('Access scoped to your signed-in role. Redirected to your portal.');
      } else if (!currentAccount && location.hash && !/^#\/(signin\/(borrower|officer|manager|ngo_admin))?$/.test(location.hash)) {
        history.replaceState(null, '', '#/');
      }
    }
    window.addEventListener('hashchange', changed);
    return () => { window.removeEventListener('hashchange', changed); clearTimeout(toastTimeout.current); };
  }, []);

  useEffect(() => {
    if (!EMBED && storyFromHash()) return;
    if (!account) {
      if (location.hash && !/^#\/(signin\/(borrower|officer|manager|ngo_admin))?$/.test(location.hash)) history.replaceState(null, '', '#/');
      setRoute('');
      document.title = 'Sign in — Ashshash (আশ্বাস)';
      return;
    }
    const { route: nextRoute, blocked } = resolveRoute(account);
    setRoute(nextRoute);
    if (location.hash !== `#/${nextRoute}`) {
      history.replaceState(null, '', `#/${nextRoute}`);
      if (blocked) notify('Access scoped to your signed-in role');
    }
  }, [account]);

  useLayoutEffect(() => {
    if (!account || storyId) return;
    const entry = (roleNav[account.role] ?? []).find((item) => item.route === route);
    document.title = `${entry?.en ?? account.roleLabel} — Ashshash (আশ্বাস)`;
    window.scrollTo(0, 0);
  }, [route, account]);

  function toggleTheme(origin) {
    const next = theme === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;
    const apply = () => {
      root.dataset.theme = next;
      document.querySelector('meta[name="theme-color"]').content = next === 'dark' ? '#151412' : '#f7f5f0';
      savePreference('aethermind:theme', next);
      flushSync(() => setTheme(next));
    };
    if (!document.startViewTransition || reduceMotion()) { apply(); return; }
    const rect = origin.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(() => {
      root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] }, { duration: 420, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(() => {});
  }

  function go(destination) {
    setOverlay(null);
    const target = `#/${destination}`;
    if (location.hash === target) window.scrollTo(0, 0);
    else location.hash = target;
  }

  function open(next) {
    if (next.type === 'noticeReceipt') void dispatch({ type: 'readNotice' });
    setOverlay(next);
  }

  function handleSignIn(matchedAccount) {
    setOverlay(null);
    signInAccount(matchedAccount);
    location.hash = `#/${matchedAccount.homeRoute}`;
    notify(`${tr(lang, 'স্বাগতম', 'Welcome')}, ${matchedAccount.name}`);
  }

  function handleSignOut() {
    setOverlay(null);
    signOutAccount();
    history.replaceState(null, '', '#/');
    notify(tr(lang, 'লগআউট সম্পন্ন', 'Signed out'));
  }

  async function perform(action, message) {
    try {
      if (!(await dispatch(action))) return false;
      if (message) notify(message);
      return true;
    } catch {
      notify(tr(lang, 'সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।', 'Could not save. Please try again.'));
      return false;
    }
  }

  useEffect(() => {
    if (!account) return;
    function shortcut(event) {
      if (event.defaultPrevented || overlay || event.target.closest?.('input, textarea, select, [contenteditable]')) return;
      if (event.key === '/' || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k')) {
        event.preventDefault(); setOverlay({ type: 'finder' });
      }
    }
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, [account, overlay]);

  if (storyId) {
    return <>
      <StoryPage storyId={storyId} theme={theme} toggleTheme={toggleTheme} onExit={() => { signOutAccount(); location.hash = '#/'; }} />
      <div className="toast-tray" role="status" aria-live="polite">{toast && <div className="toast"><span><Icon name="check" size={16} /></span>{toast}</div>}</div>
    </>;
  }

  if (!account) {
    return <>
      {EMBED && <StoryEmbed setOverlay={setOverlay} />}
      <a className="skip" href="#main" onClick={(event) => { event.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
      <Landing data={data} lang={lang} setLang={setLang} theme={theme} toggleTheme={toggleTheme} onSignIn={handleSignIn} onReset={() => open({ type: 'reset' })} />
      <Dialogs overlay={overlay} data={data} account={null} lang={lang} close={() => setOverlay(null)} open={open} go={go} perform={perform} navItems={[]} theme={theme} toggleTheme={toggleTheme} onSignOut={handleSignOut} />
      <div className="toast-tray" role="status" aria-live="polite">{toast && <div className="toast"><span><Icon name="check" size={16} /></span>{toast}</div>}</div>
    </>;
  }

  const navItems = roleNav[account.role];
  const activeRoute = resolveRoute(account).route;
  const focus = statement(data, primary);
  const myBranchId = account.branchId ?? 'central';
  const badges = {
    'ngo-admin/exceptions': openDiscrepancyCount(data, 'all'),
    officer: Number(focus.remaining > 0 && !focus.issue),
    'officer/outbox': (data.outbox ?? []).filter((o) => o.status === 'queuedOffline').length + Object.values(data.cashDrafts ?? {}).filter((d) => d.status === 'pendingConfirm').length,
    'manager/cases': openDiscrepancyCount(data, myBranchId),
    'manager/approvals': pendingApprovalCount(data, myBranchId),
  };
  const signedBorrower = account.borrowerId ? byId(account.borrowerId, data) : null;
  const isNarrowView = !['ngo-admin', 'manager', 'manager/handover', 'officer'].includes(activeRoute);

  return <>
    {EMBED && <StoryEmbed setOverlay={setOverlay} />}
    <a className="skip" href="#main" onClick={(event) => { event.preventDefault(); document.getElementById('main').focus(); }}>Skip to content</a>
    <AppHeader key={account.id} account={account} navItems={navItems} route={activeRoute} badge={badges} lang={lang} theme={theme} toggleTheme={toggleTheme} data={data} go={go} open={open} onSignOut={handleSignOut} />
    <div className="app">
      <div className="main">
        <main id="main" tabIndex="-1"><div className="view" key={`${account.id}:${activeRoute}`}>
          {activeRoute === 'ngo-admin' && <NgoOverview data={data} account={account} lang={lang} open={open} go={go} />}
          {activeRoute === 'ngo-admin/branches' && <NgoBranches data={data} account={account} lang={lang} perform={perform} />}
          {activeRoute === 'ngo-admin/staff' && <NgoStaff data={data} account={account} lang={lang} perform={perform} />}
          {activeRoute === 'ngo-admin/rules' && <NgoRules data={data} account={account} lang={lang} perform={perform} />}
          {activeRoute === 'ngo-admin/exceptions' && <NgoExceptions data={data} account={account} lang={lang} open={open} perform={perform} />}
          {activeRoute === 'ngo-admin/reports' && <NgoReports data={data} account={account} lang={lang} open={open} perform={perform} />}
          {activeRoute === 'ngo-admin/audit' && <NgoAudit data={data} lang={lang} />}

          {activeRoute === 'manager' && <ManagerOverview data={data} account={account} lang={lang} open={open} go={go} />}
          {activeRoute === 'manager/handover' && <ManagerHandover data={data} account={account} lang={lang} open={open} go={go} perform={perform} />}
          {activeRoute === 'manager/cases' && <ManagerCases data={data} account={account} lang={lang} open={open} />}
          {activeRoute === 'manager/approvals' && <ManagerApprovals data={data} account={account} lang={lang} open={open} perform={perform} />}
          {activeRoute === 'manager/par' && <ManagerPar30 data={data} account={account} lang={lang} open={open} go={go} />}
          {activeRoute === 'manager/settings' && <ManagerSettings data={data} account={account} lang={lang} open={open} perform={perform} />}
          {activeRoute === 'manager/borrowers' && <ManagerBorrowers data={data} account={account} lang={lang} open={open} />}

          {activeRoute === 'officer' && <OfficerCollections data={data} account={account} lang={lang} open={open} go={go} perform={perform} />}
          {activeRoute === 'officer/outbox' && <OfficerOutbox data={data} account={account} lang={lang} open={open} perform={perform} />}
          {activeRoute === 'officer/followup' && <OfficerFollowUp data={data} account={account} lang={lang} open={open} />}
          {activeRoute === 'officer/shift' && <OfficerShift data={data} account={account} lang={lang} open={open} go={go} />}

          {activeRoute === 'borrower' && signedBorrower && <Borrower data={data} borrower={signedBorrower} lang={lang} open={open} go={go} perform={perform} />}
          {activeRoute === 'borrower/passbook' && signedBorrower && <BorrowerPassbook data={data} borrower={signedBorrower} lang={lang} open={open} go={go} />}
          {activeRoute === 'borrower/help' && signedBorrower && <BorrowerHelp data={data} borrower={signedBorrower} lang={lang} open={open} go={go} />}
        </div></main>
        {!EMBED && <footer className="app-footer">
          <span>Ashshash (আশ্বাস) · {tr(lang, 'সিমুলেটেড ডেমো (BDT)', 'Simulated demo (BDT)')}</span>
        </footer>}
      </div>
      <MobileDock navItems={navItems} route={activeRoute} lang={lang} open={open} go={go} counts={badges} />
    </div>
    <Dialogs overlay={overlay} data={data} account={account} lang={lang} close={() => setOverlay(null)} open={open} go={go} perform={perform} navItems={navItems} theme={theme} toggleTheme={toggleTheme} onSignOut={handleSignOut} />
    <div className="toast-tray" role="status" aria-live="polite">{toast && <div className="toast"><span><Icon name="check" size={16} /></span>{toast}</div>}</div>
  </>;
}
