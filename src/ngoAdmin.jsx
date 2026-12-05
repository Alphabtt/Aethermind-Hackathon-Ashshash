import React, { useState } from 'react';
import { Button, CardHead, Icon, Status, Summary } from './ui.jsx';
import {
  allBranches,
  branchById,
  branchManagerFor,
  branchSummary,
  computePar30,
  DEMO_DATE,
  formatDate,
  handoverStatus,
  hasPermission,
  money,
  NGO_NAME,
  NGO_NAME_BN,
  ngoTotals,
  PRIOR_DATE,
  ruleAffectedCases,
} from './demo.js';
import { downloadCsv, downloadXlsx } from './export.js';
import { fmtMoney, statusLabel, tr } from './i18n.js';

export function NgoOverview({ data, account, lang, open, go }) {
  const [bizDate, setBizDate] = useState(DEMO_DATE);
  const [branchFilter, setBranchFilter] = useState('all');

  const summary = ngoTotals(data, branchFilter, bizDate);
  const allClosed = summary.closedCount === summary.totalBranches && summary.totalBranches > 0;
  const openExcCount = (data.exceptions ?? []).filter((e) => (branchFilter === 'all' || e.branchId === branchFilter) && e.status !== 'acknowledged').length;

  return <div className="stack">
    <header className="hero">
      <div>
        <h1 className="hero__title">{tr(lang, 'এনজিও হেড অফিস ওভারভিউ', 'NGO head office overview')}</h1>
        <p className="hero__sub">{tr(lang, NGO_NAME_BN, NGO_NAME)} · {formatDate(bizDate)} (BDT)</p>
      </div>
      <div className="hero__actions">
        <Button variant="blue" icon="alert" onClick={() => go('ngo-admin/exceptions')}>
          {tr(lang, `ব্যতিক্রম ইনবক্স (${openExcCount})`, `Exceptions (${openExcCount})`)}
        </Button>
        <Button variant="soft-blue" icon="chart" onClick={() => go('ngo-admin/reports')}>
          {tr(lang, 'রিপোর্ট ও PAR30', 'Reports & PAR30')}
        </Button>
      </div>
    </header>

    <section className="card filter-bar">
      <label className="field">
        <span>{tr(lang, 'ব্যবসায়িক তারিখ', 'Business date (BDT)')}</span>
        <select value={bizDate} onChange={(e) => setBizDate(e.target.value)}>
          <option value={DEMO_DATE}>30 Nov 2026 (Current business day)</option>
          <option value={PRIOR_DATE}>29 Nov 2026 (Prior business day)</option>
        </select>
      </label>
      <label className="field">
        <span>{tr(lang, 'শাখা পরিধি', 'Branch scope')}</span>
        <select value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)}>
          <option value="all">{tr(lang, 'সব শাখা (এনজিও মোট)', 'All branches (NGO combined)')}</option>
          {allBranches(data).map((b) => (
            <option key={b.id} value={b.id}>{b.name} ({b.code}){b.status === 'archived' ? ' · Archived' : ''}</option>
          ))}
        </select>
      </label>
    </section>

    <section className="kpi-grid kpi-grid--3" aria-label="NGO daily financial totals">
      <div className="kpi-card kpi-card--info">
        <small>{tr(lang, 'মোট নিশ্চিত কিস্তি আদায়', 'Confirmed repayments')}</small>
        <strong>{fmtMoney(summary.confirmedTotal, lang)}</strong>
        <span>{tr(lang, `ওয়ালেট ${fmtMoney(summary.wallet, lang)} + নগদ ${fmtMoney(summary.cash, lang)}`, `Wallet ${fmtMoney(summary.wallet, lang)} + Cash ${fmtMoney(summary.cash, lang)}`)}</span>
      </div>
      <div className="kpi-card kpi-card--good">
        <small>{tr(lang, 'শাখায় গণনাকৃত নগদ', 'Physical cash counted')}</small>
        <strong>{fmtMoney(summary.countedCash, lang)}</strong>
        <span>{tr(lang, `প্রত্যাশিত পোস্ট নগদ ${fmtMoney(summary.cash, lang)}`, `Against ${fmtMoney(summary.cash, lang)} confirmed cash`)}</span>
      </div>
      <div className="kpi-card kpi-card--warn">
        <small>{tr(lang, 'যাচাইয়ের অপেক্ষায় নগদ', 'Cash awaiting verification')}</small>
        <strong>{fmtMoney(summary.pendingCustody, lang)}</strong>
        <span>{tr(lang, 'অপেক্ষমাণ ড্রাফট ও অফলাইন জিম্মা', 'Pending confirmations & offline custody')}</span>
      </div>
      <div className={`kpi-card ${summary.netVariance !== 0 ? 'kpi-card--warn' : 'kpi-card--good'}`}>
        <small>{tr(lang, 'খোলা ঘাটতি / উদ্বৃত্ত', 'Open shortages / excesses')}</small>
        <strong>{summary.netVariance === 0 ? fmtMoney(0, lang) : `${summary.netVariance < 0 ? '-' : '+'}${fmtMoney(Math.abs(summary.netVariance), lang)}`}</strong>
        <span>{summary.netVariance === 0 ? tr(lang, 'সব গণনা মিলেছে', 'All branch counts matched') : `${summary.openVarianceBranches} ${tr(lang, 'টি শাখায় অমিল', 'branch(es) with variance')}`}</span>
      </div>
      <div className="kpi-card">
        <small>{tr(lang, 'মোবাইল ওয়ালেট মোট', 'Wallet payments')}</small>
        <strong>{fmtMoney(summary.wallet, lang)}</strong>
        <span>{tr(lang, 'সিমুলেটেড ওয়ালেট নিশ্চিত', 'Confirmed simulated wallet')}</span>
      </div>
      <div className={`kpi-card ${allClosed ? 'kpi-card--good' : 'kpi-card--info'}`}>
        <small>{tr(lang, 'দিন বন্ধ অবস্থা', 'Day close status')}</small>
        <strong>{summary.closedCount} / {summary.totalBranches}</strong>
        {!allClosed && <span>{tr(lang, 'শাখা ক্লোজ বাকি আছে', 'Pending branch close')}</span>}
      </div>
    </section>

    <section className="card">
      <CardHead
        title={tr(lang, 'শাখাভিত্তিক দৈনিক সারসংক্ষেপ', 'Branch breakdown')}
        subtitle={formatDate(bizDate)}
      />
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>{tr(lang, 'শাখা', 'Branch')}</th>
              <th>{tr(lang, 'ওয়ালেট', 'Wallet')}</th>
              <th>{tr(lang, 'নিশ্চিত নগদ', 'Confirmed cash')}</th>
              <th>{tr(lang, 'অপেক্ষমাণ', 'Awaiting verif.')}</th>
              <th>{tr(lang, 'গণনাকৃত নগদ', 'Counted cash')}</th>
              <th>{tr(lang, 'পার্থক্য', 'Short / excess')}</th>
              <th>{tr(lang, 'ক্লোজ অবস্থা', 'Close status')}</th>
              <th>{tr(lang, 'রেকর্ড', 'Inspect')}</th>
            </tr>
          </thead>
          <tbody>
            {summary.perBranch.map((row) => (
              <tr key={row.branch.id} className={row.variance && row.variance !== 0 ? 'is-overdue-row' : ''}>
                <td>
                  <b>{row.branch.name}</b>
                  <small className="muted block-small">{row.branch.code} · {row.manager?.name ?? tr(lang, 'ব্যবস্থাপক নেই', 'Unassigned')}</small>
                </td>
                <td>{fmtMoney(row.wallet, lang)}</td>
                <td><b>{fmtMoney(row.cash, lang)}</b></td>
                <td>{fmtMoney(row.pendingCustody, lang)}</td>
                <td><b>{row.handed === null ? '—' : fmtMoney(row.handed, lang)}</b></td>
                <td>
                  <Status tone={row.variance === 0 ? 'good' : row.variance === null ? 'info' : 'warn'}>
                    {handoverStatus(row)}
                  </Status>
                </td>
                <td>
                  <Status tone={row.closing ? 'good' : 'info'}>
                    {row.closing ? `${statusLabel(lang, 'closed')} (${row.closing.id})` : statusLabel(lang, 'open')}
                  </Status>
                </td>
                <td>
                  <Button variant="soft-blue" onClick={() => open({ type: 'ngoBranchDetail', id: row.branch.id, date: bizDate })}>
                    {tr(lang, 'রেকর্ড দেখুন', 'Open records')}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  </div>;
}

export function NgoBranches({ data, account, lang, perform }) {
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [bn, setBn] = useState('');
  const [code, setCode] = useState('');
  const [location, setLocation] = useState('');
  const [formError, setFormError] = useState('');
  const [archiveError, setArchiveError] = useState({});

  const list = allBranches(data).filter((b) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${b.name} ${b.bn} ${b.code} ${b.location}`.toLowerCase().includes(q);
  });

  function startEdit(branch) {
    setEditingId(branch.id);
    setName(branch.name);
    setBn(branch.bn);
    setCode(branch.code);
    setLocation(branch.location);
    setFormError('');
  }

  function clearForm() {
    setEditingId(null);
    setName('');
    setBn('');
    setCode('');
    setLocation('');
    setFormError('');
  }

  async function submitBranch(event) {
    event.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode || !name.trim() || !location.trim()) {
      setFormError(tr(lang, 'শাখার নাম, কোড ও ঠিকানা সব লিখুন।', 'Branch name, code, and location are required.'));
      return;
    }
    const dup = allBranches(data).some((b) => b.code.toUpperCase() === cleanCode && b.id !== editingId);
    if (dup) {
      setFormError(tr(lang, `কোড "${cleanCode}" এই এনজিওতে ইতিমধ্যে ব্যবহৃত হয়েছে।`, `Duplicate branch code "${cleanCode}" already exists within this NGO.`));
      return;
    }
    const ok = await perform(
      { type: 'saveBranch', id: editingId, name, bn, code: cleanCode, location, actorId: account.id },
      editingId ? tr(lang, `শাখা ${name} আপডেট হয়েছে।`, `Updated branch ${name} (${cleanCode}).`) : tr(lang, `নতুন শাখা ${name} যোগ হয়েছে।`, `Added branch ${name} (${cleanCode}).`),
    );
    if (ok) clearForm();
  }

  async function handleArchive(branch) {
    const sum = branchSummary(data, branch.id, DEMO_DATE);
    const openExc = (data.exceptions ?? []).filter((e) => e.branchId === branch.id && e.status !== 'acknowledged').length;
    const openHandover = sum.cash > 0 && (sum.handed === null || sum.variance !== 0);
    if (openExc > 0 || openHandover || sum.pendingCustody > 0) {
      setArchiveError((prev) => ({
        ...prev,
        [branch.id]: tr(
          lang,
          `আর্কাইভ করা যাবে না: ${openExc}টি খোলা ব্যতিক্রম, ${money(sum.pendingCustody)} অপেক্ষমাণ জিম্মা বা অমিল হস্তান্তর আছে।`,
          `Cannot archive yet: resolve open handovers (${handoverStatus(sum)}), pending custody (${money(sum.pendingCustody)}), and ${openExc} open exception(s) first.`,
        ),
      }));
      return;
    }
    setArchiveError((prev) => ({ ...prev, [branch.id]: '' }));
    await perform({ type: 'archiveBranch', branchId: branch.id, actorId: account.id }, tr(lang, `${branch.name} আর্কাইভ হয়েছে (ঐতিহাসিক রিপোর্ট সংরক্ষিত)।`, `Archived ${branch.name}; historical reports remain available.`));
  }

  return <div className="borrower-wrap">
    <header className="page-head">
      <div>
        <h1>{tr(lang, 'শাখা ব্যবস্থাপনা', 'NGO branches')}</h1>
        <p>{NGO_NAME} · {tr(lang, 'শাখা খুঁজুন, যোগ/সম্পাদনা করুন এবং সব হিসাব নিষ্পত্তির পর আর্কাইভ করুন', 'Search, add, or edit branches with duplicate-code validation. Archive only after open handovers and reviews resolve.')}</p>
      </div>
    </header>

    <section className="card">
      <CardHead title={editingId ? tr(lang, 'শাখা সম্পাদনা', 'Edit branch') : tr(lang, 'নতুন শাখা যোগ করুন', 'Add branch')} subtitle={tr(lang, 'এনজিওর মধ্যে শাখা কোড অনন্য হতে হবে (যেমন BR-03)', 'Branch codes must be unique within the NGO (e.g. BR-03)')} />
      <form className="detail-stack" onSubmit={submitBranch}>
        <div className="rules-grid">
          <label className="field"><span>{tr(lang, 'শাখার নাম (English)', 'Branch name')}</span><input type="text" value={name} onChange={(e) => { setName(e.target.value); setFormError(''); }} placeholder="e.g. Hill Branch" required /></label>
          <label className="field"><span>{tr(lang, 'শাখা কোড', 'Branch code')}</span><input type="text" value={code} onChange={(e) => { setCode(e.target.value); setFormError(''); }} placeholder="e.g. BR-03" required /></label>
          <label className="field"><span>{tr(lang, 'অবস্থান', 'Location')}</span><input type="text" value={location} onChange={(e) => { setLocation(e.target.value); setFormError(''); }} placeholder="e.g. Gazipur · Tongi" required /></label>
        </div>
        <label className="field"><span>{tr(lang, 'বাংলা নাম (ঐচ্ছিক)', 'Bangla name (optional)')}</span><input type="text" value={bn} onChange={(e) => setBn(e.target.value)} placeholder="যেমন: হিল শাখা" /></label>
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <div className="form-actions">
          {editingId && <Button onClick={clearForm}>{tr(lang, 'বাতিল', 'Cancel edit')}</Button>}
          <Button variant="blue" icon="check" type="submit">{editingId ? tr(lang, 'পরিবর্তন সংরক্ষণ', 'Save changes') : tr(lang, 'শাখা যোগ করুন', 'Add branch')}</Button>
        </div>
      </form>
    </section>

    <section className="card">
      <CardHead title={tr(lang, 'শাখা তালিকা', 'Branch directory')} subtitle={`${list.length} ${tr(lang, 'টি শাখা', 'branches')}`} />
      <label className="finder-input mb-3">
        <Icon name="search" size={18} />
        <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tr(lang, 'শাখা খুঁজুন', 'Search branches', lang === 'en' ? 'en' : 'bn')} />
      </label>

      <div className="stack stack--tight">
        {list.map((branch) => {
          const mgr = branchManagerFor(data, branch.id);
          const latestClose = (data.closings ?? []).find((c) => c.branchId === branch.id);
          const openExc = (data.exceptions ?? []).filter((e) => e.branchId === branch.id && e.status !== 'acknowledged').length;
          return (
            <div key={branch.id} className="outbox-row">
              <div>
                <div className="outbox-row__top">
                  <b>{branch.name} ({branch.code})</b>
                  <Status tone={branch.status === 'active' ? 'good' : 'plain'}>{statusLabel(lang, branch.status)}</Status>
                </div>
                <small className="muted block-small">{branch.bn} · {branch.location}</small>
                <small className="muted block-small">
                  {tr(lang, 'দায়িত্বপ্রাপ্ত ব্যবস্থাপক:', 'Manager:')} <b>{mgr ? `${mgr.name} (${mgr.id})` : tr(lang, 'নির্ধারিত নেই', 'Unassigned')}</b>
                  {' · '}
                  {tr(lang, 'সর্বশেষ ক্লোজ:', 'Latest Close:')} {latestClose ? `${formatDate(latestClose.date)} (${latestClose.id}, signed by ${latestClose.actorName})` : tr(lang, 'এখনো নেই', 'None yet')}
                  {openExc > 0 ? ` · ${openExc} open exception(s)` : ''}
                </small>
                {archiveError[branch.id] && <p className="form-error mt-1">{archiveError[branch.id]}</p>}
              </div>
              <div className="help-actions">
                <Button variant="soft-blue" onClick={() => startEdit(branch)}>{tr(lang, 'সম্পাদনা', 'Edit')}</Button>
                {branch.status === 'active' && (
                  <Button variant="soft-terra" onClick={() => handleArchive(branch)}>{tr(lang, 'আর্কাইভ', 'Archive')}</Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  </div>;
}

export function NgoStaff({ data, account, lang, perform }) {
  const activeBranches = allBranches(data).filter((b) => b.status === 'active');
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteBranch, setInviteBranch] = useState(activeBranches[0]?.id ?? 'central');
  const [inviteDate, setInviteDate] = useState(DEMO_DATE);
  const [inviteFeedback, setInviteFeedback] = useState('');

  const [reassignTarget, setReassignTarget] = useState({});
  const [reassignDate, setReassignDate] = useState(DEMO_DATE);

  async function submitInvite(e) {
    e.preventDefault();
    if (!inviteName.trim() || !inviteEmail.includes('@')) return;
    const ok = await perform(
      { type: 'inviteManager', name: inviteName, email: inviteEmail, branchId: inviteBranch, effectiveDate: inviteDate, actorId: account.id },
      tr(lang, `সিমুলেটেড আমন্ত্রণ পাঠানো হয়েছে: ${inviteEmail}`, `Simulated work-email invitation sent to ${inviteEmail}.`),
    );
    if (ok) {
      setInviteFeedback(`Simulated invite sent to ${inviteEmail} for ${branchById(inviteBranch, data).name} (effective ${inviteDate}). New account added to Sign-In quick fill.`);
      setInviteName('');
      setInviteEmail('');
    }
  }

  return <div className="borrower-wrap">
    <header className="page-head">
      <div>
        <h1>{tr(lang, 'কর্মী ও অ্যাক্সেস পরিচালনা', 'Staff and branch manager access')}</h1>
        <p>{tr(lang, 'সিমুলেটেড ইমেইল আমন্ত্রণ, শাখা নিয়োগ, প্রতিস্থাপন ও নিষ্ক্রিয়করণ। ঐতিহাসিক ক্লোজ স্বাক্ষর সর্বদা সংরক্ষিত থাকে।', 'Simulated manager invitations, reassignment, replacement, and deactivation. Historical close signatures always stay preserved.')}</p>
      </div>
    </header>

    <section className="card">
      <CardHead title={tr(lang, 'নতুন শাখা ব্যবস্থাপক আমন্ত্রণ (সিমুলেটেড)', 'Invite branch manager (simulated)')} subtitle={tr(lang, 'বাস্তব ইমেইল পাঠানো হয় না। ব্রাউজার ডেমোতে নতুন ব্যবস্থাপক তৈরি হয়।', 'Simulated work-email invite. Creates a demo manager account immediately.')} />
      <form className="detail-stack" onSubmit={submitInvite}>
        <div className="rules-grid">
          <label className="field"><span>{tr(lang, 'নাম', 'Full name')}</span><input type="text" value={inviteName} onChange={(e) => setInviteName(e.target.value)} placeholder="e.g. Kamrul Islam" required /></label>
          <label className="field"><span>{tr(lang, 'অফিস ইমেইল', 'Work email')}</span><input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="kamrul@ashshash-ngo.org" required /></label>
          <label className="field">
            <span>{tr(lang, 'শাখা', 'Assign branch')}</span>
            <select value={inviteBranch} onChange={(e) => setInviteBranch(e.target.value)}>
              {activeBranches.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.code})</option>)}
            </select>
          </label>
        </div>
        <div className="inline-form-row inline-form-row--end">
          <label className="field flex-1"><span>{tr(lang, 'কার্যকর তারিখ', 'Effective date')}</span><input type="date" value={inviteDate} onChange={(e) => setInviteDate(e.target.value)} required /></label>
          <Button variant="blue" icon="plus" type="submit">{tr(lang, 'আমন্ত্রণ পাঠান (ডেমো)', 'Send invite (demo)')}</Button>
        </div>
        {inviteFeedback && <div className="detail-flag detail-flag--good"><Icon name="check" size={18} /><div><b>Simulated invite logged</b><p>{inviteFeedback}</p></div></div>}
      </form>
    </section>

    <section className="card">
      <CardHead title={tr(lang, 'শাখা ব্যবস্থাপক তালিকা ও পুনর্নিয়োগ', 'Manager roster and reassignment')} subtitle={tr(lang, 'শাখা পরিবর্তন করলে ব্যবস্থাপক লগইন করার সাথে সাথে নতুন শাখাই দেখবেন', 'Reassigning a manager immediately scopes their Branch Manager portal to the new branch')}>
        <label className="inline-date">
          <small>{tr(lang, 'কার্যকর:', 'Eff. date:')}</small>
          <input type="date" value={reassignDate} onChange={(e) => setReassignDate(e.target.value)} />
        </label>
      </CardHead>

      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>{tr(lang, 'কর্মী', 'Staff Member')}</th>
              <th>{tr(lang, 'বর্তমান শাখা', 'Assigned Branch')}</th>
              <th>{tr(lang, 'অবস্থা', 'Status')}</th>
              <th>{tr(lang, 'পুনর্নিয়োগ / প্রতিস্থাপন', 'Assign / Replace Branch')}</th>
              <th>{tr(lang, 'অ্যাক্সেস', 'Access')}</th>
            </tr>
          </thead>
          <tbody>
            {(data.staff ?? []).map((st) => {
              const currentBr = branchById(st.branchId, data);
              const selectedBr = reassignTarget[st.id] ?? st.branchId;
              return (
                <tr key={st.id}>
                  <td>
                    <b>{st.name} ({st.id})</b>
                    <small className="muted block-small">{st.role} · {st.email}{st.invited ? ` · pass: ${st.password}` : ''}</small>
                  </td>
                  <td><b>{currentBr.name}</b> <small className="muted">({currentBr.code})</small><small className="muted block-small">Eff. {formatDate(st.effectiveDate)}</small></td>
                  <td><Status tone={st.status === 'active' ? 'good' : 'warn'}>{statusLabel(lang, st.status)}</Status></td>
                  <td>
                    <div className="inline-form-row inline-form-row--tight">
                      <select
                        className="compact-select"
                        aria-label={`Select branch for ${st.name}`}
                        value={selectedBr}
                        onChange={(e) => setReassignTarget((prev) => ({ ...prev, [st.id]: e.target.value }))}
                      >
                        {activeBranches.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.code})</option>)}
                      </select>
                      <Button
                        variant="soft-blue"
                        disabled={selectedBr === st.branchId}
                        onClick={() => perform(
                          { type: 'reassignStaff', staffId: st.id, branchId: selectedBr, effectiveDate: reassignDate, isReplace: true, actorId: account.id },
                          `${st.name} reassigned to ${branchById(selectedBr, data).name} (eff. ${reassignDate}).`,
                        )}
                      >
                        {tr(lang, 'বদলান', 'Reassign')}
                      </Button>
                    </div>
                  </td>
                  <td>
                    <Button
                      variant={st.status === 'active' ? 'soft-terra' : 'soft-blue'}
                      onClick={() => perform({ type: 'toggleStaffActive', staffId: st.id, actorId: account.id }, `${st.name} ${st.status === 'active' ? 'deactivated' : 'reactivated'}.`)}
                    >
                      {st.status === 'active' ? tr(lang, 'নিষ্ক্রিয়', 'Deactivate') : tr(lang, 'সক্রিয় করুন', 'Reactivate')}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>

    <section className="card">
      <CardHead title={tr(lang, 'নিয়োগ ও পরিবর্তনের ইতিহাস', 'Assignment history')} subtitle={tr(lang, 'কার্যকর তারিখসহ প্রতিটি নিয়োগ ও পরিবর্তন সংরক্ষিত', 'Full assignment history with effective dates. Historical close signers stay immutable.')} />
      <div className="handover-log">
        {(data.assignmentHistory ?? []).map((h) => (
          <div key={h.id} className="handover-log__row">
            <div>
              <b>{h.staffName} ({h.staffId}) · {h.action}</b>
              <small>{h.fromBranch} → {h.toBranch} · By {h.actorName}</small>
            </div>
            <Status tone="info">Eff. {formatDate(h.effectiveDate)}</Status>
          </div>
        ))}
      </div>
    </section>
  </div>;
}

export function NgoRules({ data, account, lang, perform }) {
  const org = data.ngoRules;
  const [remDays, setRemDays] = useState(org.reminderDaysBefore);
  const [overdueDays, setOverdueDays] = useState(org.overdueThresholdDays);
  const [escDays, setEscDays] = useState(org.callbackEscalationDays);
  const [allowRem, setAllowRem] = useState(org.allowOverrideReminder);
  const [allowOverdue, setAllowOverdue] = useState(org.allowOverrideOverdue);
  const [allowEsc, setAllowEsc] = useState(org.allowOverrideEscalation);
  const [effDate, setEffDate] = useState(org.effectiveDate || DEMO_DATE);

  const previewImpact = ruleAffectedCases(data, 'all', {
    reminderDaysBefore: Number(remDays),
    overdueThresholdDays: Number(overdueDays),
    callbackEscalationDays: Number(escDays),
  });

  return <div className="borrower-wrap">
    <header className="page-head">
      <div>
        <h1>{tr(lang, 'সংস্থার ফলো-আপ নীতিমালা', 'Organization follow-up rules')}</h1>
        <p>{tr(lang, 'ডিফল্ট রিমাইন্ডার, বকেয়া সীমা ও কোন নিয়ম শাখা ব্যবস্থাপক পরিবর্তন করতে পারবেন তা নির্ধারণ করুন', 'Set organization defaults, manager override permissions, effective date, and preview affected accounts.')}</p>
      </div>
    </header>

    <section className="card">
      <CardHead title={tr(lang, 'নীতিমালা ডিফল্ট ও ওভাররাইড অনুমতি', 'Defaults and override controls')} subtitle={tr(lang, 'পরিবর্তন কার্যকর তারিখসহ অডিট ইতিহাসে সংরক্ষিত হয়', 'Saved with effective date and recorded in audit history')} />
      <div className="rules-grid">
        <div className="field">
          <span id="rule-remDays">{tr(lang, 'রিমাইন্ডার সময় (দিন আগে)', 'Reminder Timing (days before due)')}</span>
          <input aria-labelledby="rule-remDays" type="number" min="0" max="7" value={remDays} onChange={(e) => setRemDays(e.target.value)} />
          <label className="check-inline"><input type="checkbox" checked={allowRem} onChange={(e) => setAllowRem(e.target.checked)} /> {tr(lang, 'ব্যবস্থাপক ওভাররাইড অনুমতি', 'Allow manager override')}</label>
        </div>
        <div className="field">
          <span id="rule-overdueDays">{tr(lang, 'বকেয়া সীমা (দিন দেরি)', 'Overdue Threshold (days late)')}</span>
          <input aria-labelledby="rule-overdueDays" type="number" min="1" max="30" value={overdueDays} onChange={(e) => setOverdueDays(e.target.value)} />
          <label className="check-inline"><input type="checkbox" checked={allowOverdue} onChange={(e) => setAllowOverdue(e.target.checked)} /> {tr(lang, 'ব্যবস্থাপক ওভাররাইড অনুমতি', 'Allow manager override')}</label>
        </div>
        <div className="field">
          <span id="rule-escDays">{tr(lang, 'এস্কেলেশন সীমা (দিন)', 'Escalation Threshold (days)')}</span>
          <input aria-labelledby="rule-escDays" type="number" min="1" max="14" value={escDays} onChange={(e) => setEscDays(e.target.value)} />
          <label className="check-inline"><input type="checkbox" checked={allowEsc} onChange={(e) => setAllowEsc(e.target.checked)} /> {tr(lang, 'ব্যবস্থাপক ওভাররাইড অনুমতি', 'Allow manager override')}</label>
        </div>
      </div>

      <div className="inline-form-row inline-form-row--end mt-3">
        <label className="field field--date">
          <span>{tr(lang, 'কার্যকর তারিখ', 'Effective Date')}</span>
          <input type="date" value={effDate} onChange={(e) => setEffDate(e.target.value)} />
        </label>
        <Button
          variant="blue"
          icon="check"
          onClick={() => perform(
            {
              type: 'updateNgoRules',
              reminderDaysBefore: remDays,
              overdueThresholdDays: overdueDays,
              callbackEscalationDays: escDays,
              allowOverrideReminder: allowRem,
              allowOverrideOverdue: allowOverdue,
              allowOverrideEscalation: allowEsc,
              effectiveDate: effDate,
              actorId: account.id,
            },
            tr(lang, `সংস্থার নীতিমালা সংরক্ষিত (কার্যকর ${formatDate(effDate)})`, `Saved NGO follow-up rules effective ${formatDate(effDate)}`),
          )}
        >
          {tr(lang, 'নীতিমালা সংরক্ষণ', 'Save Defaults')}
        </Button>
      </div>

      <div className="mt-4">
        <h3 className="mb-2">{tr(lang, 'প্রভাবিত ও সুরক্ষিত অ্যাকাউন্ট প্রিভিউ (সব শাখা)', 'Affected Accounts Preview (All NGO Branches)')}</h3>
        <div className="handover-log">
          {previewImpact.affected.map(({ borrower, triggers }) => (
            <div key={borrower.id} className="handover-log__row">
              <div><b>{borrower.name} ({borrower.code}) · {branchById(borrower.branchId, data).name}</b><small>{triggers.join(' · ')}</small></div>
              <Status tone="info">{tr(lang, 'প্রভাবিত', 'Affected')}</Status>
            </div>
          ))}
          {previewImpact.excluded.map(({ borrower, reason }) => (
            <div key={borrower.id} className="handover-log__row">
              <div><b>{borrower.name} ({borrower.code}) · {branchById(borrower.branchId, data).name}</b><small>{reason}</small></div>
              <Status tone="good">{tr(lang, 'বাদ (সুরক্ষিত)', 'Excluded')}</Status>
            </div>
          ))}
        </div>
      </div>
    </section>
  </div>;
}

export function NgoExceptions({ data, account, lang, open, perform }) {
  const [branchFilter, setBranchFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const list = (data.exceptions ?? []).filter((e) => {
    if (branchFilter !== 'all' && e.branchId !== branchFilter) return false;
    if (typeFilter !== 'all' && e.type !== typeFilter) return false;
    if (statusFilter !== 'all' && e.status !== statusFilter) return false;
    return true;
  });

  return <div className="borrower-wrap">
    <header className="page-head">
      <div>
        <h1>{tr(lang, 'হেড অফিস ব্যতিক্রম ও ঘাটতি পর্যবেক্ষণ', 'Head office exceptions')}</h1>
        <p>{tr(lang, 'ঘাটতি বা বিরোধ শাখা ব্যবস্থাপকের কাছে ন্যস্ত করুন, আপডেট চান এবং সমাধানের পর স্বীকৃতি দিন', 'Assign branch shortages or payment disputes to the branch manager, request an update, and acknowledge resolution.')}</p>
      </div>
      <Status tone={list.some((e) => e.status !== 'acknowledged') ? 'warn' : 'good'}>
        {list.filter((e) => e.status !== 'acknowledged').length} {tr(lang, 'খোলা ব্যতিক্রম', 'open')}
      </Status>
    </header>

    <section className="card filter-bar filter-bar--3">
      <label className="field">
        <span>{tr(lang, 'শাখা', 'Branch')}</span>
        <select value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)}>
          <option value="all">{tr(lang, 'সব শাখা', 'All Branches')}</option>
          {allBranches(data).map((b) => <option key={b.id} value={b.id}>{b.name} ({b.code})</option>)}
        </select>
      </label>
      <label className="field">
        <span>{tr(lang, 'ধরন', 'Exception Type')}</span>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="all">{tr(lang, 'সব ধরন', 'All Types')}</option>
          <option value="shortage">{tr(lang, 'নগদ ঘাটতি/উদ্বৃত্ত', 'Cash Shortage / Excess')}</option>
          <option value="dispute">{tr(lang, 'সদস্যের বিরোধ', 'Borrower Dispute')}</option>
          <option value="conflict">{tr(lang, 'পেমেন্ট সংঘাত', 'Payment Conflict')}</option>
        </select>
      </label>
      <label className="field">
        <span>{tr(lang, 'অবস্থা', 'Status')}</span>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">{tr(lang, 'সব অবস্থা', 'All Statuses')}</option>
          <option value="needs-review">{statusLabel(lang, 'needsReview')}</option>
          <option value="assigned">{statusLabel(lang, 'assigned')}</option>
          <option value="manager-updated">{statusLabel(lang, 'managerUpdated')}</option>
          <option value="acknowledged">{statusLabel(lang, 'acknowledged')}</option>
        </select>
      </label>
    </section>

    <section className="card">
      {list.length > 0 ? (
        <div className="stack stack--tight">
          {list.map((exc) => {
            const br = branchById(exc.branchId, data);
            const tone = exc.status === 'acknowledged' ? 'good' : exc.status === 'manager-updated' ? 'info' : 'warn';
            const stKey = exc.status === 'needs-review' ? 'needsReview' : exc.status === 'assigned' ? 'assigned' : exc.status === 'manager-updated' ? 'managerUpdated' : 'acknowledged';
            return (
              <div key={exc.id} className="outbox-row">
                <div>
                  <div className="outbox-row__top">
                    <b>{lang === 'bn' ? exc.bnTitle : exc.title}</b>
                    <Status tone={tone}>{statusLabel(lang, stKey)}</Status>
                  </div>
                  <small className="muted block-small">{exc.id} · {br.name} ({br.code}) · {exc.evidence}</small>
                  <small className="muted block-small">{tr(lang, 'দায়িত্বপ্রাপ্ত:', 'Assigned to:')} <b>{exc.assignedToName} ({exc.assignedToId})</b></small>
                  {exc.headOfficeNote && <small className="block-small inline-info"><b>HO Request:</b> {exc.headOfficeNote}</small>}
                  {exc.managerUpdate && <small className="inline-good block-small"><b>Branch Update:</b> {exc.managerUpdate}</small>}
                </div>
                <div className="help-actions">
                  <Button variant="soft-blue" onClick={() => open({ type: 'ngoExceptionDetail', id: exc.id })}>
                    {tr(lang, 'বিস্তারিত', 'Open Case')}
                  </Button>
                  {exc.status === 'needs-review' && (
                    <Button
                      variant="terra"
                      onClick={() => perform(
                        { type: 'assignException', exceptionId: exc.id, actorId: account.id, note: 'Head Office assigned for branch follow-up recount and explanation.' },
                        tr(lang, `${exc.id} শাখা ব্যবস্থাপকের কাছে ন্যস্ত হয়েছে`, `Assigned ${exc.id} to ${exc.assignedToName} and requested an update`),
                      )}
                    >
                      {tr(lang, 'ব্যবস্থাপককে দিন', 'Assign Update')}
                    </Button>
                  )}
                  {exc.status === 'manager-updated' && (
                    <Button
                      variant="blue"
                      icon="check"
                      onClick={() => perform(
                        { type: 'acknowledgeException', exceptionId: exc.id, actorId: account.id },
                        tr(lang, `হেড অফিস ${exc.id}-এর সমাধান স্বীকৃতি দিয়েছে`, `Head Office acknowledged resolution of ${exc.id}`),
                      )}
                    >
                      {tr(lang, 'সমাধান স্বীকৃতি', 'Acknowledge')}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty">
          <Icon name="check" size={20} />
          <b>{tr(lang, 'এই ফিল্টারে কোনো ব্যতিক্রম নেই', 'No Matching Exceptions')}</b>
          <p>{tr(lang, 'শাখার নগদ ঘাটতি বা বিরোধ এলে এখানে দেখাবে', 'Branch cash variances, disputes, and conflicts appear here')}</p>
        </div>
      )}
    </section>
  </div>;
}

export function NgoReports({ data, account, lang, open, perform }) {
  const [branchFilter, setBranchFilter] = useState('all');
  const [bizDate, setBizDate] = useState(DEMO_DATE);

  const summary = ngoTotals(data, branchFilter, bizDate);
  const par = computePar30(data, branchFilter, bizDate);
  const canExport = hasPermission(data, account, 'exportData');

  const closings = (data.closings ?? []).filter((c) => (branchFilter === 'all' || c.branchId === branchFilter));

  async function handleExport(format) {
    if (!canExport) return;
    const headers = ['Branch', 'Code', 'Status', 'Date', 'Wallet (BDT)', 'Confirmed Cash (BDT)', 'Confirmed Total (BDT)', 'Counted Cash (BDT)', 'Variance (BDT)', 'Close Status', 'PAR30 Principal (BDT)', 'Total Principal (BDT)', 'PAR30 (%)'];
    const rows = summary.perBranch.map((row) => {
      const bPar = computePar30(data, row.branch.id, bizDate);
      return [
        row.branch.name,
        row.branch.code,
        row.branch.status,
        bizDate,
        row.wallet,
        row.cash,
        row.confirmedTotal,
        row.handed ?? 0,
        row.variance ?? 0,
        row.closing ? `Closed (${row.closing.id} by ${row.closing.actorName})` : 'Open',
        bPar.par30Principal,
        bPar.totalPrincipal,
        bPar.ratio !== null ? Number(bPar.ratio.toFixed(1)) : 0,
      ];
    });
    const scopeName = branchFilter === 'all' ? 'NGO_All_Branches' : branchById(branchFilter, data).code;
    const filename = `ashshash_ngo_report_${scopeName}_${bizDate}.${format}`;
    if (format === 'xlsx') downloadXlsx(filename, 'NGO_Report', headers, rows);
    else downloadCsv(filename, headers, rows);

    await perform(
      {
        type: 'logExport',
        actorId: account.id,
        branchId: branchFilter,
        format: format.toUpperCase(),
        filename,
        branchLabel: branchFilter === 'all' ? 'All NGO Branches' : branchById(branchFilter, data).name,
        dateRange: bizDate,
        rowCount: rows.length,
      },
      tr(lang, `রিপোর্ট ডাউনলোড হয়েছে: ${filename}`, `Exported ${filename} (${rows.length} branch rows) and logged in Audit History.`),
    );
  }

  return <div className="borrower-wrap">
    <header className="page-head">
      <div>
        <h1>{tr(lang, 'এনজিও রিপোর্ট, ক্লোজিং ও PAR30', 'NGO reports, daily closing, and PAR30')}</h1>
        <p>{tr(lang, 'শাখা ও তারিখ অনুযায়ী সংগ্রহ, দিন বন্ধ এবং সম্মিলিত PAR30। অনুমোদিত ব্যবহারকারীরা Excel বা CSV এক্সপোর্ট করতে পারবেন।', 'Collections, daily closing, and combined NGO PAR30 by branch and date with .xlsx and .csv export.')}</p>
      </div>
      {canExport && (
        <div className="help-actions">
          <Button variant="blue" icon="download" onClick={() => handleExport('xlsx')}>{tr(lang, 'Excel (.xlsx)', 'Export .xlsx')}</Button>
          <Button variant="soft-blue" icon="download" onClick={() => handleExport('csv')}>{tr(lang, 'CSV (.csv)', 'Export .csv')}</Button>
        </div>
      )}
    </header>

    <section className="card filter-bar">
      <label className="field">
        <span>{tr(lang, 'শাখা (আর্কাইভসহ)', 'Branch (includes archived)')}</span>
        <select value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)}>
          <option value="all">{tr(lang, 'সব শাখা (এনজিও সম্মিলিত)', 'All branches (combined NGO)')}</option>
          {allBranches(data).map((b) => <option key={b.id} value={b.id}>{b.name} ({b.code}){b.status === 'archived' ? ' · Archived' : ''}</option>)}
        </select>
      </label>
      <label className="field">
        <span>{tr(lang, 'তারিখ / কাটঅফ', 'Business / cutoff date')}</span>
        <select value={bizDate} onChange={(e) => setBizDate(e.target.value)}>
          <option value={DEMO_DATE}>30 Nov 2026</option>
          <option value={PRIOR_DATE}>29 Nov 2026</option>
          <option value="2026-12-20">20 Dec 2026 (PAR30 forward stress)</option>
        </select>
      </label>
    </section>

    <section className="card">
      <CardHead title={tr(lang, 'পোর্টফোলিও ঝুঁকি (PAR30)', 'Portfolio at risk (PAR30)')} subtitle={tr(lang, '৩০ দিনের বেশি বকেয়া ঋণের মোট আসল ÷ নির্বাচিত পরিধির মোট অবশিষ্ট আসল', 'Outstanding principal of loans >30 days overdue ÷ total outstanding principal in selected scope')} />
      {par.totalPrincipal === 0 ? (
        <div className="empty">
          <Icon name="chart" size={20} />
          <b>{tr(lang, 'কোনো অবশিষ্ট আসল নেই (PAR30 প্রযোজ্য নয়)', 'No outstanding principal in selected scope')}</b>
        </div>
      ) : (
        <>
          <Summary entries={[
            [tr(lang, 'PAR30 অনুপাত', 'PAR30 ratio'), `${par.ratio.toFixed(1)}% (${par.par30Count} loans)`],
            [tr(lang, 'PAR30 অবশিষ্ট আসল', 'PAR30 principal'), fmtMoney(par.par30Principal, lang)],
            [tr(lang, 'মোট অবশিষ্ট আসল', 'Total outstanding principal'), fmtMoney(par.totalPrincipal, lang)],
            [tr(lang, 'পুনঃতফসিলকৃত আসল (আলাদা)', 'Rescheduled principal (separate)'), fmtMoney(par.rescheduledPrincipal, lang)],
          ]} />
          <div className="table-scroll mt-3">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{tr(lang, 'শাখা', 'Branch')}</th>
                  <th>{tr(lang, 'সদস্য', 'Borrower')}</th>
                  <th>{tr(lang, 'বকেয়া দিন', 'Days overdue')}</th>
                  <th>{tr(lang, 'অবশিষ্ট আসল', 'Principal')}</th>
                  <th>PAR30</th>
                </tr>
              </thead>
              <tbody>
                {par.loans.map((l) => (
                  <tr key={l.borrower.id} className={l.inPar30 ? 'is-overdue-row' : ''}>
                    <td>{branchById(l.borrower.branchId, data).name}</td>
                    <td><b>{l.borrower.name}</b> <small className="muted">({l.borrower.code})</small></td>
                    <td>{l.daysOverdue}d</td>
                    <td><b>{fmtMoney(l.principal, lang)}</b></td>
                    <td><Status tone={l.inPar30 ? 'warn' : 'good'}>{l.inPar30 ? '>30d included' : 'Current'}</Status></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>

    <section className="card">
      <CardHead title={tr(lang, 'সংগ্রহ ও দৈনিক ক্লোজিং ইতিহাস', 'Collections and daily closing history')} subtitle={tr(lang, 'প্রতিটি ক্লোজিং স্ন্যাপশটে মূল স্বাক্ষরকারী ব্যবস্থাপকের নাম সংরক্ষিত থাকে', 'Historical close snapshots permanently preserve the manager who signed them')} />
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>{tr(lang, 'ক্লোজ আইডি', 'Close ref')}</th>
              <th>{tr(lang, 'শাখা', 'Branch')}</th>
              <th>{tr(lang, 'তারিখ', 'Date')}</th>
              <th>{tr(lang, 'স্বাক্ষরকারী (সংরক্ষিত)', 'Signed by')}</th>
              <th>{tr(lang, 'ওয়ালেট', 'Wallet')}</th>
              <th>{tr(lang, 'গণনাকৃত নগদ', 'Counted cash')}</th>
              <th>{tr(lang, 'পার্থক্য', 'Variance')}</th>
            </tr>
          </thead>
          <tbody>
            {closings.map((c) => (
              <tr key={c.id}>
                <td><b>{c.id}</b></td>
                <td>{branchById(c.branchId, data).name}</td>
                <td>{formatDate(c.date)}</td>
                <td><b>{c.actorName}</b> <small className="muted">({c.actorId})</small></td>
                <td>{fmtMoney(c.walletTotal, lang)}</td>
                <td><b>{fmtMoney(c.countedCash, lang)}</b></td>
                <td><Status tone={c.variance === 0 ? 'good' : 'warn'}>{c.variance === 0 ? tr(lang, 'মিলেছে', 'Matched') : fmtMoney(c.variance, lang)}</Status></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.exportHistory?.length > 0 && (
        <div className="handover-log mt-3">
          {data.exportHistory.map((exp) => (
            <div key={exp.id} className="handover-log__row">
              <div><b>{exp.id} · {exp.filename}</b><small>{exp.actorName} · {exp.branch} · {exp.dateRange}</small></div>
              <Status tone="good">{exp.format} · {exp.rows} rows</Status>
            </div>
          ))}
        </div>
      )}
    </section>
  </div>;
}

export function NgoAudit({ data, lang }) {
  const [branchFilter, setBranchFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [staffFilter, setStaffFilter] = useState('all');
  const [actionFilter, setActionFilter] = useState('all');

  const uniqueActors = Array.from(new Map((data.audit ?? []).map((e) => [e.actorId, `${e.actorName} (${e.actorId})`])).entries());
  const uniqueDates = Array.from(new Set((data.audit ?? []).map((e) => e.date).filter(Boolean))).sort().reverse();

  const rows = (data.audit ?? []).filter((ev) => {
    if (branchFilter !== 'all' && ev.branchId !== branchFilter && ev.branchId !== 'all') return false;
    if (dateFilter !== 'all' && ev.date !== dateFilter) return false;
    if (staffFilter !== 'all' && ev.actorId !== staffFilter) return false;
    if (actionFilter !== 'all' && ev.category !== actionFilter) return false;
    return true;
  });

  return <div className="borrower-wrap">
    <header className="page-head">
      <div>
        <h1>{tr(lang, 'অডিট ইতিহাস', 'Audit history')}</h1>
        <p>{tr(lang, 'কে, কখন, কেন কোন রেকর্ড পরিবর্তন করেছে এবং পূর্ববর্তী ও নতুন মান দেখুন', 'Immutable log of who acted, when, why, which record changed, and previous vs new values')}</p>
      </div>
      <span className="muted">{tr(lang, 'শুধুমাত্র পাঠযোগ্য', 'Read-only')}</span>
    </header>

    <section className="card filter-bar filter-bar--4">
      <label className="field">
        <span>{tr(lang, 'শাখা', 'Branch')}</span>
        <select value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)}>
          <option value="all">{tr(lang, 'সব শাখা', 'All Branches')}</option>
          {allBranches(data).map((b) => <option key={b.id} value={b.id}>{b.name} ({b.code})</option>)}
        </select>
      </label>
      <label className="field">
        <span>{tr(lang, 'তারিখ', 'Date')}</span>
        <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
          <option value="all">{tr(lang, 'সব তারিখ', 'All Dates')}</option>
          {uniqueDates.map((d) => <option key={d} value={d}>{formatDate(d)}</option>)}
        </select>
      </label>
      <label className="field">
        <span>{tr(lang, 'কর্মী / সদস্য', 'Staff / Actor')}</span>
        <select value={staffFilter} onChange={(e) => setStaffFilter(e.target.value)}>
          <option value="all">{tr(lang, 'সবাই', 'All Staff')}</option>
          {uniqueActors.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <label className="field">
        <span>{tr(lang, 'কার্যক্রম', 'Action')}</span>
        <select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)}>
          <option value="all">{tr(lang, 'সব কার্যক্রম', 'All Actions')}</option>
          <option value="payment">Payment</option>
          <option value="handover">Handover</option>
          <option value="closing">Closing</option>
          <option value="exception">Exception</option>
          <option value="branch">Branch</option>
          <option value="staff">Staff / Access</option>
          <option value="rules">Follow-Up Rules</option>
          <option value="approval">Approval</option>
          <option value="schedule">Schedule</option>
          <option value="import">Import / Export</option>
        </select>
      </label>
    </section>

    <section className="card">
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>{tr(lang, 'কখন (BDT)', 'When')}</th>
              <th>{tr(lang, 'কে', 'Actor')}</th>
              <th>{tr(lang, 'শাখা', 'Branch')}</th>
              <th>{tr(lang, 'রেকর্ড ও কারণ', 'Record & Why')}</th>
              <th>{tr(lang, 'পূর্ববর্তী মান', 'Previous Value')}</th>
              <th>{tr(lang, 'নতুন মান', 'New Value')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((ev) => (
              <tr key={ev.id}>
                <td><small className="block-small"><b>{ev.id}</b></small><small className="muted">{ev.at}</small></td>
                <td><b>{ev.actorName}</b><small className="muted block-small">{ev.actorId}</small></td>
                <td>{ev.branchId === 'all' ? 'All NGO' : branchById(ev.branchId, data).name}</td>
                <td>
                  <Status tone="info">{ev.category}</Status> <b className="audit-target">{ev.target}</b>
                  <small className="muted block-small">{ev.reason || ev.summary}</small>
                </td>
                <td><small className="muted">{ev.prevVal}</small></td>
                <td><b>{ev.newVal}</b></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  </div>;
}
