import React, { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { Avatar, Brand, Button, Icon, IconButton, LanguageSwitch, reduceMotion } from './ui.jsx';
import { Borrower, BorrowerHelp, BorrowerPassbook } from './borrower.jsx';
import { OfficerCollections, OfficerFollowUp, OfficerOutbox, OfficerShift } from './officer.jsx';
import { ManagerApprovals, ManagerBorrowers, ManagerCases, ManagerHandover, ManagerOverview, ManagerPar30, ManagerSettings } from './manager.jsx';
import { NgoAudit, NgoBranches, NgoExceptions, NgoOverview, NgoReports, NgoRules, NgoStaff } from './ngoAdmin.jsx';
import { Dialogs } from './dialogs.jsx';
import { Landing } from './landing.jsx';
import {
  accountById,
  branchById,
  branchSummary,
  byId,
  CASH_REF_AMINA,
  DEMO_DATE,
  dispatch,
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

function GuidedDemoBar({ data, account, lang, narrow = false, onSwitchAccount, onDismiss }) {
  if (!data.guided) return null;
  const amina = statement(data, primary);
  const central = branchSummary(data, 'central', DEMO_DATE);
  const walletDone = data.transactions.some((t) => t.id === WALLET_REF_AMINA);
  const cashDone = data.transactions.some((t) => t.id === CASH_REF_AMINA);
  const shortageExc = (data.exceptions ?? []).find((e) => e.id === 'EXC-HO-CENTRAL');
  const assignedByNgo = shortageExc?.status === 'assigned';
  const centralClosed = Boolean(central.closing);

  let stepNo = 1;
  let stepText = tr(lang, `ধাপ ১: আমিনার ${fmtMoney(500, 'bn')} থেকে ${fmtMoney(300, 'bn')} ওয়ালেট পরিশোধ নিশ্চিত করুন (W-J6MT, বাকি ${fmtMoney(200, 'bn')})`, 'Step 1: Confirm Amina’s ৳300 simulated wallet payment (W-J6MT) → ৳200 remaining');
  let nextAction = account.id !== 'MF-1042' ? { label: 'Amina (MF-1042)', id: 'MF-1042', route: 'borrower' } : null;

  if (walletDone && !cashDone && amina.remaining > 0) {
    stepNo = 2;
    stepText = tr(lang, `ধাপ ২: মাঠকর্মী ${fmtMoney(200, 'bn')} নগদ লিখে ভুল কোড, এরপর সঠিক SMS কোড দিয়ে রসিদ C-K7Q4 পোস্ট করবেন`, 'Step 2: Officer enters ৳200 cash → test wrong code → confirm valid SMS code → single receipt C-K7Q4');
    nextAction = account.role !== 'officer' ? { label: 'Officer (FO-201)', id: 'FO-201', route: 'officer' } : null;
  } else if (cashDone && central.handed === null) {
    stepNo = 3;
    stepText = tr(lang, `ধাপ ৩: কেন্দ্রীয় শাখা ব্যবস্থাপক (BM-101) প্রত্যাশিত ${fmtMoney(200, 'bn')}-এর বিপরীতে ${fmtMoney(180, 'bn')} গণনা করে ${fmtMoney(20, 'bn')} ঘাটতি খুলবেন`, 'Step 3: Central Manager (BM-101) counts ৳180 vs ৳200 → opens ৳20 shortage (Amina stays paid)');
    nextAction = { label: 'Central Handover (BM-101)', id: 'BM-101', route: 'manager/handover' };
  } else if (cashDone && central.variance < 0 && !assignedByNgo) {
    stepNo = 4;
    stepText = tr(lang, `ধাপ ৪: NGO-001 হিসেবে দুই শাখা দেখুন (${fmtMoney(1600, 'bn')} আদায়, ${fmtMoney(580, 'bn')} গণনা) এবং কেন্দ্রীয় ঘাটতি ব্যবস্থাপককে ন্যস্ত করুন`, 'Step 4: As NGO-001, view both branches (৳1,600 confirmed, ৳580 counted) & assign Central’s ৳20 shortage');
    nextAction = { label: 'NGO Overview (NGO-001)', id: 'NGO-001', route: 'ngo-admin' };
  } else if (cashDone && (central.variance < 0 || !centralClosed)) {
    stepNo = 5;
    stepText = tr(lang, `ধাপ ৫: BM-101 বাকি ${fmtMoney(20, 'bn')} দ্বিতীয় গণনা হিসেবে লিখে শাখার দিন বন্ধ করবেন → NGO-001-এ ${fmtMoney(600, 'bn')} গণনা ও ${fmtMoney(1600, 'bn')} আদায় মিলবে`, 'Step 5: BM-101 records remaining ৳20 as 2nd count & closes branch day → return to NGO-001 (৳600 counted, ৳1,600 confirmed)');
    nextAction = { label: 'Close Central (BM-101)', id: 'BM-101', route: 'manager/handover' };
  } else if (centralClosed) {
    stepNo = 5;
    stepText = tr(lang, `সম্পন্ন। NGO-001-এ ফিরে উভয় শাখা মিলিত (${fmtMoney(600, 'bn')} গণনা, ${fmtMoney(1600, 'bn')} আদায়) দেখুন এবং সমাধান স্বীকৃতি দিন`, 'Complete. Return to NGO-001 to verify ৳600 counted cash, both branches matched, and ৳1,600 confirmed repayments');
    nextAction = { label: 'Verify NGO-001', id: 'NGO-001', route: 'ngo-admin' };
  }

  const quickJumps = [
    ['1', 'Amina (MF-1042)', 'MF-1042', 'borrower'],
    ['2', 'Officer (FO-201)', 'FO-201', 'officer'],
    ['3', 'Central close (BM-101)', 'BM-101', 'manager/handover'],
    ['4', 'NGO overview (NGO-001)', 'NGO-001', 'ngo-admin'],
    ['4b', 'NGO exceptions', 'NGO-001', 'ngo-admin/exceptions'],
    ['AI', 'BRAC Dabi & approvals', 'BM-101', 'manager/approvals'],
    ['PAR', 'NGO reports & PAR30', 'NGO-001', 'ngo-admin/reports'],
  ];

  return (
    <aside className={`demo-banner ${narrow ? 'demo-banner--narrow' : ''}`} aria-label="Guided demo">
      <div className="demo-banner__top">
        <div className="demo-banner__text">
          <span className="demo-banner__pill">Demo step {stepNo}/5</span>
          <span>{stepText}</span>
        </div>
        <div className="demo-banner__actions">
          {nextAction && <Button variant="blue" onClick={() => onSwitchAccount(nextAction.id, nextAction.route)}>{nextAction.label}</Button>}
          <IconButton icon="close" label="Hide demo guide" className="ibtn--flat" onClick={onDismiss} />
        </div>
      </div>
      <div className="demo-jumps" aria-label="Quick role & step jumps">
        {quickJumps.map(([num, label, accId, dest]) => (
          <button key={num} type="button" onClick={() => onSwitchAccount(accId, dest)}>
            <b>{num}.</b> {label}
          </button>
        ))}
      </div>
    </aside>
  );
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
          <IconButton icon={theme === 'dark' ? 'sun' : 'moon'} label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} className="ibtn--top" onClick={(event) => toggleTheme(event.currentTarget)} />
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
                <span>{tr(lang, entry.bn, entry.en)}</span>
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

  function notify(message) {
    clearTimeout(toastTimeout.current);
    setToast(message);
    toastTimeout.current = setTimeout(() => setToast(''), 4200);
  }

  useEffect(() => {
    function changed() {
      setOverlay(null);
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
    if (!account) return;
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

  async function handleStartScenario(scenario) {
    setOverlay(null);
    await dispatch({ type: 'startDemo', scenario });
    if (scenario === 'at-handover') {
      const bm = accountById('BM-101');
      signInAccount(bm);
      location.hash = '#/manager/handover';
      notify(tr(lang, `নগদ হস্তান্তর ধাপ শুরু: কেন্দ্রীয় শাখা (${fmtMoney(200, 'bn')} প্রত্যাশিত)`, 'Started "At cash handover": Central Branch (৳200 expected cash)'));
    } else {
      const aminaAccount = accountById('MF-1042');
      signInAccount(aminaAccount);
      location.hash = '#/borrower';
      notify(tr(lang, `কিস্তির আগে শুরু: আমিনা আক্তার (${fmtMoney(500, 'bn')} বাকি)`, 'Started "Before repayment": Amina Akter (৳500 due)'));
    }
  }

  function handleSwitchGuided(accountId, targetRoute) {
    const next = accountById(accountId, data);
    if (!next) return;
    setOverlay(null);
    signInAccount(next);
    location.hash = `#/${targetRoute || next.homeRoute}`;
    notify(`${next.name} (${next.id})`);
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

  if (!account) {
    return <>
      <a className="skip" href="#main" onClick={(event) => { event.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
      <Landing data={data} lang={lang} setLang={setLang} theme={theme} toggleTheme={toggleTheme} onSignIn={handleSignIn} onStartScenario={handleStartScenario} onReset={() => open({ type: 'reset' })} />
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
    <a className="skip" href="#main" onClick={(event) => { event.preventDefault(); document.getElementById('main').focus(); }}>Skip to content</a>
    <AppHeader key={account.id} account={account} navItems={navItems} route={activeRoute} badge={badges} lang={lang} theme={theme} toggleTheme={toggleTheme} data={data} go={go} open={open} onSignOut={handleSignOut} />
    <div className="app">
      <div className="main">
        <GuidedDemoBar data={data} account={account} lang={lang} narrow={isNarrowView} onSwitchAccount={handleSwitchGuided} onDismiss={() => void dispatch({ type: 'dismissGuide' })} />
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
        <footer className="app-footer">
          <span>Ashshash (আশ্বাস) · {tr(lang, 'সিমুলেটেড ডেমো (BDT)', 'Simulated demo (BDT)')}</span>
          <div className="help-actions">
            <Button variant="soft-blue" onClick={() => handleStartScenario('before-repayment')}>{tr(lang, 'কিস্তির আগে ডেমো', 'Before repayment')}</Button>
            <Button variant="soft-terra" icon="cash" onClick={() => handleStartScenario('at-handover')}>{tr(lang, 'হস্তান্তর ডেমো', 'At cash handover')}</Button>
            <Button icon="refresh" onClick={() => open({ type: 'reset' })}>{tr(lang, 'ডেমো রিসেট', 'Reset demo')}</Button>
          </div>
        </footer>
      </div>
      <MobileDock navItems={navItems} route={activeRoute} lang={lang} open={open} go={go} counts={badges} />
    </div>
    <Dialogs overlay={overlay} data={data} account={account} lang={lang} close={() => setOverlay(null)} open={open} go={go} perform={perform} navItems={navItems} theme={theme} toggleTheme={toggleTheme} onSignOut={handleSignOut} />
    <div className="toast-tray" role="status" aria-live="polite">{toast && <div className="toast"><span><Icon name="check" size={16} /></span>{toast}</div>}</div>
  </>;
}
