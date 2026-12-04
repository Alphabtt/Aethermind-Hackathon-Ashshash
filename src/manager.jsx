import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Avatar, Button, CardHead, FeedRow, Icon, Status, Summary, phoneLayout, reduceMotion } from './ui.jsx';
import {
  allBorrowers,
  branchById,
  branchSummary,
  byId,
  CHECKER,
  computePar30,
  count,
  DEMO_DATE,
  effectiveRules,
  formatDate,
  handoverStatus,
  hasPermission,
  MANAGER,
  money,
  OFFICER,
  openDiscrepancyCount,
  pendingApprovalCount,
  PRIOR_DATE,
  recentPayments,
  ruleAffectedCases,
  statement,
} from './demo.js';
import { downloadCsv, downloadXlsx, SAMPLE_IMPORT_ROWS, SAMPLE_WORKBOOK_NAME, validateImportRows } from './export.js';
import { fmtMoney, statusLabel, tr } from './i18n.js';

const ranges = [['week', '7 Days'], ['month', '30 Days'], ['quarter', 'Quarter']];
const target = 3500;
const dayLabel = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

function branchDay(offset, amounts) {
  const date = new Date(`${DEMO_DATE}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - offset);
  const quiet = [0, 6].includes(date.getUTCDay());
  const base = quiet ? 1800 + (offset * 150) % 500 : 2400 + (offset * 250) % 900;
  const wallet = offset ? Math.round((base * (.58 + (offset % 5) * .03)) / 50) * 50 : amounts.wallet;
  const cash = offset ? base - wallet : amounts.cash;
  const total = wallet + cash;
  const payments = offset ? Math.max(1, Math.round(total / 450)) : (wallet > 0 ? 1 : 0) + (cash > 0 ? 1 : 0);
  return { date, wallet, cash, total, payments, isToday: offset === 0 };
}

function chartPeriods(range, amounts) {
  const days = range === 'week' ? 7 : range === 'month' ? 30 : 91;
  const history = Array.from({ length: days }, (_, i) => branchDay(days - 1 - i, amounts));
  if (range !== 'quarter') return { history, periods: history, maximum: 5000, goal: target };
  const periods = Array.from({ length: 13 }, (_, i) => {
    const week = history.slice(i * 7, (i + 1) * 7);
    return week.reduce((part, next) => ({
      date: part.date, wallet: part.wallet + next.wallet, cash: part.cash + next.cash, total: part.total + next.total,
      payments: part.payments + next.payments, isToday: part.isToday || next.isToday,
    }), { date: week[0].date, wallet: 0, cash: 0, total: 0, payments: 0, isToday: false });
  });
  return { history, periods, maximum: 28000, goal: target * 7 };
}

function CapsulePlot({ periods, maximum, goal, range, lang, open }) {
  const ref = useRef(null);
  const old = useRef(null);
  const [tip, setTip] = useState(null);
  const large = periods.length > 16;
  const selected = tip === null ? null : periods[tip];
  const label = (period) => `${range === 'quarter' ? 'Week of ' : ''}${dayLabel.format(period.date)}`;

  useLayoutEffect(() => {
    const plot = ref.current;
    const previous = old.current;
    old.current = { periods, maximum };
    if (!previous || reduceMotion()) return;
    const targetOffset = (amount, limit) => 100 - Math.min(100, amount / limit * 100);
    const ctx = gsap.context(() => {
      const tracks = plot.querySelectorAll('.capsule');
      tracks.forEach((track, i) => {
        const entry = periods[i];
        const before = previous.periods[Math.min(previous.periods.length - 1, Math.floor((i + .5) * previous.periods.length / periods.length))];
        for (const [key, selector] of [['total', '.capsule__total'], ['wallet', '.capsule__wallet']]) {
          gsap.fromTo(track.querySelector(selector), { y: 0, yPercent: targetOffset(before[key], previous.maximum) }, {
            y: 0, yPercent: targetOffset(entry[key], maximum), duration: .15, ease: 'power2.out', clearProps: 'transform',
          });
        }
      });
    }, plot);
    return () => ctx.revert();
  }, [periods, maximum]);

  return <div ref={ref} className={`capsules ${large ? 'capsules--dense' : ''} ${range === 'week' ? 'capsules--week' : ''}`} onPointerLeave={() => setTip(null)}>
    <div className="capsules__grid" aria-hidden="true">{[1, .75, .5, .25, 0].map((fraction) => <div key={fraction}><span>{fraction ? `${maximum * fraction / 1000}k` : '0'}</span></div>)}</div>
    <div className="capsules__plot">
      <div className="capsule-target" style={{ bottom: `${goal / maximum * 100}%` }} aria-hidden="true"><b>Target · {fmtMoney(goal, lang)}</b></div>
      <div className="capsules__columns" aria-label="Repayments chart">
        {periods.map((period, i) => <div className={`capsule-slot ${i === periods.length - 1 ? 'is-latest' : ''} ${i === tip ? 'is-tip' : ''}`} key={period.date.toISOString()}>
          <button className="capsule" type="button" aria-label={`${label(period)}, ${fmtMoney(period.total, lang)} collected`}
            onPointerEnter={() => setTip(i)} onFocus={() => setTip(i)} onBlur={() => setTip(null)} onClick={() => open({ type: 'chart', period, label: label(period) })}>
            <span className="capsule__total" style={{ '--offset': `${100 - Math.min(100, period.total / maximum * 100)}%` }} />
            <span className="capsule__wallet" style={{ '--offset': `${100 - Math.min(100, period.wallet / maximum * 100)}%` }} />
          </button>
          <span className="capsule-label" aria-hidden="true">{range === 'week' ? (() => { const [wd, day] = dayLabel.format(period.date).split(' '); return <><span className="capsule-label__wd">{wd}</span> {day}</>; })() : range === 'quarter' && i === periods.length - 1 ? 'Now' : period.date.getUTCDate()}</span>
        </div>)}
      </div>
      {selected && <div className="chart-tip" role="tooltip" style={{ left: `${(tip + .5) / periods.length * 100}%`, bottom: `min(calc(${Math.min(100, selected.total / maximum * 100)}% + 12px), calc(100% - 64px))` }}>
        <b>{fmtMoney(selected.total, lang)}</b><small>{label(selected)}</small><small>{fmtMoney(selected.wallet, lang)} wallet · {fmtMoney(selected.cash, lang)} cash</small>
      </div>}
    </div>
  </div>;
}

function HandoverQuickCard({ amounts, branch, lang, open, go }) {
  const hasResult = amounts.handed !== null;
  const discrepancy = hasResult && amounts.variance !== 0;
  const short = hasResult && amounts.variance < 0;
  const denom = amounts.cash || amounts.forecast || 1;
  const fillRatio = Math.min(1, (amounts.handed ?? 0) / denom);

  return <section className={`handover-card ${discrepancy ? 'handover-card--terra' : ''}`}>
    <p className="handover-card__label">{tr(lang, 'নগদ হস্তান্তর ও দিন বন্ধ', 'Cash handover & close')} · {branch.name}</p>
    <h2>{amounts.closing ? tr(lang, 'দিন বন্ধ সম্পন্ন', 'Branch day closed') : hasResult ? (discrepancy ? handoverStatus(amounts) : tr(lang, 'হিসাব মিলেছে', 'Handover matched')) : `${fmtMoney(amounts.cash, lang)} ${tr(lang, 'পোস্ট নগদ', 'posted cash')}`}</h2>
    <p>
      {hasResult
        ? tr(lang, `ভৌত গণনা ${fmtMoney(amounts.handed, lang)} (${amounts.entries.length} এন্ট্রি) · অপেক্ষমাণ জিম্মা ${fmtMoney(amounts.pendingCustody, lang)}`, `Physical count ${fmtMoney(amounts.handed, lang)} (${amounts.entries.length} count${amounts.entries.length === 1 ? '' : 's'}) · Pending custody ${fmtMoney(amounts.pendingCustody, lang)}`)
        : tr(lang, `প্রত্যাশিত পোস্ট নগদ ${fmtMoney(amounts.cash, lang)} · অপেক্ষমাণ জিম্মা ${fmtMoney(amounts.pendingCustody, lang)}`, `Expected handover ${fmtMoney(amounts.cash, lang)} · Pending custody ${fmtMoney(amounts.pendingCustody, lang)}`)}
    </p>
    <span className="handover-bar" role="meter" aria-label="Cash handed over" aria-valuemin={0} aria-valuemax={denom} aria-valuenow={Math.min(denom, amounts.handed ?? 0)}>
      <i style={{ '--handover-ratio': fillRatio }} />
    </span>
    <div className="handover-card__actions">
      {discrepancy && <Button variant="white" icon="alert" onClick={() => open({ type: 'discrepancy', branchId: branch.id })}>{tr(lang, 'ঘাটতি পর্যালোচনা', 'Review shortage')}</Button>}
      {amounts.cash > 0 && (!hasResult || short) && (
        <Button variant={discrepancy ? 'glass' : 'white'} icon="plus" onClick={() => open({ type: 'handover', branchId: branch.id })}>
          {short ? tr(lang, `বাকি ${fmtMoney(Math.abs(amounts.variance), lang)} গণনা`, `Log ${fmtMoney(Math.abs(amounts.variance), lang)} count`) : tr(lang, 'নগদ গণনা', 'Record count')}
        </Button>
      )}
      <Button variant="glass" onClick={() => go('manager/handover')}>{tr(lang, 'দিন বন্ধ', 'Day close')}</Button>
    </div>
  </section>;
}

export function ManagerOverview({ data, account, lang, open, go }) {
  const [range, setRange] = useState(() => (phoneLayout() ? 'week' : 'month'));
  const myBranchId = account.branchId ?? 'central';
  const myBranch = branchById(myBranchId, data);
  const amounts = branchSummary(data, myBranchId, DEMO_DATE);
  const { history, periods, maximum, goal } = useMemo(() => chartPeriods(range, amounts), [range, amounts.wallet, amounts.cash]);
  const totalChart = history.reduce((sum, d) => sum + d.total, 0);
  const walletChart = history.reduce((sum, d) => sum + d.wallet, 0);
  const paymentsChart = history.reduce((sum, d) => sum + d.payments, 0);

  const branchBorrowers = allBorrowers(data).filter((b) => b.branchId === myBranchId);
  const repeatSample = branchBorrowers.find((b) => !b.isFirstTime && b.bracAdvisory?.tone === 'warn') ?? branchBorrowers.find((b) => !b.isFirstTime);
  const firstTimeSample = branchBorrowers.find((b) => b.isFirstTime);

  const totalDue = branchBorrowers.reduce((sum, b) => sum + statement(data, b).remaining, 0);
  const discrepancies = openDiscrepancyCount(data, myBranchId);
  const pendingApprovals = pendingApprovalCount(data, myBranchId);
  const par = computePar30(data, myBranchId, DEMO_DATE);
  const hoAssigned = (data.exceptions ?? []).filter((e) => e.branchId === myBranchId && e.status === 'assigned');

  return <div className="stack">
    <header className="hero">
      <div>
        <h1 className="hero__title">{myBranch.name} <span className="en-sub">({myBranch.code})</span></h1>
        <p className="hero__sub">{myBranch.location} · {formatDate(DEMO_DATE)}</p>
      </div>
      <div className="hero__actions">
        <Button variant="blue" icon="cash" onClick={() => go('manager/handover')}>{tr(lang, 'হস্তান্তর ও দিন বন্ধ', 'Handover & close')}</Button>
        <Button variant="soft-terra" icon="alert" onClick={() => go('manager/cases')}>{tr(lang, `পর্যালোচনা (${discrepancies})`, `Exceptions (${discrepancies})`)}</Button>
      </div>
    </header>

    {hoAssigned.map((exc) => (
      <section key={exc.id} className="notice-banner notice-banner--terra">
        <div>
          <span className="demo-tag">{tr(lang, 'হেড অফিস থেকে ন্যস্ত · NGO-001', 'Assigned by head office (NGO-001)')}</span>
          <h3 className="mt-1">{lang === 'bn' ? exc.bnTitle : exc.title}</h3>
          <p className="muted mt-1">{exc.headOfficeNote || exc.whyFlagged}</p>
        </div>
        <Button variant="terra" icon="plus" onClick={() => exc.type === 'shortage' ? open({ type: 'handover', branchId: myBranchId }) : go('manager/cases')}>
          {exc.type === 'shortage' ? tr(lang, 'দ্বিতীয় গণনা লিখুন', 'Record recount') : tr(lang, 'কেস খুলুন', 'Open case')}
        </Button>
      </section>
    ))}

    <section className="kpi-grid kpi-grid--4" aria-label="Branch summary metrics">
      <button type="button" className="kpi-card kpi-card--btn" onClick={() => go('manager/handover')}>
        <small>{tr(lang, 'আজকের নিশ্চিত আদায়', 'Today confirmed')}</small>
        <strong>{fmtMoney(amounts.confirmedTotal, lang)}</strong>
        <span>{tr(lang, `ওয়ালেট ${fmtMoney(amounts.wallet, lang)} · নগদ ${fmtMoney(amounts.cash, lang)}`, `Wallet ${fmtMoney(amounts.wallet, lang)} · Cash ${fmtMoney(amounts.cash, lang)}`)}</span>
      </button>
      <button type="button" className="kpi-card kpi-card--btn kpi-card--info" onClick={() => go('manager/handover')}>
        <small>{tr(lang, 'ভৌত গণনা ও জিম্মা', 'Physical count / custody')}</small>
        <strong>{amounts.handed === null ? fmtMoney(0, lang) : fmtMoney(amounts.handed, lang)}</strong>
        <span>{tr(lang, `অপেক্ষমাণ জিম্মা ${fmtMoney(amounts.pendingCustody, lang)}`, `Pending custody ${fmtMoney(amounts.pendingCustody, lang)}`)}</span>
      </button>
      <button type="button" className="kpi-card kpi-card--btn kpi-card--warn" onClick={() => go('manager/par')}>
        <small>{tr(lang, 'শাখা PAR30 ও বাকি', 'Branch PAR30 & due')}</small>
        <strong>{par.ratio !== null ? `${par.ratio.toFixed(1)}%` : 'N/A'}</strong>
        <span>{tr(lang, `কিস্তি বাকি ${fmtMoney(totalDue, lang)}`, `Installments due ${fmtMoney(totalDue, lang)}`)}</span>
      </button>
      <button type="button" className="kpi-card kpi-card--btn kpi-card--info" onClick={() => go('manager/approvals')}>
        <small>{tr(lang, 'ব্যতিক্রম ও অনুমোদন', 'Open cases & approvals')}</small>
        <strong>{discrepancies + pendingApprovals}</strong>
        <span>{tr(lang, `${discrepancies}টি যাচাই · ${pendingApprovals}টি অনুমোদন`, `${discrepancies} cases · ${pendingApprovals} approvals`)}</span>
      </button>
    </section>

    <div className="overview-grid">
      <div className="overview-main">
        <section className="card collection-chart">
          <CardHead title={tr(lang, 'শাখার কিস্তি আদায়', 'Branch repayment activity')}>
            <div className="chart-legend"><span><i /> {tr(lang, 'নগদ', 'Cash')}</span><span><i className="swatch-wallet" /> {tr(lang, 'ওয়ালেট', 'Wallet')}</span></div>
            <div className="range" role="group" aria-label="Repayment period" style={{ '--active-range': ranges.findIndex(([o]) => range === o) }}>
              <span className="range__active" aria-hidden="true" />
              {ranges.map(([option, title]) => <button key={option} type="button" aria-pressed={range === option} onClick={() => setRange(option)}>{title}</button>)}
            </div>
          </CardHead>
          <div className="chart-summary">
            <div><small>{tr(lang, 'মোট আদায়', 'Collected')}</small><b>{fmtMoney(totalChart, lang)}</b></div>
            <div><small>{tr(lang, 'কিস্তি সংখ্যা', 'Installments')}</small><b>{count(paymentsChart)}</b></div>
            <div><small>{tr(lang, 'ওয়ালেট অংশ', 'Wallet share')}</small><b>{totalChart ? Math.round((walletChart / totalChart) * 100) : 0}%</b></div>
          </div>
          <CapsulePlot periods={periods} maximum={maximum} goal={goal} range={range} lang={lang} open={open} />
        </section>

        <section className="card">
          <CardHead title={tr(lang, 'শাখার সাম্প্রতিক লেনদেন', 'Recent branch transactions')}>
            <button type="button" className="link-button" onClick={() => go('manager/borrowers')}>{tr(lang, 'শাখার সদস্য', 'Branch borrowers')}</button>
          </CardHead>
          <div className="feed">
            {recentPayments(data, myBranchId).slice(0, 7).map((receipt) => {
              const member = byId(receipt.borrowerId, data);
              const isRev = receipt.method === 'Reversal';
              return (
                <FeedRow
                  key={receipt.id}
                  title={`${member?.name ?? receipt.borrowerId} · ${receipt.id}`}
                  detail={`${formatDate(receipt.date)} · ${receipt.method}${receipt.reversedBy ? ` · Reversed by ${receipt.reversedBy}` : ''}${receipt.reversalOf ? ` · Reversal of ${receipt.reversalOf}` : ''}`}
                  lead={<span className={`feed-icon ${isRev || receipt.reversedBy ? 'feed-icon--warn' : 'feed-icon--good'}`}><Icon name={isRev ? 'repeat' : receipt.method === 'Cash' ? 'cash' : 'wallet'} size={16} /></span>}
                  end={<strong>{receipt.amount < 0 ? `-${fmtMoney(Math.abs(receipt.amount), lang)}` : fmtMoney(receipt.amount, lang)}</strong>}
                  onClick={() => open({ type: 'receipt', receipt })}
                />
              );
            })}
          </div>
        </section>
      </div>

      <aside className="overview-side">
        <HandoverQuickCard amounts={amounts} branch={myBranch} lang={lang} open={open} go={go} />

        <section className="card">
          <CardHead
            title={tr(lang, 'BRAC Dabi AI ঝুঁকি প্রিভিউ (সিমুলেটেড)', 'BRAC Dabi AI risk preview (simulated)')}
            subtitle={tr(lang, 'যোগ্য পুনরাবৃত্তি বনাম প্রথমবার ঋণগ্রহীতার তুলনা। মডেল প্রশিক্ষণ ফাইনালিস্ট পর্বে।', 'Loan-cycle advisory for repeat borrowers. Training planned for finalist build.')}
          />
          <div className="quick-links-stack">
            {repeatSample && (
              <Button variant="soft-terra" icon="alert" onClick={() => open({ type: 'followUpCase', id: repeatSample.id })}>
                {tr(lang, `পুনরাবৃত্তি সদস্য: ${repeatSample.name} (ফ্ল্যাগ)`, `Repeat borrower: ${repeatSample.name} (advisory flag)`)}
              </Button>
            )}
            {firstTimeSample && (
              <Button variant="soft-blue" icon="users" onClick={() => open({ type: 'followUpCase', id: firstTimeSample.id })}>
                {tr(lang, `প্রথমবার সদস্য: ${firstTimeSample.name} (পর্যাপ্ত ইতিহাস নেই)`, `First-time borrower: ${firstTimeSample.name} (no AI estimate)`)}
              </Button>
            )}
          </div>
        </section>

        <section className="card">
          <CardHead title={tr(lang, 'শাখা টুলস ও রিপোর্ট', 'Branch controls')} />
          <div className="quick-links-stack">
            <Button variant="soft-blue" icon="chart" onClick={() => go('manager/par')}>{tr(lang, 'শাখা PAR30 রিপোর্ট', 'Branch PAR30 report')}</Button>
            <Button variant="soft-blue" icon="shield" onClick={() => go('manager/approvals')}>{tr(lang, 'অনুমোদন ও অডিট', 'Approvals & audit')}</Button>
            <Button variant="soft-blue" icon="upload" onClick={() => go('manager/settings')}>{tr(lang, 'নিয়ম, Excel ইমপোর্ট ও এক্সপোর্ট', 'Rules, Excel import & export')}</Button>
          </div>
        </section>
      </aside>
    </div>
  </div>;
}

export function ManagerHandover({ data, account, lang, open, go, perform }) {
  const myBranchId = account.branchId ?? 'central';
  const myBranch = branchById(myBranchId, data);
  const [bizDate, setBizDate] = useState(DEMO_DATE);

  const amounts = branchSummary(data, myBranchId, bizDate);
  const canClose = hasPermission(data, account, 'dayClose');
  const closedSnapshot = amounts.closing;
  const isToday = bizDate === DEMO_DATE;
  const discrepancy = isToday && amounts.handed !== null && amounts.variance !== 0;
  const short = isToday && amounts.handed !== null && amounts.variance < 0;
  const hoRequest = (data.exceptions ?? []).find((e) => e.branchId === myBranchId && e.type === 'shortage' && e.status === 'assigned');

  const branchCashTx = data.transactions.filter((t) => t.branchId === myBranchId && t.date === bizDate && t.method === 'Cash' && !t.reversedBy);
  const openDisc = openDiscrepancyCount(data, myBranchId);
  const openAppr = pendingApprovalCount(data, myBranchId);

  const readiness = [
    {
      id: 'handover',
      ok: amounts.cash === 0 || (amounts.handed !== null && amounts.variance === 0),
      label: tr(lang, 'ভৌত নগদ গণনা ও পোস্ট নগদ মিলেছে', 'Physical cash count matches expected handover'),
      detail: handoverStatus(amounts),
      action: isToday && amounts.cash > 0 && (amounts.handed === null || short)
        ? { label: short ? tr(lang, `বাকি ${money(Math.abs(amounts.variance))} গণনা`, `Log ${money(Math.abs(amounts.variance))}`) : tr(lang, 'গণনা লিখুন', 'Record Count'), onClick: () => open({ type: 'handover', branchId: myBranchId }) }
        : null,
    },
    {
      id: 'custody',
      ok: amounts.pendingCustody === 0,
      label: tr(lang, 'অপেক্ষমাণ জিম্মা আলাদাভাবে চিহ্নিত', 'Pending confirmation / offline custody tracked separately'),
      detail: amounts.pendingCustody > 0 ? `${money(amounts.pendingCustody)} pending custody` : '৳0 pending custody',
      action: null,
    },
    {
      id: 'exceptions',
      ok: openDisc === 0,
      label: tr(lang, 'শাখার ব্যতিক্রম ও বিরোধ পর্যালোচনা', 'Open branch exceptions reviewed'),
      detail: openDisc > 0 ? `${openDisc} open case(s)` : 'All clear',
      action: openDisc > 0 ? { label: tr(lang, 'ব্যতিক্রম দেখুন', 'Open Cases'), onClick: () => go('manager/cases') } : null,
    },
    {
      id: 'approvals',
      ok: openAppr === 0,
      label: tr(lang, 'দ্বৈত অনুমোদন (Maker-Checker)', 'Pending maker-checker approvals'),
      detail: openAppr > 0 ? `${openAppr} pending` : 'None pending',
      action: openAppr > 0 ? { label: tr(lang, 'অনুমোদন', 'Approvals'), onClick: () => go('manager/approvals') } : null,
    },
  ];

  const branchClosings = (data.closings ?? []).filter((c) => c.branchId === myBranchId);
  const adjustments = (data.postCloseAdjustments ?? []).filter((a) => a.branchId === myBranchId);

  return <div className="stack">
    <header className="page-head">
      <div>
        <h1>{tr(lang, 'নগদ হস্তান্তর ও দিন বন্ধ', 'Cash handover and day close')}</h1>
        <p>{myBranch.name} ({myBranch.code}) · {formatDate(bizDate)} (BDT)</p>
      </div>
      <Status tone={closedSnapshot ? 'good' : discrepancy ? 'warn' : amounts.handed !== null ? 'good' : 'info'}>
        {closedSnapshot ? `${statusLabel(lang, 'closed')} (${closedSnapshot.id})` : handoverStatus(amounts)}
      </Status>
    </header>

    {hoRequest && (
      <div className="notice-banner notice-banner--terra">
        <div>
          <span className="demo-tag">{tr(lang, 'হেড অফিস ফলো-আপ অনুরোধ (NGO-001)', 'Head office follow-up request (NGO-001)')}</span>
          <p className="mt-1">{hoRequest.headOfficeNote}</p>
        </div>
        <Button variant="terra" icon="plus" onClick={() => open({ type: 'handover', branchId: myBranchId })}>
          {tr(lang, 'দ্বিতীয় গণনা লিখুন', 'Log follow-up count')}
        </Button>
      </div>
    )}

    <section className="card filter-bar">
      <div className="field">
        <span>{tr(lang, 'নির্ধারিত শাখা', 'Assigned branch')}</span>
        <input type="text" readOnly value={`${myBranch.name} (${myBranch.code})`} />
      </div>
      <label className="field">
        <span>{tr(lang, 'ব্যবসায়িক তারিখ', 'Business date')}</span>
        <select value={bizDate} onChange={(e) => setBizDate(e.target.value)}>
          <option value={DEMO_DATE}>30 Nov 2026 (Current business day)</option>
          <option value={PRIOR_DATE}>29 Nov 2026 (Prior business day)</option>
        </select>
      </label>
    </section>

    <div className="two-col">
      <div className="stack">
        <section className="card">
          <CardHead title={tr(lang, 'শাখার নগদ হিসাব ও গণনা', 'Branch cash reconciliation')} />
          <Summary entries={[
            [tr(lang, 'পোস্ট নগদ / প্রত্যাশিত হস্তান্তর', 'Posted cash / expected handover'), fmtMoney(amounts.cash, lang)],
            [tr(lang, 'ভৌত গণনাকৃত মোট নগদ', 'Physical cash counted'), amounts.handed === null ? tr(lang, 'গণনা বাকি', 'Not counted yet') : fmtMoney(amounts.handed, lang)],
            [tr(lang, 'মোবাইল ওয়ালেট মোট', 'Confirmed wallet total'), fmtMoney(amounts.wallet, lang)],
            [tr(lang, 'অপেক্ষমাণ জিম্মা (আলাদা)', 'Pending custody (separate)'), fmtMoney(amounts.pendingCustody, lang)],
            [tr(lang, 'খোলা পার্থক্য (কম/বেশি)', 'Open difference'), amounts.variance === null ? '—' : amounts.variance === 0 ? tr(lang, `মিলেছে (${fmtMoney(0, 'bn')})`, 'Matched (৳0)') : handoverStatus(amounts)],
          ]} />

          {branchCashTx.length > 0 && isToday && (
            <div className={`detail-flag mt-3 ${discrepancy ? 'detail-flag--warn' : 'detail-flag--good'}`}>
              <Icon name={discrepancy ? 'alert' : 'check'} size={18} />
              <div>
                <b>{tr(lang, `সদস্যের বৈধ রসিদ সুরক্ষিত (${branchCashTx.map((t) => t.id).join(', ')})`, `Borrower valid receipt protected (${branchCashTx.map((t) => t.id).join(', ')})`)}</b>
                <p>{tr(lang, 'নগদ ঘাটতি কর্মী পর্যায়ে যাচাই হয়। সদস্যের কিস্তি পরিশোধিত ও রসিদ বৈধ থাকে।', 'A handover shortage opens a staff review while the borrower’s valid receipt stays paid.')}</p>
              </div>
            </div>
          )}

          {isToday && amounts.cash > 0 && (
            <div className="help-actions mt-3">
              <Button variant="terra" icon="plus" onClick={() => open({ type: 'handover', branchId: myBranchId })}>
                {short
                  ? tr(lang, `বাকি ${fmtMoney(Math.abs(amounts.variance), lang)} দ্বিতীয় গণনা`, `Record ${fmtMoney(Math.abs(amounts.variance), lang)} (2nd count)`)
                  : closedSnapshot
                    ? tr(lang, 'ক্লোজের পরবর্তী সমন্বয়', 'Post-close adjustment')
                    : tr(lang, 'নগদ গণনা লিখুন', 'Record cash count')}
              </Button>
              {discrepancy && (
                <Button variant="soft-blue" icon="alert" onClick={() => open({ type: 'discrepancy', branchId: myBranchId })}>
                  {tr(lang, 'ঘাটতি পর্যালোচনা', 'Review shortage')}
                </Button>
              )}
            </div>
          )}
        </section>

        <section className="card">
          <CardHead title={tr(lang, 'ভৌত গণনার অডিট লগ', 'Physical count log')} subtitle={tr(lang, 'প্রতিটি গণনা আলাদা এন্ট্রি হিসেবে সংরক্ষিত থাকে', 'Original and follow-up counts are both preserved')} />
          {amounts.entries.length > 0 ? (
            <div className="handover-log">
              {amounts.entries.map((entry) => (
                <div key={entry.id} className="handover-log__row">
                  <div><b>{entry.seq} ({entry.id}) · {entry.label}</b><small>{formatDate(entry.date)}</small></div>
                  <strong>+{fmtMoney(entry.amount, lang)}</strong>
                </div>
              ))}
              <div className="handover-log__row handover-log__total">
                <div><b>{tr(lang, 'মোট ভৌত গণনা', 'Combined counted cash')}</b><small>{amounts.entries.length} {tr(lang, 'টি গণনা সংরক্ষিত', 'count(s) preserved')}</small></div>
                <strong>{fmtMoney(amounts.handed, lang)}</strong>
              </div>
            </div>
          ) : <p className="muted">{tr(lang, 'এখনো কোনো ভৌত গণনা লেখা হয়নি', 'No cash counts logged yet')}</p>}
        </section>

        {adjustments.length > 0 && (
          <section className="card">
            <CardHead title={tr(lang, 'দিন বন্ধের পরবর্তী সংযুক্ত সমন্বয়', 'Post-close linked adjustments')} subtitle={tr(lang, 'মূল ক্লোজিং স্ন্যাপশট অপরিবর্তিত থাকে', 'Linked to original closing snapshot without overwriting it')} />
            <div className="handover-log">
              {adjustments.map((adj) => (
                <div key={adj.id} className="handover-log__row">
                  <div><b>{adj.id} · {adj.kind} (Linked to {adj.closingId})</b><small>{adj.summary}</small></div>
                  <strong>+{fmtMoney(adj.amount, lang)}</strong>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <aside className="stack">
        <section className="card">
          <CardHead title={tr(lang, 'দিন বন্ধের প্রস্তুতি', 'Day-end readiness')} />
          <div className="checklist">
            {readiness.map((item) => (
              <div key={item.id} className="checklist__row">
                <span className={`feed-icon ${item.ok ? 'feed-icon--good' : 'feed-icon--warn'}`}><Icon name={item.ok ? 'check' : 'alert'} size={16} /></span>
                <div><b>{item.label}</b><small>{item.detail}</small></div>
                {item.action && <Button variant="soft-terra" onClick={item.action.onClick}>{item.action.label}</Button>}
              </div>
            ))}
          </div>
          <div className="mt-3">
            {closedSnapshot ? (
              <div className="detail-flag detail-flag--good">
                <Icon name="lock" size={18} />
                <div>
                  <b>{tr(lang, `দিন বন্ধ সম্পন্ন (${closedSnapshot.id})`, `Branch day closed (${closedSnapshot.id})`)}</b>
                  <p>{closedSnapshot.actorName} ({closedSnapshot.actorId}) · {closedSnapshot.closedAt}</p>
                </div>
              </div>
            ) : !canClose ? (
              <div className="detail-flag detail-flag--warn"><Icon name="lock" size={18} /><div><b>{tr(lang, 'অনুমতি সীমাবদ্ধ', 'Day close restricted')}</b><p>Enable Day Close in Staff Permissions.</p></div></div>
            ) : (
              <Button
                variant="blue"
                icon="lock"
                onClick={() => perform(
                  { type: 'closeBusinessDay', branchId: myBranchId, date: bizDate, actorId: account.id },
                  tr(lang, `${myBranch.name}-এর দিন বন্ধ স্ন্যাপশট সংরক্ষিত`, `Closed ${myBranch.name} for ${formatDate(bizDate)}`),
                )}
              >
                {tr(lang, 'দিন বন্ধ করুন', 'Close branch day')}
              </Button>
            )}
          </div>
        </section>

        <section className="card">
          <CardHead title={tr(lang, 'পূর্ববর্তী দিন বন্ধের ইতিহাস', 'Prior closes')} subtitle={tr(lang, 'স্বাক্ষরকারীর নাম স্থায়ীভাবে সংরক্ষিত থাকে', 'Original signer preserved even after staff reassignment')} />
          {branchClosings.length > 0 ? (
            <div className="handover-log">
              {branchClosings.map((snap) => (
                <div key={snap.id} className="handover-log__row">
                  <div>
                    <b>{snap.id} · {formatDate(snap.date)}</b>
                    <small>Signed by {snap.actorName} ({snap.actorId}) · Counted {fmtMoney(snap.countedCash, lang)} ({snap.entries.length} count{snap.entries.length === 1 ? '' : 's'}) · Wallet {fmtMoney(snap.walletTotal, lang)}</small>
                  </div>
                  <Status tone={snap.variance === 0 ? 'good' : 'warn'}>{snap.variance === 0 ? tr(lang, 'মিলেছে', 'Matched') : fmtMoney(snap.variance, lang)}</Status>
                </div>
              ))}
            </div>
          ) : <p className="muted">{tr(lang, 'এখনো কোনো ক্লোজিং স্ন্যাপশট নেই', 'No prior closes yet')}</p>}
        </section>
      </aside>
    </div>
  </div>;
}

export function ManagerCases({ data, account, lang, open }) {
  const myBranchId = account.branchId ?? 'central';
  const myBranch = branchById(myBranchId, data);
  const [filter, setFilter] = useState('All');

  const branchExceptions = (data.exceptions ?? []).filter((e) => e.branchId === myBranchId);
  const branchCallbacks = Object.values(data.callbacks ?? {}).filter((c) => (c.branchId ?? 'central') === myBranchId);

  const rows = [
    ...branchExceptions.map((exc) => {
      const resolved = exc.status === 'acknowledged' || exc.status === 'manager-updated';
      const stKey = exc.status === 'needs-review' ? 'needsReview' : exc.status === 'assigned' ? 'assigned' : exc.status === 'manager-updated' ? 'managerUpdated' : 'acknowledged';
      return {
        key: exc.id,
        category: exc.type === 'shortage' ? 'Cash' : exc.type === 'dispute' ? 'Disputes' : 'Conflicts',
        icon: exc.type === 'shortage' ? 'cash' : exc.type === 'dispute' ? 'alert' : 'repeat',
        warn: !resolved,
        title: lang === 'bn' ? exc.bnTitle : exc.title,
        detail: `${exc.id} · ${exc.evidence}${exc.headOfficeNote ? ` · HO: ${exc.headOfficeNote}` : ''}`,
        handler: `${exc.assignedToName} (${exc.assignedToId})`,
        status: statusLabel(lang, stKey),
        tone: exc.status === 'acknowledged' ? 'good' : exc.status === 'manager-updated' ? 'info' : 'warn',
        actionLabel: exc.type === 'shortage' ? tr(lang, 'গণনা / যাচাই', 'Review') : exc.type === 'dispute' ? tr(lang, 'বিরোধ ও রিভার্সাল', 'Review') : tr(lang, 'যাচাই', 'Review'),
        onClick: () => exc.type === 'shortage'
          ? open({ type: 'discrepancy', branchId: myBranchId })
          : exc.type === 'dispute' && exc.borrowerId
            ? open({ type: 'issueReview', id: exc.borrowerId })
            : open({ type: 'flagReview', id: exc.id }),
      };
    }),
    ...branchCallbacks.map((cb) => {
      const b = byId(cb.borrowerId, data);
      return {
        key: cb.id,
        category: 'Callbacks',
        icon: 'phone',
        warn: false,
        title: `${b?.name ?? cb.borrowerId} · ${tr(lang, 'গোপন কলব্যাক', 'Private Callback')}`,
        detail: `${b?.code} · Due ${formatDate(b?.due)} · Suggested ${formatDate(cb.date)}`,
        handler: OFFICER,
        status: tr(lang, 'অপেক্ষমাণ', 'Pending'),
        tone: 'info',
        actionLabel: tr(lang, 'দেখুন', 'View'),
        onClick: () => open({ type: 'callbackReview', id: cb.borrowerId }),
      };
    }),
  ];

  const shown = filter === 'All' ? rows : rows.filter((r) => r.category === filter);

  return <div className="borrower-wrap">
    <header className="page-head">
      <div>
        <h1>{tr(lang, 'শাখা পর্যালোচনা ও ব্যতিক্রম', 'Branch review and exceptions')}</h1>
        <p>{myBranch.name} ({myBranch.code}) · {tr(lang, 'হেড অফিস থেকে ন্যস্ত ঘাটতি ও বিরোধের সমাধান এখানে রেকর্ড করুন', 'Record recounts, approved reversals, and branch dispute updates here.')}</p>
      </div>
      <Status tone={openDiscrepancyCount(data, myBranchId) ? 'warn' : 'good'}>
        {openDiscrepancyCount(data, myBranchId)} {statusLabel(lang, 'needsReview')}
      </Status>
    </header>

    <section className="card">
      <div className="filter-chips" role="group" aria-label="Filter exceptions">
        {[
          ['All', tr(lang, 'সব', 'All')],
          ['Cash', tr(lang, 'নগদ ঘাটতি', 'Cash shortages')],
          ['Disputes', tr(lang, 'সদস্যের বিরোধ', 'Disputes')],
          ['Conflicts', tr(lang, 'পেমেন্ট সংঘাত', 'Conflicts')],
          ['Callbacks', tr(lang, 'কলব্যাক', 'Callbacks')],
        ].map(([key, label]) => (
          <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>
        ))}
      </div>

      {shown.length > 0 ? (
        <div className="review-list">
          {shown.map((row) => (
            <div className="review-row" key={row.key}>
              <span className={`feed-icon ${row.warn ? 'feed-icon--warn' : ''}`}><Icon name={row.icon} size={18} /></span>
              <div>
                <b>{row.title}</b>
                <small>{row.detail}</small>
                <small className="muted">{tr(lang, 'দায়িত্বপ্রাপ্ত:', 'Handler:')} {row.handler}</small>
              </div>
              <Status tone={row.tone}>{row.status}</Status>
              <Button variant={row.warn ? 'terra' : 'soft-blue'} onClick={row.onClick}>{row.actionLabel}</Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty">
          <Icon name="check" size={20} />
          <b>{tr(lang, 'এই বিভাগে কোনো খোলা ব্যতিক্রম নেই', 'No open cases')}</b>
        </div>
      )}
    </section>
  </div>;
}

export function ManagerApprovals({ data, account, lang, open, perform }) {
  const myBranchId = account.branchId ?? 'central';
  const myBranch = branchById(myBranchId, data);
  const [tab, setTab] = useState('approvals');
  const [auditFilter, setAuditFilter] = useState('all');
  const [blockedMsg, setBlockedMsg] = useState({});

  const actingId = data.actingReviewerId || account.id;
  const actingAccount = actingId === 'BM-102'
    ? { id: 'BM-102', name: CHECKER, role: 'manager', permRole: 'checker' }
    : { id: account.id === 'BM-102' ? 'BM-101' : account.id, name: account.id === 'BM-102' ? MANAGER : account.name, role: 'manager', permRole: 'manager' };
  const canApprove = hasPermission(data, actingAccount, 'approveChanges');

  const branchApprovals = (data.approvals ?? []).filter((a) => a.branchId === myBranchId);
  const rinaDisputedTx = myBranchId === 'central' ? data.transactions.find((t) => t.id === 'W-R4PL' && !t.reversedBy) : null;
  const rinaHasPending = branchApprovals.some((a) => a.type === 'reversal' && a.receiptId === 'W-R4PL' && a.status === 'pending');

  async function handleDecision(approval, decision) {
    if (!canApprove) {
      setBlockedMsg((prev) => ({ ...prev, [approval.id]: 'Restricted: Approval permission is disabled for this role.' }));
      return;
    }
    if (approval.status !== 'pending') {
      setBlockedMsg((prev) => ({ ...prev, [approval.id]: 'Repeat approval blocked. This request is already finalized.' }));
      return;
    }
    if (approval.proposedById === actingAccount.id) {
      setBlockedMsg((prev) => ({
        ...prev,
        [approval.id]: tr(
          lang,
          `স্ব-অনুমোদন ব্লক হয়েছে: প্রস্তাবকারী (${approval.proposedByName} · ${approval.proposedById}) নিজে অনুমোদন করতে পারবেন না। Rafiqul Islam (BM-102)-এ পরিবর্তন করুন।`,
          `Self-approval blocked: Proposer (${approval.proposedByName} · ${approval.proposedById}) cannot approve their own request. Switch Acting Reviewer to Rafiqul Islam (BM-102).`,
        ),
      }));
      return;
    }
    setBlockedMsg((prev) => ({ ...prev, [approval.id]: '' }));
    await perform(
      { type: 'decideApproval', approvalId: approval.id, decision, actorId: actingAccount.id },
      decision === 'approved' ? `Approved ${approval.id} by ${actingAccount.name}` : `Rejected ${approval.id}`,
    );
  }

  const auditRows = (data.audit ?? []).filter((e) => (e.branchId === myBranchId || e.branchId === 'all') && (auditFilter === 'all' || e.category === auditFilter));

  return <div className="borrower-wrap">
    <header className="page-head">
      <div>
        <h1>{tr(lang, 'দ্বৈত অনুমোদন ও অডিট', 'Independent approvals and audit')}</h1>
        <p>{myBranch.name} ({myBranch.code}) · {tr(lang, 'একজন প্রস্তাব করেন এবং অন্য অনুমোদিত কর্মী অনুমোদন করেন', 'One staff member requests a reversal or reschedule, and a different authorized member approves it.')}</p>
      </div>
      <div className="filter-chips mb-0">
        <button type="button" aria-pressed={tab === 'approvals'} onClick={() => setTab('approvals')}>{tr(lang, `অনুমোদন (${branchApprovals.filter((a) => a.status === 'pending').length})`, `Approvals (${branchApprovals.filter((a) => a.status === 'pending').length})`)}</button>
        <button type="button" aria-pressed={tab === 'audit'} onClick={() => setTab('audit')}>{tr(lang, `শাখার অডিট (${auditRows.length})`, `Branch audit (${auditRows.length})`)}</button>
      </div>
    </header>

    {tab === 'approvals' ? (
      <>
        <div className="cutoff-bar">
          <div>
            <b>{tr(lang, 'ডেমো পর্যালোচক নির্বাচন (Maker-Checker)', 'Demo acting reviewer (maker-checker)')}</b>
            <small>{tr(lang, `বর্তমানে সক্রিয়: ${actingAccount.name} (${actingAccount.id})`, `Acting as ${actingAccount.name} (${actingAccount.id}). Test self-approval block, then switch to 2nd approver.`)}</small>
          </div>
          <div className="preset-row m-0">
            <button type="button" aria-pressed={actingAccount.id !== 'BM-102'} onClick={() => perform({ type: 'setActingReviewer', id: account.id === 'BM-102' ? 'BM-101' : account.id }, 'Acting as Branch Manager')}>
              {account.id === 'BM-102' ? 'Farhana (BM-101)' : `${account.name.split(' ')[0]} (${account.id})`}
            </button>
            <button type="button" aria-pressed={actingAccount.id === 'BM-102'} onClick={() => perform({ type: 'setActingReviewer', id: 'BM-102' }, 'Acting as Rafiqul Islam (BM-102 · Checker)')}>
              Rafiqul (BM-102 · Checker)
            </button>
          </div>
        </div>

        {rinaDisputedTx && !rinaHasPending && (
          <section className="notice-banner notice-banner--terra">
            <div>
              <span className="demo-tag">{tr(lang, `রিনা দাসের ${fmtMoney(150, 'bn')} বিরোধ (W-R4PL)`, 'Rina Das ৳150 dispute (W-R4PL)')}</span>
              <p className="mt-1">{tr(lang, 'মূল রসিদ সংরক্ষিত রেখে সংযুক্ত সংশোধনী (Reversal) প্রস্তাব করুন', 'Propose a linked reversal keeping original W-R4PL preserved in history')}</p>
            </div>
            <Button variant="terra" icon="repeat" onClick={() => open({ type: 'proposeReversal', receipt: rinaDisputedTx })}>
              {tr(lang, 'রিভার্সাল প্রস্তাব', 'Propose reversal')}
            </Button>
          </section>
        )}

        <div className="stack">
          {branchApprovals.length > 0 ? branchApprovals.map((item) => {
            const borrower = byId(item.borrowerId, data);
            const tone = item.status === 'approved' ? 'good' : item.status === 'rejected' ? 'warn' : 'info';
            return (
              <section key={item.id} className="card">
                <CardHead
                  title={`${item.id} · ${item.type === 'reversal' ? tr(lang, 'লেনদেন সংশোধনী', 'Transaction reversal') : tr(lang, 'কিস্তি পুনঃতফসিল', 'Rescheduling request')} · ${borrower?.name}`}
                  subtitle={`${tr(lang, 'প্রস্তাবকারী:', 'Proposed by:')} ${item.proposedByName} (${item.proposedById}) · ${item.proposedAt}`}
                >
                  <Status tone={tone}>{statusLabel(lang, item.status === 'pending' ? 'pendingApproval' : item.status)}</Status>
                </CardHead>

                <div className="diff-grid">
                  <div className="diff-box"><span className="diff-box__tag">{tr(lang, 'মূল রেকর্ড', 'Original record')}</span><b>{item.original.label}</b><p>{item.original.summary}</p></div>
                  <div className="diff-box diff-box--proposed"><span className="diff-box__tag">{tr(lang, 'প্রস্তাবিত পরিবর্তন', 'Proposed change')}</span><b>{item.proposed.label}</b><p>{item.proposed.summary}</p></div>
                </div>
                <p className="muted mt-2"><b>{tr(lang, 'কারণ:', 'Reason:')}</b> {item.reason}</p>

                {blockedMsg[item.id] && (
                  <div className="detail-flag detail-flag--warn mt-2" role="alert">
                    <Icon name="lock" size={18} /><div><b>{tr(lang, 'অনুমোদন ব্লক হয়েছে', 'Blocked')}</b><p>{blockedMsg[item.id]}</p></div>
                  </div>
                )}

                {item.decisions?.length > 0 && (
                  <div className="version-history mt-2">
                    <b>{tr(lang, 'সিদ্ধান্তের ইতিহাস', 'Decision history')}</b>
                    {item.decisions.map((d, idx) => (
                      <div key={idx} className="version-row">
                        <span><b>{d.decision === 'approved' ? 'Approved' : 'Rejected'}</b> by {d.actorName} ({d.actorId}) · {d.note}</span>
                        <small className="muted">{d.at}{item.linkedRef ? ` · Linked ${item.linkedRef}` : ''}</small>
                      </div>
                    ))}
                  </div>
                )}

                <div className="help-actions mt-3">
                  {item.status === 'pending' ? (
                    <>
                      <Button variant="blue" icon="check" onClick={() => handleDecision(item, 'approved')}>{tr(lang, `অনুমোদন (${actingAccount.id})`, `Approve (${actingAccount.id})`)}</Button>
                      <Button variant="soft-terra" icon="close" onClick={() => handleDecision(item, 'rejected')}>{tr(lang, 'বাতিল', 'Reject')}</Button>
                    </>
                  ) : (
                    <Button variant="soft-blue" icon="shield" onClick={() => handleDecision(item, 'approved')}>{tr(lang, 'পুনরায় অনুমোদন পরীক্ষা', 'Test repeat approval block')}</Button>
                  )}
                </div>
              </section>
            );
          }) : <div className="card"><div className="empty"><Icon name="check" size={20} /><b>{tr(lang, 'কোনো অনুমোদন অপেক্ষমাণ নেই', 'No approvals in this branch')}</b></div></div>}
        </div>
      </>
    ) : (
      <section className="card">
        <CardHead title={tr(lang, 'শাখার অডিট ইতিহাস', 'Branch audit trail')} />
        <div className="filter-chips">
          {[['all', 'All'], ['payment', 'Payment'], ['handover', 'Handover'], ['closing', 'Closing'], ['exception', 'Exception'], ['approval', 'Approval'], ['schedule', 'Schedule']].map(([k, l]) => (
            <button key={k} type="button" aria-pressed={auditFilter === k} onClick={() => setAuditFilter(k)}>{l}</button>
          ))}
        </div>
        <div className="audit-list">
          {auditRows.map((ev) => (
            <div key={ev.id} className="audit-row">
              <div className="audit-row__meta"><Status tone="info">{ev.category}</Status><span className="inline-code">{ev.id}</span><small className="muted">{ev.at}</small></div>
              <p><b>{ev.actorName} ({ev.actorId})</b> · {ev.summary}</p>
              <small className="muted">{ev.prevVal} → <b>{ev.newVal}</b></small>
            </div>
          ))}
        </div>
      </section>
    )}
  </div>;
}

export function ManagerPar30({ data, account, lang, open, go }) {
  const myBranchId = account.branchId ?? 'central';
  const myBranch = branchById(myBranchId, data);
  const [cutoffDate, setCutoffDate] = useState(DEMO_DATE);
  const report = computePar30(data, myBranchId, cutoffDate);

  return <div className="borrower-wrap">
    <header className="page-head">
      <div>
        <h1>{tr(lang, 'শাখা PAR30 ঝুঁকি বিশ্লেষণ', 'Branch portfolio at risk (PAR30)')}</h1>
        <p>{myBranch.name} ({myBranch.code}) · {tr(lang, '৩০ দিনের বেশি বকেয়া ঋণের অবশিষ্ট আসল ÷ মোট অবশিষ্ট আসল', 'Outstanding principal of loans >30 days overdue ÷ total outstanding principal (each loan counted once).')}</p>
      </div>
      <Button variant="soft-blue" icon="download" onClick={() => go('manager/settings')}>{tr(lang, 'শাখা এক্সপোর্ট', 'Branch export')}</Button>
    </header>

    <section className="card filter-bar">
      <div className="field"><span>{tr(lang, 'শাখা', 'Assigned branch')}</span><input type="text" readOnly value={`${myBranch.name} (${myBranch.code})`} /></div>
      <label className="field">
        <span>{tr(lang, 'কাটঅফ তারিখ', 'Cutoff date')}</span>
        <select value={cutoffDate} onChange={(e) => setCutoffDate(e.target.value)}>
          <option value={DEMO_DATE}>30 Nov 2026</option>
          <option value="2026-11-15">15 Nov 2026</option>
          <option value="2026-12-20">20 Dec 2026 (+20 days stress)</option>
        </select>
      </label>
    </section>

    {report.totalPrincipal === 0 ? (
      <section className="card"><div className="empty"><Icon name="chart" size={20} /><b>{tr(lang, 'কোনো অবশিষ্ট আসল নেই', 'No outstanding principal (PAR30 N/A)')}</b></div></section>
    ) : (
      <>
        <section className="kpi-grid kpi-grid--4">
          <div className="kpi-card kpi-card--warn"><small>PAR30</small><strong>{report.ratio.toFixed(1)}%</strong><span>{report.par30Count} loan(s) &gt;30d</span></div>
          <div className="kpi-card kpi-card--warn"><small>{tr(lang, 'PAR30 আসল', 'PAR30 principal')}</small><strong>{fmtMoney(report.par30Principal, lang)}</strong><span>Counted once per loan</span></div>
          <div className="kpi-card"><small>{tr(lang, 'মোট আসল', 'Total principal')}</small><strong>{fmtMoney(report.totalPrincipal, lang)}</strong><span>{report.loans.length} active loans</span></div>
          <div className="kpi-card kpi-card--info"><small>{tr(lang, 'পুনঃতফসিলকৃত (আলাদা)', 'Rescheduled (separate)')}</small><strong>{fmtMoney(report.rescheduledPrincipal, lang)}</strong><span>Tracked separately</span></div>
        </section>

        <section className="card">
          <CardHead title={tr(lang, 'সংশ্লিষ্ট ঋণসমূহ', 'Contributing loans')} />
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{tr(lang, 'সদস্য', 'Borrower')}</th>
                  <th>{tr(lang, 'চক্র', 'Cycle')}</th>
                  <th>{tr(lang, 'বকেয়া দিন', 'Days overdue')}</th>
                  <th>{tr(lang, 'অবশিষ্ট আসল', 'Principal')}</th>
                  <th>PAR30</th>
                  <th>{tr(lang, 'সূচি', 'Schedule')}</th>
                </tr>
              </thead>
              <tbody>
                {report.loans.map((loan) => (
                  <tr key={loan.borrower.id} className={loan.inPar30 ? 'is-overdue-row' : ''}>
                    <td>
                      <button type="button" className="table-member-btn" onClick={() => open({ type: 'followUpCase', id: loan.borrower.id })}>
                        <Avatar initials={loan.borrower.initials} tone={loan.borrower.tone} />
                        <span><b>{loan.borrower.name}</b><small>{loan.borrower.code}</small></span>
                      </button>
                    </td>
                    <td>{loan.borrower.isFirstTime ? tr(lang, '১ম বার', '1st-time') : `Cycle ${loan.borrower.loanCycle}`}</td>
                    <td><b>{loan.daysOverdue}d</b></td>
                    <td><b>{fmtMoney(loan.principal, lang)}</b></td>
                    <td><Status tone={loan.inPar30 ? 'warn' : 'good'}>{loan.inPar30 ? '>30d included' : 'Current'}</Status></td>
                    <td>{loan.isRescheduled ? <Status tone="info">v{loan.scheduleVersion}</Status> : <span className="muted">v1</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </>
    )}
  </div>;
}

export function ManagerSettings({ data, account, lang, open, perform }) {
  const myBranchId = account.branchId ?? 'central';
  const myBranch = branchById(myBranchId, data);
  const org = data.ngoRules;
  const eff = effectiveRules(data, myBranchId);

  const [section, setSection] = useState('data');
  const [remDays, setRemDays] = useState(eff.reminderDaysBefore);
  const [overdueDays, setOverdueDays] = useState(eff.overdueThresholdDays);
  const [cbDays, setCbDays] = useState(eff.callbackEscalationDays);
  const [exportFrom, setExportFrom] = useState('2026-11-01');
  const [exportTo, setExportTo] = useState(DEMO_DATE);

  const canExport = hasPermission(data, account, 'exportData');
  const existingCodes = allBorrowers(data).map((b) => b.code);
  const importValidation = validateImportRows(SAMPLE_IMPORT_ROWS, existingCodes);
  const validImportCount = importValidation.filter((r) => r.valid).length;
  const ruleImpact = ruleAffectedCases(data, myBranchId, { reminderDaysBefore: Number(remDays), overdueThresholdDays: Number(overdueDays), callbackEscalationDays: Number(cbDays) });

  async function handleExport(format) {
    if (!canExport) return;
    const list = allBorrowers(data).filter((b) => b.branchId === myBranchId);
    const headers = ['Member Code', 'Name', 'Branch', 'Shomiti', 'Weekly Due (BDT)', 'Paid (BDT)', 'Remaining (BDT)', 'Principal (BDT)', 'Days Overdue', 'Loan Cycle'];
    const rows = list.map((b) => {
      const s = statement(data, b);
      return [b.code, b.name, myBranch.name, b.area, s.weekly, s.paid, s.remaining, b.principalRemaining, s.daysLate, b.isFirstTime ? 'First-time' : `Cycle ${b.loanCycle}`];
    });
    const filename = `ashshash_${myBranch.code}_${exportFrom}_to_${exportTo}.${format}`;
    if (format === 'xlsx') downloadXlsx(filename, `${myBranch.code}_Report`, headers, rows);
    else downloadCsv(filename, headers, rows);

    await perform(
      { type: 'logExport', actorId: account.id, branchId: myBranchId, format: format.toUpperCase(), filename, branchLabel: myBranch.name, dateRange: `${exportFrom} to ${exportTo}`, rowCount: rows.length },
      `Exported ${filename} (${rows.length} rows for ${myBranch.name}).`,
    );
  }

  return <div className="borrower-wrap">
    <header className="page-head">
      <div>
        <h1>{tr(lang, 'শাখার ডেটা, Excel ও নিয়ম', 'Branch data, rules, and permissions')}</h1>
        <p>{myBranch.name} ({myBranch.code})</p>
      </div>
    </header>

    <div className="filter-chips" role="tablist">
      {[
        ['data', tr(lang, 'Excel ইমপোর্ট ও এক্সপোর্ট', 'Import & export')],
        ['rules', tr(lang, 'ফলো-আপ নিয়ম', 'Follow-up rules')],
        ['permissions', tr(lang, 'কর্মী অনুমতি', 'Staff permissions')],
        ['borrowers', tr(lang, 'সদস্য ও BRAC Dabi', 'Borrowers & AI preview')],
      ].map(([k, l]) => (
        <button key={k} type="button" role="tab" aria-selected={section === k} aria-pressed={section === k} onClick={() => setSection(k)}>{l}</button>
      ))}
    </div>

    {section === 'data' && (
      <div className="stack">
        <section className="card">
          <CardHead title={tr(lang, 'Excel সদস্য ইমপোর্ট (পাইলট প্রিভিউ)', 'Excel borrower import (pilot preview)')} subtitle={SAMPLE_WORKBOOK_NAME} />
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>Row</th><th>Member ID</th><th>Name</th><th>Weekly</th><th>Principal</th><th>Validation</th></tr></thead>
              <tbody>
                {importValidation.map((r) => (
                  <tr key={r.row} className={r.valid ? '' : 'is-overdue-row'}>
                    <td>#{r.row}</td><td><b>{r.code || '—'}</b></td><td>{r.name}</td><td>{r.weekly ? fmtMoney(r.weekly, lang) : '—'}</td><td>{fmtMoney(r.principal, lang)}</td>
                    <td><Status tone={r.valid ? 'good' : 'warn'}>{r.valid ? 'Valid' : r.errors.join('; ')}</Status></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="help-actions mt-3">
            <Button variant="blue" icon="upload" onClick={() => perform({ type: 'importBorrowers', branchId: myBranchId, filename: SAMPLE_WORKBOOK_NAME, actorId: account.id }, validImportCount > 0 ? `Imported ${validImportCount} valid borrowers` : 'Repeat import blocked (0 duplicates added)')}>
              {validImportCount > 0 ? tr(lang, `${validImportCount} জন ইমপোর্ট`, `Import valid (${validImportCount} rows)`) : tr(lang, 'পুনরায় ইমপোর্ট পরীক্ষা', 'Test repeat import (0 duplicates)')}
            </Button>
          </div>
        </section>

        <section className="card">
          <CardHead title={tr(lang, `${myBranch.name} Excel / CSV এক্সপোর্ট`, `${myBranch.name} Excel & CSV export`)} subtitle={tr(lang, 'শুধুমাত্র আপনার নির্ধারিত শাখার ডেটা এক্সপোর্ট হয়', 'Scoped to your assigned branch and logged to audit history')} />
          <div className="inline-2col">
            <label className="field"><span>From</span><input type="date" value={exportFrom} onChange={(e) => setExportFrom(e.target.value)} /></label>
            <label className="field"><span>To</span><input type="date" value={exportTo} onChange={(e) => setExportTo(e.target.value)} /></label>
          </div>
          {!canExport ? (
            <div className="detail-flag detail-flag--warn mt-3"><Icon name="lock" size={18} /><div><b>Export restricted</b><p>Enable export permission in Staff permissions.</p></div></div>
          ) : (
            <div className="help-actions mt-3">
              <Button variant="blue" icon="download" onClick={() => handleExport('xlsx')}>Download .xlsx</Button>
              <Button variant="soft-blue" icon="download" onClick={() => handleExport('csv')}>Download .csv</Button>
            </div>
          )}
        </section>
      </div>
    )}

    {section === 'rules' && (
      <section className="card">
        <CardHead title={tr(lang, 'শাখার ফলো-আপ নিয়ম', 'Branch follow-up rules')} subtitle={`NGO defaults effective ${formatDate(org.effectiveDate)}`} />
        <div className="rules-grid">
          <label className="field">
            <span>{tr(lang, 'রিমাইন্ডার (দিন আগে)', 'Reminder (days before)')}{!org.allowOverrideReminder && ' · Locked by NGO'}</span>
            <input type="number" min="0" max="7" disabled={!org.allowOverrideReminder} value={remDays} onChange={(e) => setRemDays(e.target.value)} />
          </label>
          <label className="field">
            <span>{tr(lang, 'বকেয়া সীমা (দিন)', 'Overdue threshold (days)')}{!org.allowOverrideOverdue && ' · Locked by NGO'}</span>
            <input type="number" min="1" max="30" disabled={!org.allowOverrideOverdue} value={overdueDays} onChange={(e) => setOverdueDays(e.target.value)} />
          </label>
          <label className="field">
            <span>{tr(lang, 'এস্কেলেশন (দিন)', 'Callback escalation (days)')}{!org.allowOverrideEscalation && ' · Locked by NGO'}</span>
            <input type="number" min="1" max="14" disabled={!org.allowOverrideEscalation} value={cbDays} onChange={(e) => setCbDays(e.target.value)} />
          </label>
        </div>
        <div className="help-actions mt-3">
          <Button variant="blue" icon="check" onClick={() => perform({ type: 'updateBranchRules', branchId: myBranchId, reminderDaysBefore: remDays, overdueThresholdDays: overdueDays, callbackEscalationDays: cbDays, actorId: account.id }, 'Branch overrides saved')}>
            {tr(lang, 'ওভাররাইড সংরক্ষণ', 'Save branch overrides')}
          </Button>
        </div>
        <div className="handover-log mt-3">
          {ruleImpact.affected.map(({ borrower, triggers }) => (
            <div key={borrower.id} className="handover-log__row"><div><b>{borrower.name} ({borrower.code})</b><small>{triggers.join(' · ')}</small></div><Status tone="info">Affected</Status></div>
          ))}
          {ruleImpact.excluded.map(({ borrower, reason }) => (
            <div key={borrower.id} className="handover-log__row"><div><b>{borrower.name} ({borrower.code})</b><small>{reason}</small></div><Status tone="good">Excluded</Status></div>
          ))}
        </div>
      </section>
    )}

    {section === 'permissions' && (
      <section className="card">
        <CardHead title={tr(lang, 'কর্মী অনুমতি ম্যাট্রিক্স', 'Staff permissions')} />
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Role</th><th>Scope</th><th>Collect</th><th>Day close</th><th>Review</th><th>Approve</th><th>Export</th></tr></thead>
            <tbody>
              {[['officer', 'Field Officer (FO-201)'], ['manager', 'Branch Manager'], ['checker', 'Ops Checker (BM-102)']].map(([rk, label]) => {
                const p = data.permissions[rk];
                return (
                  <tr key={rk}>
                    <td><b>{label}</b></td><td><small className="muted">{p.branchAccess}</small></td>
                    {['collectCash', 'dayClose', 'reviewDiscrepancy', 'approveChanges', 'exportData'].map((pk) => (
                      <td key={pk}>
                        <button type="button" className={`perm-toggle ${p[pk] ? 'is-on' : ''}`} aria-pressed={p[pk]} onClick={() => perform({ type: 'togglePermission', roleKey: rk, permKey: pk, actorId: account.id }, `${label}: ${pk} toggled`)}>
                          {p[pk] ? tr(lang, 'চালু', 'Allowed') : tr(lang, 'বন্ধ', 'Restricted')}
                        </button>
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    )}

    {section === 'borrowers' && <ManagerBorrowers data={data} account={account} lang={lang} open={open} embedded />}
  </div>;
}

export function ManagerBorrowers({ data, account, lang, open, embedded = false }) {
  const myBranchId = account.branchId ?? 'central';
  const myBranch = branchById(myBranchId, data);
  const rows = allBorrowers(data)
    .filter((b) => b.branchId === myBranchId)
    .map((borrower) => ({ borrower, ...statement(data, borrower) }));

  const body = (
    <section className="card">
      <CardHead title={`${myBranch.name} (${myBranch.code}) · ${rows.length} borrowers`} />
      <div className="queue-list">
        {rows.map(({ borrower, paid, weekly, remaining, overdue, issue }) => {
          let label = overdue ? `${statusLabel(lang, 'overdue')} ${fmtMoney(remaining, lang)}` : `${tr(lang, 'বাকি', 'Due')} ${fmtMoney(remaining, lang)}`;
          let tone = 'warn';
          if (!remaining && !issue) { label = statusLabel(lang, 'paid'); tone = 'good'; }
          if (issue) { label = statusLabel(lang, 'needsReview'); tone = 'warn'; }
          return (
            <button key={borrower.id} className="queue-row" type="button" onClick={() => open({ type: 'followUpCase', id: borrower.id })}>
              <Avatar initials={borrower.initials} tone={borrower.tone} />
              <span className="queue-row__name">
                <b>{borrower.name} <small className="inline-code">{borrower.code}</small></b>
                <small>{borrower.area} · {borrower.isFirstTime ? tr(lang, '১ম বার ঋণগ্রহীতা (Cycle 1)', 'First-time borrower (Cycle 1)') : `Repeat borrower (Cycle ${borrower.loanCycle})`}</small>
              </span>
              <span className="queue-row__amount"><b>{fmtMoney(paid, lang)} / {fmtMoney(weekly, lang)}</b><small>{tr(lang, 'জমা', 'Paid')}</small></span>
              <Status tone={tone}>{label}</Status>
            </button>
          );
        })}
      </div>
    </section>
  );

  if (embedded) return body;
  return <div className="borrower-wrap">
    <header className="page-head">
      <div><h1>{tr(lang, 'শাখার সদস্য তালিকা', 'Branch borrowers')}</h1><p>{myBranch.name} ({myBranch.code})</p></div>
    </header>
    {body}
  </div>;
}
