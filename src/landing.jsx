import React, { useEffect, useRef, useState } from 'react';
import { Avatar, Brand, Button, Icon, IconButton, LanguageSwitch } from './ui.jsx';
import { allAccounts, authenticate, isModified, NGO_NAME } from './demo.js';
import { fmtMoney, tr } from './i18n.js';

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

export function Landing({ data, lang, setLang, theme, toggleTheme, onSignIn, onStartScenario, onReset }) {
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

  return (
    <div className="landing">
      <header className="landing-top">
        <div className="landing-brand">
          <Brand />
          <div className="landing-brand__text">
            <div className="landing-brand__title">
              <b>Ashshash</b>
              <span className="landing-brand__bn" lang="bn">আশ্বাস</span>
            </div>
            <small>{tr(lang, 'ক্ষুদ্রঋণ পাসবই ও এনজিও পরিচালনা', `${NGO_NAME} · Bangladesh time`)}</small>
          </div>
        </div>
        <div className="landing-top__tools">
          <LanguageSwitch lang={lang} onChange={setLang} />
          {modified && <Button icon="refresh" onClick={onReset}>{tr(lang, 'রিসেট', 'Reset demo')}</Button>}
          <IconButton icon={theme === 'dark' ? 'sun' : 'moon'} label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={(event) => toggleTheme(event.currentTarget)} />
        </div>
      </header>

      <main id="main" tabIndex="-1" className="landing-grid">
        <section className="landing-intro" aria-label="Platform overview">
          <h1 className="landing-hero">
            {lang === 'en' ? 'Simple weekly microloan passbook' : 'সাপ্তাহিক কিস্তির সহজ হিসাব'}
            {lang !== 'bn' && <span>{lang === 'en' ? 'One shared ledger for borrowers, field officers, branches, and NGO head office' : 'Simple weekly microloan passbook'}</span>}
          </h1>
          <p className="landing-lead">
            {lang === 'en'
              ? 'View weekly installments, confirmed receipts, and remaining balances without paper ledgers. Connect borrower repayments, field officer cash confirmation, branch closing, and NGO head office oversight on one shared ledger.'
              : 'কাগজের খাতা ছাড়াই নিজের কিস্তি, নিশ্চিত রসিদ ও বাকি টাকা দেখুন এবং সহজে অনলাইনে কিস্তি পরিশোধ করুন। এক জায়গায় ঋণগ্রহীতা, মাঠকর্মী, শাখা ও এনজিও হেড অফিসের হিসাব।'}
          </p>

          <div className="landing-demo">
            <span className="quick-accounts__label">
              {tr(lang, 'ডেমো শুরুর ধাপ বেছে নিন', 'Choose starting scenario')}
            </span>
            <div className="help-actions">
              <Button variant="blue" onClick={() => onStartScenario('before-repayment')}>
                {tr(lang, `কিস্তির আগে শুরু (আমিনা ${fmtMoney(500, 'bn')})`, 'Before repayment (Amina ৳500)')}
              </Button>
              <Button variant="soft-terra" icon="cash" onClick={() => onStartScenario('at-handover')}>
                {tr(lang, `নগদ হস্তান্তর থেকে শুরু (${fmtMoney(200, 'bn')})`, 'At cash handover (Central ৳200)')}
              </Button>
            </div>
            <small>
              {lang === 'en'
                ? 'Active scenario: ' + (data.scenario === 'at-handover' ? 'At cash handover' : 'Before repayment') + ' · Central (৳300+৳200) + River (৳700+৳400) = ৳1,600 NGO repayments'
                : 'বর্তমান ডেমো: ' + (data.scenario === 'at-handover' ? 'নগদ হস্তান্তর ধাপ' : 'কিস্তির আগে') + ` · কেন্দ্রীয় (${fmtMoney(300, 'bn')}+${fmtMoney(200, 'bn')}) + নদী শাখা (${fmtMoney(700, 'bn')}+${fmtMoney(400, 'bn')}) = ${fmtMoney(1600, 'bn')} মোট আদায়`}
            </small>
          </div>

          <div className="role-guide" aria-label="Choose your role">
            {portals.map((item) => {
              const active = item.id === activePortal.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectPortal(item.id)}
                  aria-pressed={active}
                  className={`role-guide__item ${item.accent === 'terra' ? 'role-guide__item--terra' : ''} ${active ? 'is-active' : ''}`}
                >
                  <span className="role-guide__text">
                    <b>{tr(lang, item.bn, item.en)}</b>
                    <small>{tr(lang, item.descBn, item.descEn, lang === 'en' ? 'en' : 'bn')}</small>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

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

      <footer className="landing-footer">
        <span>Ashshash (আশ্বাস) · {tr(lang, 'সিমুলেটেড ডেমো (ওয়ালেট, SMS, আমন্ত্রণ ও AI সিমুলেটেড)', 'Simulated demo (wallet, SMS, invites, and AI advisory)')}</span>
        <span>{NGO_NAME} · 30 Nov 2026 (BDT)</span>
      </footer>
    </div>
  );
}
