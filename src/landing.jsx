import React, { useEffect, useRef, useState } from 'react';
import { Avatar, Button, Logo, Icon, IconButton, LanguageSwitch } from './ui.jsx';
import { allAccounts, authenticate, isModified } from './demo.js';
import { fmtMoney, tr } from './i18n.js';
import { StoryCards } from './story/StoryPage.jsx';

/** Two-line bilingual button label: Bangla on top, English underneath (one line when a single language is chosen). */
function ctaLabel(lang, bn, en) {
  if (lang === 'bn') return <span lang="bn">{bn}</span>;
  if (lang === 'en') return <span>{en}</span>;
  return <span className="btn-bi"><b lang="bn">{bn}</b><small>{en}</small></span>;
}

const portals = [
  {
    id: 'borrower',
    bn: 'ঋণগ্রহীতা',
    en: 'Borrower',
    accent: 'blue',
    descBn: 'নিজের কিস্তি, অনলাইন পরিশোধ, SMS নিশ্চিতকরণ ও পাসবই',
    descEn: 'Weekly installment, simulated wallet pay, cash confirmation, and passbook',
    headingBn: 'ঋণগ্রহীতা লগইন',
    headingEn: 'Borrower sign in',
    placeholder: 'MF-1042',
  },
  {
    id: 'officer',
    bn: 'মাঠকর্মী',
    en: 'Officer',
    accent: 'terra',
    descBn: 'সমিতি শিট, QR/কোড, অফলাইন আউটবক্স ও ফলো-আপ',
    descEn: 'Shomiti sheet, QR lookup, offline outbox, and follow-up queue',
    headingBn: 'মাঠকর্মী লগইন',
    headingEn: 'Field officer sign in',
    placeholder: 'FO-201',
  },
  {
    id: 'manager',
    bn: 'ব্যবস্থাপক',
    en: 'Manager',
    accent: 'blue',
    descBn: 'শাখার নগদ গণনা, দিন বন্ধ, দ্বৈত অনুমোদন ও BRAC Dabi প্রিভিউ',
    descEn: 'Branch cash counts, day close, maker-checker approvals, and BRAC Dabi preview',
    headingBn: 'শাখা ব্যবস্থাপক লগইন',
    headingEn: 'Branch manager sign in',
    subBn: 'কেন্দ্রীয় (BM-101/BM-102) বা নদী শাখা (BM-201)',
    subEn: 'Central Branch (BM-101 / BM-102) or River Branch (BM-201)',
    placeholder: 'BM-101',
  },
  {
    id: 'ngo_admin',
    bn: 'এনজিও অ্যাডমিন',
    en: 'NGO admin',
    accent: 'terra',
    descBn: 'সব শাখা, কর্মী আমন্ত্রণ, নীতিমালা, ব্যতিক্রম, PAR30 ও অডিট',
    descEn: 'All NGO branches, staff access, rules, exceptions, PAR30, and audit',
    headingBn: 'এনজিও হেড অফিস লগইন',
    headingEn: 'NGO admin sign in',
    subBn: 'হেড অফিস আইডি NGO-001, পাসকোড ngo001',
    subEn: 'Head office ID NGO-001, passcode ngo001',
    placeholder: 'NGO-001',
  },
];

function portalFromHash() {
  const match = location.hash.match(/^#\/signin\/(borrower|officer|manager|ngo_admin)$/);
  return match ? match[1] : 'borrower';
}

export function Landing({ data, lang, setLang, theme, toggleTheme, onSignIn, onReset }) {
  const submitBtn = useRef(null);
  const [portal, setPortal] = useState(portalFromHash);
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState('');

  useEffect(() => {
    function syncHash() {
      const match = location.hash.match(/^#\/signin\/(borrower|officer|manager|ngo_admin)$/);
      if (match) setPortal(match[1]);
    }
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  function selectPortal(nextPortal) {
    setPortal(nextPortal);
    setSelectedId('');
    setError('');
    if (location.hash !== `#/signin/${nextPortal}`) {
      history.replaceState(null, '', `#/signin/${nextPortal}`);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const result = authenticate(userId, password, data);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError('');
    onSignIn(result.account);
  }

  function fillAccount(account) {
    setUserId(account.id);
    setPassword(account.password);
    setSelectedId(account.id);
    setError('');
    submitBtn.current?.focus({ preventScroll: true });
  }

  const activePortal = portals.find((entry) => entry.id === portal) ?? portals[0];
  const activeIndex = portals.findIndex((entry) => entry.id === activePortal.id);
  const visibleAccounts = allAccounts(data).filter((entry) => entry.role === activePortal.id && entry.status !== 'inactive');
  const modified = isModified(data);

  const embedded = new URLSearchParams(location.search).has('embed');

  return (
    <div className={`landing ${embedded ? 'landing--embed' : ''}`}>
      <header className="landing-top">
        <div className="landing-brand">
          <Logo className="landing-logo" />
          <small className="landing-brand__tag">{tr(lang, 'ক্ষুদ্রঋণ এনজিওর কিস্তির হিসাব', 'Repayments for microfinance NGOs')}</small>
        </div>
        <div className="landing-top__tools">
          <LanguageSwitch lang={lang} onChange={setLang} />
          <IconButton icon={theme === 'dark' ? 'sun' : 'moon'} label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={(event) => toggleTheme(event.currentTarget)} />
        </div>
      </header>

      {!embedded && <section className="home-hero" aria-label="What Ashshash does">
        <div className="home-hero__text">
          <h1 className="landing-hero">
            {lang === 'en' ? 'Cash and wallet, one ledger' : 'নগদ আর ওয়ালেট, এক খাতায়'}
            {lang === 'bi' && <span>Cash and wallet repayments in one ledger</span>}
          </h1>
          <p className="landing-lead">
            {tr(lang,
              'আমিনা এ সপ্তাহের কিস্তির ৩০০ টাকা দেন মোবাইল ওয়ালেটে, ২০০ টাকা নগদে। কাগজের পাসবই, মাঠকর্মীর শিট আর শাখার খাতায় তখন তিন রকম হিসাব দাঁড়ায়। আশ্বাসে ঋণগ্রহীতা, মাঠকর্মী, শাখা আর হেড অফিস সবাই একই হিসাব দেখেন।',
              'Amina pays ৳300 of this week’s installment by mobile wallet and ৳200 in cash. The paper passbook, the field sheet and the branch register end up with three different stories. With Ashshash, the borrower, the officer, the branch and head office all see the same one.',
              lang === 'bi' ? 'bn' : undefined)}
          </p>
          {lang === 'bi' && <p className="landing-lead landing-lead--en">Amina pays ৳300 of this week’s installment by mobile wallet and ৳200 in cash. The paper passbook, the field sheet and the branch register end up with three different stories. With Ashshash, everyone sees the same one.</p>}
          <div className="help-actions home-cta">
            <a className="btn btn--terra" href="#/story/borrower">
              <span aria-hidden="true">▶</span>{ctaLabel(lang, 'আমিনার গল্প দেখুন', 'Watch Amina’s story')}
            </a>
            <a className="btn" href="#try" onClick={(event) => { event.preventDefault(); document.getElementById('try')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>
              {ctaLabel(lang, 'নিজে চালিয়ে দেখুন', 'Try it yourself')}<span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>

        <figure className="card home-ledger" aria-label="Amina's ৳500 installment">
          <figcaption>
            <small>{tr(lang, 'আমিনার এ সপ্তাহের কিস্তি', 'Amina’s installment this week')}</small>
            <strong>{fmtMoney(500, lang === 'bn' ? 'bn' : 'en')}</strong>
          </figcaption>
          <div className="home-ledger__bar" aria-hidden="true">
            <span className="home-ledger__wallet" />
            <span className="home-ledger__cash" />
          </div>
          <ul className="home-ledger__rows">
            <li><span className="home-ledger__dot home-ledger__dot--wallet" /><span>{tr(lang, 'মোবাইল ওয়ালেট', 'Mobile wallet')}<small>W-J6MT</small></span><b>{fmtMoney(300, lang === 'bn' ? 'bn' : 'en')}</b></li>
            <li><span className="home-ledger__dot home-ledger__dot--cash" /><span>{tr(lang, 'নগদ, জামালের হাতে', 'Cash, to Jamal')}<small>C-K7Q4</small></span><b>{fmtMoney(200, lang === 'bn' ? 'bn' : 'en')}</b></li>
            <li className="home-ledger__total"><span />{tr(lang, 'বাকি', 'Left to pay')}<b>{fmtMoney(0, lang === 'bn' ? 'bn' : 'en')}</b></li>
          </ul>
          <p className="home-ledger__note">{tr(lang, 'দুই পথে দেওয়া টাকা একই কিস্তিতে ওঠে। দুটোর রসিদই আমিনার ফোনে।', 'Both payments land on the same installment, with both receipts on Amina’s phone.')}</p>
        </figure>
      </section>}

      {!embedded && <StoryCards lang={lang} />}

      <main id="main" tabIndex="-1" className="landing-grid">
        {!embedded && <section className="landing-intro home-try" id="try" aria-label="Try it yourself">
          <span className="quick-accounts__label">{tr(lang, 'নিজে চালিয়ে দেখুন', 'Try it yourself')}</span>
          <h2 className="home-try__title">{tr(lang, 'যেকোনো ভূমিকায় ঢুকে নিজে ক্লিক করে দেখুন', 'Sign in as anyone and click around')}</h2>
          <p className="landing-lead">
            {tr(lang,
              'ডেমো অ্যাকাউন্টে চাপলেই আইডি আর পাসকোড বসে যায়। চারটা ভূমিকা একই খাতা ব্যবহার করে, তাই একজনের কাজ সঙ্গে সঙ্গে অন্যজনের পর্দায় দেখা যায়।',
              'Tap a demo account and the ID and passcode fill in for you. All four roles share one ledger, so what one person does shows up on the others’ screens straight away.')}
          </p>
          <ul className="home-try__roles">
            {portals.map((item) => (
              <li key={item.id}>
                <button type="button" aria-pressed={item.id === activePortal.id} onClick={() => selectPortal(item.id)}>
                  <b>{tr(lang, item.bn, item.en)}</b>
                  <small>{tr(lang, item.descBn, item.descEn, lang === 'en' ? 'en' : 'bn')}</small>
                </button>
              </li>
            ))}
          </ul>
        </section>}

        <section className="card auth-card" aria-label="Sign in">
          <div className="portal-switch" role="group" aria-label="Choose account type" style={{ '--active-portal': activeIndex }}>
            <span className="portal-switch__active" aria-hidden="true" />
            {portals.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={activePortal.id === item.id}
                onClick={() => selectPortal(item.id)}
              >
                <b lang={lang === 'en' ? 'en' : 'bn'}>{lang === 'en' ? item.en : item.bn}</b>
                {lang === 'bi' && <small>{item.en}</small>}
              </button>
            ))}
          </div>

          <div className="auth-title">
            <h2>{tr(lang, activePortal.headingBn, activePortal.headingEn)}</h2>
            {activePortal.subEn && <p>{tr(lang, activePortal.subBn, activePortal.subEn, lang === 'en' ? 'en' : 'bn')}</p>}
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <label className="field">
              <span>{tr(lang, 'আইডি নম্বর', 'User ID')}</span>
              <input
                type="text"
                autoComplete="username"
                spellCheck="false"
                value={userId}
                onChange={(event) => { setUserId(event.target.value); setSelectedId(''); setError(''); }}
                placeholder={activePortal.placeholder}
                required
              />
            </label>

            <label className="field">
              <span>{tr(lang, 'পাসকোড / পাসওয়ার্ড', 'Passcode')}</span>
              <div className="password-wrap">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => { setPassword(event.target.value); setError(''); }}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((value) => !value)}
                >
                  <Icon name={showPassword ? 'eyeOff' : 'eye'} size={18} />
                </button>
              </div>
            </label>

            {error && <p className="form-error" role="alert">{error}</p>}

            <Button ref={submitBtn} type="submit" variant="terra" className="auth-submit">
              {tr(lang, 'লগইন করুন', 'Sign in')}
            </Button>
          </form>

          <div className="quick-accounts">
            <span className="quick-accounts__label">{tr(lang, 'সহজ প্রবেশ', 'Demo accounts')}</span>
            <div className={`quick-list ${visibleAccounts.length === 1 ? 'quick-list--single' : ''}`}>
              {visibleAccounts.map((account) => {
                const active = selectedId === account.id;
                return (
                  <button
                    key={account.id}
                    type="button"
                    className={`quick-chip ${active ? 'is-selected' : ''}`}
                    onClick={() => fillAccount(account)}
                    aria-pressed={active}
                  >
                    <Avatar initials={account.initials} tone={account.tone} />
                    <span className="quick-chip__text">
                      <b>{account.name}</b>
                      <small>{account.id} · {account.password}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {!embedded && <footer className="landing-footer">
        <span>{tr(lang, 'সব নাম ও লেনদেন কাল্পনিক। ওয়ালেট, SMS আর AI সংকেত এই ডেমোতে সিমুলেটেড।', 'All names and payments are fictional. Wallet, SMS and the AI flag are simulated in this demo.')}</span>
        <span className="landing-footer__end">
          {modified && <span>{tr(lang, 'আপনার ক্লিক করা পরিবর্তন সংরক্ষিত আছে', 'Your changes are saved in this browser')}</span>}
          <Button icon="refresh" onClick={onReset}>{tr(lang, 'ডেমো রিসেট', 'Reset demo')}</Button>
        </span>
      </footer>}
    </div>
  );
}
