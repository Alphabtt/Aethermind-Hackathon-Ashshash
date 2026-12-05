import React, { useState } from 'react';
import { Avatar, Button, CardHead, FeedRow, Icon, Status, Summary } from './ui.jsx';
import {
  allBorrowers,
  branchById,
  byId,
  DEMO_DATE,
  formatDate,
  handoverStatus,
  hasPermission,
  OFFICER,
  promiseStatus,
  shift,
  shomitis,
  statement,
} from './demo.js';
import { bnDigits, fmtMoney, statusLabel, tr } from './i18n.js';

function scopedOfficerBorrowers(data, account) {
  return allBorrowers(data).filter((b) => b.officerId === (account?.id ?? 'FO-201'));
}

function scopedShomitis(account) {
  return shomitis.filter((s) => s.officerId === (account?.id ?? 'FO-201'));
}

function groupCounts(rows) {
  let due = 0;
  let paid = 0;
  let partial = 0;
  let pending = 0;
  for (const r of rows) {
    if (r.remaining === 0 && !r.issue) paid += 1;
    else if (r.draft && (r.draft.status === 'pendingConfirm' || r.draft.status === 'queuedOffline')) pending += 1;
    else if (r.paid > 0 && r.remaining > 0) partial += 1;
    else if (r.remaining > 0) due += 1;
  }
  return { due, paid, partial, pending };
}

export function OfficerCollections({ data, account, lang, open, go, perform }) {
  const myShomitis = scopedShomitis(account);
  const [selectedShomiti, setSelectedShomiti] = useState(myShomitis[0]?.id ?? 'central-market-shomiti');
  const [cashInputs, setCashInputs] = useState({});
  const [rowError, setRowError] = useState({});

  const assigned = scopedOfficerBorrowers(data, account);
  const allRows = assigned.map((borrower) => ({ borrower, ...statement(data, borrower) }));
  const totals = groupCounts(allRows);
  const myBranchId = account.branchId ?? 'central';
  const myBranch = branchById(myBranchId, data);
  const amounts = shift(data, myBranchId, DEMO_DATE);
  const canCollect = hasPermission(data, account, 'collectCash');

  const activeGroup = myShomitis.find((s) => s.id === selectedShomiti) ?? myShomitis[0];
  const groupRows = allRows.filter((r) => r.borrower.shomitiId === activeGroup?.id);

  async function handlePrepareRow(item) {
    const { borrower, remaining, draft } = item;
    if (!canCollect) return;

    const raw = cashInputs[borrower.id];
    const hasTyped = raw !== undefined && String(raw).trim() !== '';
    if (!hasTyped && draft && (draft.status === 'pendingConfirm' || draft.status === 'queuedOffline')) {
      open({ type: 'cashConfirm', id: borrower.id });
      return;
    }

    const numeric = Number(raw);
    if (!hasTyped || !Number.isSafeInteger(numeric) || numeric <= 0 || numeric > remaining) {
      setRowError((prev) => ({
        ...prev,
        [borrower.id]: tr(lang, `১ থেকে ${bnDigits(remaining)} টাকার মধ্যে পরিমাণ লিখুন`, `Enter actual cash between ৳1 and ${fmtMoney(remaining, 'en')}`),
      }));
      return;
    }

    setRowError((prev) => ({ ...prev, [borrower.id]: '' }));
    const saved = await perform(
      { type: 'saveCashDraft', borrowerId: borrower.id, amount: numeric, actorId: account.id },
      data.offline
        ? tr(lang, `${borrower.name}-এর ${fmtMoney(numeric, lang)} অফলাইন আউটবক্সে সংরক্ষিত`, `Queued ${fmtMoney(numeric, lang)} offline draft for ${borrower.name}`)
        : tr(lang, `${borrower.name}-এর ${fmtMoney(numeric, lang)} নগদ ড্রাফট তৈরি। সদস্যের নিশ্চিতকরণ নিন।`, `Prepared ${fmtMoney(numeric, lang)} cash draft for ${borrower.name}. Confirm with borrower.`),
    );
    if (saved) open({ type: 'cashConfirm', id: borrower.id });
  }

  return <div className="stack">
    <header className="page-head">
      <div>
        <h1>{tr(lang, 'আজকের আদায় ও সমিতি শিট', 'Today’s collections and Shomiti sheet')}</h1>
        <p>{OFFICER} ({account.id}) · {myBranch.name} ({myBranch.code}) · {formatDate(DEMO_DATE)}</p>
      </div>
      <div className="help-actions">
        <Button variant="terra" icon="qr" onClick={() => open({ type: 'memberLookup' })}>{tr(lang, 'QR / সদস্য কোড', 'QR / member code')}</Button>
        <Button variant="soft-blue" icon="cash" onClick={() => go('officer/shift')}>{tr(lang, 'নগদ শিফট', 'My cash shift')}</Button>
      </div>
    </header>

    {!canCollect && (
      <div className="detail-flag detail-flag--warn">
        <Icon name="lock" size={18} />
        <div>
          <b>{tr(lang, 'ভূমিকা অনুমতি সীমাবদ্ধ', 'Restricted by staff permissions')}</b>
          <p>{tr(lang, 'ব্যবস্থাপক বর্তমানে মাঠকর্মীর নগদ সংগ্রহ বন্ধ রেখেছেন', 'Cash collection is currently restricted for Field Officer in Settings → Permissions')}</p>
        </div>
      </div>
    )}

    <section className="kpi-grid kpi-grid--4" aria-label="Daily collection summary">
      <div className="kpi-card">
        <small>{tr(lang, 'বাকি', 'Due')}</small>
        <strong>{lang === 'bn' ? bnDigits(totals.due) : totals.due}</strong>
      </div>
      <div className="kpi-card kpi-card--good">
        <small>{tr(lang, 'পরিশোধিত', 'Paid')}</small>
        <strong>{lang === 'bn' ? bnDigits(totals.paid) : totals.paid}</strong>
        <span>{tr(lang, 'আদায়ের প্রয়োজন নেই', 'no collection needed')}</span>
      </div>
      <div className="kpi-card kpi-card--info">
        <small>{tr(lang, 'আংশিক', 'Partial')}</small>
        <strong>{lang === 'bn' ? bnDigits(totals.partial) : totals.partial}</strong>
        <span>{tr(lang, 'ওয়ালেট/আংশিক জমা', 'partial balance')}</span>
      </div>
      <div className="kpi-card kpi-card--warn">
        <small>{tr(lang, 'অপেক্ষমাণ', 'Pending confirm')}</small>
        <strong>{lang === 'bn' ? bnDigits(totals.pending) : totals.pending}</strong>
        <span>{tr(lang, `জিম্মায় ${fmtMoney(amounts.pendingCustody, lang)}`, `${fmtMoney(amounts.pendingCustody, lang)} in custody`)}</span>
      </div>
    </section>

    <div className="demo-controls-row">
      <div className={`cutoff-bar ${data.cutoffPassed ? 'cutoff-bar--active' : ''}`}>
        <div>
          <b>{tr(lang, 'ডেমো ঘড়ি · শুক্রবারের সময়সীমা (BDT)', 'Demo clock · Friday cutoff (BDT)')}</b>
          <small>{data.cutoffPassed ? tr(lang, 'সময়সীমা পার। বকেয়া অবস্থা সক্রিয়।', 'After cutoff. Unpaid installments are overdue.') : tr(lang, 'সময়সীমার আগে', 'Before Friday cutoff')}</small>
        </div>
        <Button
          variant={data.cutoffPassed ? 'soft-blue' : 'soft-terra'}
          icon="clock"
          onClick={() => perform({ type: 'toggleCutoff', actorId: account.id }, data.cutoffPassed ? 'Reset before cutoff' : 'Advanced past Friday cutoff')}
        >
          {data.cutoffPassed ? tr(lang, 'আগে ফিরুন', 'Before cutoff') : tr(lang, 'সময়সীমা পার', 'Pass cutoff')}
        </Button>
      </div>

      <div className={`cutoff-bar ${data.offline ? 'cutoff-bar--active' : ''}`}>
        <div>
          <b>{tr(lang, 'ডেমো সংযোগ · অফলাইন আউটবক্স', 'Demo connectivity · Offline mode')}</b>
          <small>{data.offline ? tr(lang, 'অফলাইন চালু। নগদ ড্রাফট আউটবক্সে জমা হবে।', 'Offline active. Drafts queue in outbox.') : tr(lang, 'অনলাইন সংযুক্ত', 'Online connected')}</small>
        </div>
        <Button
          variant={data.offline ? 'terra' : 'soft-blue'}
          icon={data.offline ? 'wifiOff' : 'wifi'}
          onClick={() => perform({ type: 'setOffline', actorId: account.id }, data.offline ? 'Reconnected (Online)' : 'Switched to Offline mode (Demo)')}
        >
          {data.offline ? tr(lang, 'পুনরায় সংযোগ', 'Reconnect') : tr(lang, 'অফলাইন ডেমো', 'Go offline')}
        </Button>
      </div>
    </div>

    <section className="shomiti-grid" aria-label="Assigned Shomitis">
      {myShomitis.map((group) => {
        const rows = allRows.filter((r) => r.borrower.shomitiId === group.id);
        const c = groupCounts(rows);
        const active = group.id === activeGroup?.id;
        return (
          <button key={group.id} type="button" className={`shomiti-card ${active ? 'is-active' : ''}`} aria-pressed={active} onClick={() => setSelectedShomiti(group.id)}>
            <div className="shomiti-card__head">
              <div>
                <b>{lang === 'bn' ? group.bn : tr(lang, group.bn, group.name)}</b>
                <small>{group.meetingDay} · {lang === 'bn' ? bnDigits(rows.length) : rows.length} {tr(lang, 'সদস্য', 'members')}</small>
              </div>
              <Status tone={active ? 'info' : 'plain'}>{active ? tr(lang, 'খোলা', 'Open') : tr(lang, 'দেখুন', 'Select')}</Status>
            </div>
            <div className="shomiti-counts">
              <span><b>{lang === 'bn' ? bnDigits(c.due) : c.due}</b> {tr(lang, 'বাকি', 'Due')}</span>
              <span><b>{lang === 'bn' ? bnDigits(c.paid) : c.paid}</b> {tr(lang, 'পরিশোধিত', 'Paid')}</span>
              <span><b>{lang === 'bn' ? bnDigits(c.partial) : c.partial}</b> {tr(lang, 'আংশিক', 'Partial')}</span>
              <span><b>{lang === 'bn' ? bnDigits(c.pending) : c.pending}</b> {tr(lang, 'অপেক্ষমাণ', 'Pending')}</span>
            </div>
          </button>
        );
      })}
    </section>

    {activeGroup && (
      <section className="card" id="sheet">
        <CardHead
          title={`${tr(lang, activeGroup.bn, activeGroup.name)} · ${tr(lang, 'আদায় শিট', 'Collection sheet')}`}
          subtitle={tr(lang, 'প্রকৃত নগদ লিখে সদস্যের নিশ্চিতকরণ নিন', 'Enter cash collected and confirm the exact amount with the borrower')}
        >
          <Status tone="info">{tr(lang, `পোস্ট নগদ ${fmtMoney(amounts.cash, lang)}`, `Posted cash ${fmtMoney(amounts.cash, lang)}`)}</Status>
        </CardHead>

        <div className="table-scroll">
          <table className="data-table sheet-table">
            <thead>
              <tr>
                <th>{tr(lang, 'সদস্য', 'Member')}</th>
                <th>{tr(lang, 'সাপ্তাহিক কিস্তি', 'Due')}</th>
                <th>{tr(lang, 'ওয়ালেট জমা', 'Wallet')}</th>
                <th>{tr(lang, 'বাকি', 'Remaining')}</th>
                <th>{tr(lang, 'প্রাপ্ত নগদ (৳)', 'Actual cash (৳)')}</th>
                <th>{tr(lang, 'অবস্থা ও কাজ', 'Action')}</th>
              </tr>
            </thead>
            <tbody>
              {groupRows.map((item) => {
                const { borrower, weekly, walletPaid, remaining, overdue, issue, draft, receipts } = item;
                const paidCash = receipts.find((r) => r.method === 'Cash' && !r.reversedBy);
                const fullyPaid = remaining === 0 && !issue;
                const hasPendingDraft = draft && (draft.status === 'pendingConfirm' || draft.status === 'queuedOffline');
                const hasVerification = draft?.status === 'verification';

                return (
                  <tr key={borrower.id} className={overdue ? 'is-overdue-row' : ''}>
                    <td>
                      <button type="button" className="table-member-btn" onClick={() => open({ type: 'followUpCase', id: borrower.id })}>
                        <Avatar initials={borrower.initials} tone={borrower.tone} />
                        <span>
                          <b>{borrower.name}</b>
                          <small>{borrower.code}{overdue ? ` · ${statusLabel(lang, 'overdue')}` : ''}</small>
                        </span>
                      </button>
                    </td>
                    <td>{fmtMoney(weekly, lang)}</td>
                    <td>
                      {walletPaid > 0 ? (
                        <span>
                          <b>{fmtMoney(walletPaid, lang)}</b>
                          <small className="muted block-small">{receipts.find((r) => r.method === 'Mobile wallet' && !r.reversedBy)?.id}</small>
                        </span>
                      ) : <span className="muted">{fmtMoney(0, lang)}</span>}
                    </td>
                    <td><b>{fmtMoney(remaining, lang)}</b></td>
                    <td>
                      {fullyPaid ? (
                        <Status tone="good">{statusLabel(lang, 'noCollection')}</Status>
                      ) : issue || hasVerification ? (
                        <Status tone="warn">{statusLabel(lang, 'needsReview')}</Status>
                      ) : (
                        <div className="sheet-input-wrap">
                          <input
                            type="number"
                            inputMode="numeric"
                            min="1"
                            max={remaining}
                            step="1"
                            disabled={!canCollect}
                            aria-label={`Actual cash for ${borrower.name} (${borrower.code})`}
                            placeholder={hasPendingDraft ? `${draft.amount} (draft)` : '৳'}
                            value={cashInputs[borrower.id] ?? ''}
                            onChange={(e) => {
                              setCashInputs((prev) => ({ ...prev, [borrower.id]: e.target.value }));
                              setRowError((prev) => ({ ...prev, [borrower.id]: '' }));
                            }}
                          />
                          {rowError[borrower.id] && <small className="form-error">{rowError[borrower.id]}</small>}
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="sheet-action-cell">
                        {paidCash ? (
                          <>
                            <Status tone="good">{tr(lang, 'পোস্ট', 'Posted')} · {paidCash.id}</Status>
                            <button type="button" className="link-button" onClick={() => open({ type: 'receipt', receipt: paidCash })}>{tr(lang, 'রসিদ', 'Receipt')}</button>
                          </>
                        ) : fullyPaid ? (
                          <Status tone="good">{statusLabel(lang, 'noCollection')}</Status>
                        ) : issue || hasVerification ? (
                          <Button variant="soft-terra" onClick={() => open({ type: 'followUpCase', id: borrower.id })}>{tr(lang, 'যাচাই', 'Inspect')}</Button>
                        ) : hasPendingDraft ? (
                          <>
                            <Status tone="warn">
                              {draft.status === 'queuedOffline' ? statusLabel(lang, 'queuedOffline') : `${statusLabel(lang, 'pendingConfirm')} (${fmtMoney(draft.amount, lang)})`}
                            </Status>
                            <Button variant="terra" disabled={!canCollect} onClick={() => handlePrepareRow(item)}>
                              {cashInputs[borrower.id] && Number(cashInputs[borrower.id]) !== draft.amount ? tr(lang, 'বদলান', 'Update') : tr(lang, 'নিশ্চিত করুন', 'Confirm')}
                            </Button>
                          </>
                        ) : (
                          <Button variant="terra" disabled={!canCollect} onClick={() => handlePrepareRow(item)}>
                            {data.offline ? tr(lang, 'আউটবক্সে রাখুন', 'Queue offline') : tr(lang, 'নিশ্চিতকরণ', 'Confirm cash')}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    )}
  </div>;
}

export function OfficerOutbox({ data, account, lang, open, perform }) {
  const myBranchId = account.branchId ?? 'central';
  const amounts = shift(data, myBranchId, DEMO_DATE);
  const assignedIds = new Set(scopedOfficerBorrowers(data, account).map((b) => b.id));
  const outbox = (data.outbox ?? []).filter((o) => assignedIds.has(o.borrowerId));
  const pendingDrafts = Object.values(data.cashDrafts ?? {}).filter((d) => d.status === 'pendingConfirm' && assignedIds.has(d.borrowerId));
  const [dupNote, setDupNote] = useState({});

  async function handleSync(entry) {
    if (entry.status === 'synced') {
      setDupNote((prev) => ({
        ...prev,
        [entry.outboxRef]: tr(lang, `পুনরায় সিঙ্ক পরীক্ষা: একটিই মূল রসিদ (${entry.receiptId}) ফেরত এসেছে।`, `Matching retry returned original receipt (${entry.receiptId}). No duplicate posted.`),
      }));
      return;
    }
    if (!entry.borrowerConfirmed) {
      open({ type: 'cashConfirm', id: entry.borrowerId });
      return;
    }
    await perform(
      { type: 'syncOutboxItem', outboxRef: entry.outboxRef, actorId: account.id },
      tr(lang, `আউটবক্স ${entry.outboxRef} সিঙ্ক সম্পন্ন`, `Synced offline draft ${entry.outboxRef}`),
    );
  }

  return <div className="borrower-wrap">
    <header className="page-head">
      <div>
        <h1>{tr(lang, 'অফলাইন আউটবক্স ও জিম্মা', 'Offline outbox and pending custody')}</h1>
        <p>{tr(lang, 'অফলাইন নগদ স্থায়ী রেফারেন্সে সংরক্ষিত থাকে। পুনরায় সংযুক্ত হলে ব্যালেন্স ও নিশ্চিতকরণ যাচাই হয়।', 'Offline drafts store under a stable reference. Sync rechecks balance and confirmation and returns the original receipt on retry.')}</p>
      </div>
      <Status tone={data.offline ? 'warn' : 'good'}>
        {data.offline ? tr(lang, 'অফলাইন মোড (ডেমো)', 'Offline mode (demo)') : tr(lang, 'অনলাইন সংযুক্ত', 'Online connected')}
      </Status>
    </header>

    <section className="balance-split">
      <div className="balance-pane balance-pane--blue">
        <span className="balance-pane__label">{tr(lang, 'পোস্ট করা নগদ', 'Posted cash collections')}</span>
        <strong className="balance-pane__amount">{fmtMoney(amounts.cash, lang)}</strong>
        <span className="balance-pane__meta">{tr(lang, 'সদস্যের নিশ্চিতকরণের পর লেজারে পোস্ট হয়েছে', 'Borrower-confirmed and posted to shared ledger')}</span>
      </div>
      <div className="balance-pane balance-pane--terra">
        <span className="balance-pane__label">{tr(lang, 'জিম্মায় অপেক্ষমাণ নগদ', 'Pending cash in custody')}</span>
        <strong className="balance-pane__amount">{fmtMoney(amounts.pendingCustody, lang)}</strong>
        <span className="balance-pane__meta">{tr(lang, 'নিশ্চিতকরণ বা অফলাইন সিঙ্কের অপেক্ষায়', 'Held separately, not yet posted')}</span>
      </div>
    </section>

    <div className={`cutoff-bar ${data.offline ? 'cutoff-bar--active' : ''}`}>
      <div>
        <b>{tr(lang, 'ডেমো সংযোগ নিয়ন্ত্রণ', 'Demo connectivity control')}</b>
        <small>{tr(lang, 'অফলাইন চালু করে ড্রাফট জমা দিন অথবা ওয়ালেট-সংঘাত পরীক্ষা করুন', 'Switch offline to queue drafts, or queue a wallet-settled conflict to test branch review')}</small>
      </div>
      <div className="help-actions">
        <Button variant={data.offline ? 'blue' : 'soft-terra'} icon={data.offline ? 'wifi' : 'wifiOff'} onClick={() => perform({ type: 'setOffline', actorId: account.id }, data.offline ? 'Reconnected (Online)' : 'Offline mode enabled (Demo)')}>
          {data.offline ? tr(lang, 'পুনরায় সংযোগ', 'Reconnect') : tr(lang, 'অফলাইন চালু', 'Go offline')}
        </Button>
        <Button variant="soft-blue" icon="alert" onClick={() => perform({ type: 'queueConflictDemo' }, 'Queued Salma offline wallet-conflict demo (OFF-S4LM)')}>
          {tr(lang, 'ওয়ালেট-সংঘাত ডেমো', 'Wallet-conflict demo')}
        </Button>
      </div>
    </div>

    <section className="card">
      <CardHead title={tr(lang, 'অফলাইন আউটবক্স তালিকা', 'Offline outbox queue')} subtitle={tr(lang, 'ওয়ালেট আগে পরিশোধ করলে ড্রাফট শাখা যাচাইয়ে যায়', 'Wallet-settled conflicts route to branch review')} />
      {outbox.length > 0 ? (
        <div className="stack stack--tight">
          {outbox.map((entry) => {
            const borrower = byId(entry.borrowerId, data);
            const tone = entry.status === 'synced' ? 'good' : entry.status === 'verification' ? 'warn' : 'info';
            return (
              <div key={entry.outboxRef} className="outbox-row">
                <div>
                  <div className="outbox-row__top">
                    <b>{borrower?.name} ({borrower?.code}) · {fmtMoney(entry.amount, lang)}</b>
                    <Status tone={tone}>
                      {entry.status === 'synced' ? `${tr(lang, 'সিঙ্ক সম্পন্ন', 'Synced')} · ${entry.receiptId}` : entry.status === 'verification' ? tr(lang, 'শাখা যাচাইয়ে পাঠানো', 'Sent to branch review') : statusLabel(lang, 'queuedOffline')}
                    </Status>
                  </div>
                  <small className="muted">Ref: {entry.outboxRef} (Draft {entry.draftRef}) · {entry.note}</small>
                  {dupNote[entry.outboxRef] && <p className="inline-good">{dupNote[entry.outboxRef]}</p>}
                </div>
                <div className="help-actions">
                  {entry.status === 'queuedOffline' && (
                    <Button variant="blue" disabled={data.offline} onClick={() => handleSync(entry)}>
                      {data.offline ? tr(lang, 'আগে সংযুক্ত হন', 'Reconnect to sync') : entry.borrowerConfirmed ? tr(lang, 'সিঙ্ক করুন', 'Sync now') : tr(lang, 'নিশ্চিত ও সিঙ্ক', 'Confirm & sync')}
                    </Button>
                  )}
                  {entry.status === 'synced' && (
                    <Button variant="soft-blue" icon="shield" onClick={() => handleSync(entry)}>
                      {tr(lang, 'পুনরায় সিঙ্ক পরীক্ষা', 'Test duplicate sync')}
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty">
          <Icon name="wifi" size={20} />
          <b>{tr(lang, 'আউটবক্স খালি', 'Outbox empty')}</b>
          <p>{tr(lang, 'অফলাইন মোড চালু করে শিট থেকে ড্রাফট রাখুন বা ওয়ালেট-সংঘাত ডেমো যোগ করুন।', 'Enable offline mode and queue cash from the Shomiti sheet, or trigger the wallet-conflict demo.')}</p>
        </div>
      )}
    </section>

    <section className="card">
      <CardHead title={tr(lang, 'সদস্যের নিশ্চিতকরণের অপেক্ষায় জিম্মা', 'Pending borrower confirmation')} />
      {pendingDrafts.length > 0 ? (
        <div className="handover-log">
          {pendingDrafts.map((d) => {
            const borrower = byId(d.borrowerId, data);
            return (
              <div key={d.draftRef} className="handover-log__row">
                <div><b>{borrower?.name} ({borrower?.code}) · {d.draftRef}</b><small>Inst #{d.installmentNo} · Demo code: {d.code}</small></div>
                <div className="help-actions">
                  <strong>{fmtMoney(d.amount, lang)}</strong>
                  <Button variant="soft-terra" onClick={() => open({ type: 'cashConfirm', id: d.borrowerId })}>{tr(lang, 'নিশ্চিত করুন', 'Confirm')}</Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : <p className="muted">{tr(lang, 'কোনো অপেক্ষমাণ নিশ্চিতকরণ নেই', 'No pending confirmations')}</p>}
    </section>
  </div>;
}

export function OfficerFollowUp({ data, account, lang, open }) {
  const [filter, setFilter] = useState('All');
  const assigned = scopedOfficerBorrowers(data, account);

  const items = assigned.map((borrower) => {
    const stmt = statement(data, borrower);
    const promises = data.promises?.[borrower.id] ?? [];
    const latestPromise = promises[0] ?? null;
    const pStatus = latestPromise ? promiseStatus(latestPromise, stmt) : null;

    const reasons = [];
    if (stmt.issue) reasons.push(tr(lang, `${fmtMoney(stmt.issue.amount, lang)} বিরোধ। যাচাইয়ের আগে আদায় বন্ধ।`, `${fmtMoney(stmt.issue.amount, lang)} disputed, sent to verification before further collection`));
    else if (stmt.draft?.status === 'verification') reasons.push(tr(lang, 'অফলাইন সংঘাত। শাখা যাচাই প্রয়োজন।', 'Offline conflict, routed to branch verification'));
    else {
      if (stmt.daysLate > 0) reasons.push(tr(lang, `${bnDigits(stmt.daysLate)} দিন বকেয়া`, `${stmt.daysLate} day${stmt.daysLate === 1 ? '' : 's'} overdue`));
      if (stmt.paid > 0 && stmt.remaining > 0) reasons.push(tr(lang, `আংশিক জমা (${fmtMoney(stmt.paid, lang)}), বাকি ${fmtMoney(stmt.remaining, lang)}`, `Partial payment (${fmtMoney(stmt.paid, lang)}), ${fmtMoney(stmt.remaining, lang)} remaining`));
      else if (stmt.remaining > 0) reasons.push(tr(lang, `${fmtMoney(stmt.remaining, lang)} বাকি`, `${fmtMoney(stmt.remaining, lang)} balance due`));
      if (pStatus === 'missed') reasons.push(tr(lang, `প্রতিশ্রুতি ভঙ্গ (${formatDate(latestPromise.promisedDate)})`, `Missed promise (${formatDate(latestPromise.promisedDate)})`));
      if (stmt.callback) reasons.push(tr(lang, `গোপন কলব্যাক (${formatDate(stmt.callback.date)})`, `Private callback (${formatDate(stmt.callback.date)})`));
    }

    const inVerification = Boolean(stmt.issue || stmt.draft?.status === 'verification');
    const activeFollowUp = stmt.remaining > 0 && !inVerification;
    const priorityScore = (stmt.daysLate * 10) + (pStatus === 'missed' ? 40 : 0) + (stmt.callback ? 25 : 0) + (stmt.overdue ? 20 : 0);

    return { borrower, stmt, latestPromise, pStatus, reasons, inVerification, activeFollowUp, priorityScore };
  }).filter((item) => item.activeFollowUp || item.inVerification)
    .sort((a, b) => b.priorityScore - a.priorityScore);

  const shown = items.filter((item) => {
    if (filter === 'Overdue') return item.stmt.overdue && !item.inVerification;
    if (filter === 'Promises') return Boolean(item.latestPromise);
    if (filter === 'Callbacks') return Boolean(item.stmt.callback);
    if (filter === 'Verification') return item.inVerification;
    return true;
  });

  return <div className="borrower-wrap">
    <header className="page-head">
      <div>
        <h1>{tr(lang, 'ফলো-আপ ও ভিজিট অগ্রাধিকার', 'Follow-up and visit priorities')}</h1>
        <p>{tr(lang, 'যাচাইকৃত বকেয়া, আংশিক জমা, ভঙ্গ প্রতিশ্রুতি ও সদস্যের পছন্দের যোগাযোগের সময় অনুযায়ী তালিকা', 'Prioritized by verified overdue balances, partial payments, and missed promises using preferred contact times')}</p>
      </div>
      <Status tone="info">{items.filter((i) => i.activeFollowUp).length} {tr(lang, 'সক্রিয় ফলো-আপ', 'active')}</Status>
    </header>

    <section className="card">
      <div className="filter-chips" role="group" aria-label="Filter follow-up queue">
        {[
          ['All', tr(lang, 'সব', 'All')],
          ['Overdue', tr(lang, 'বকেয়া', 'Overdue')],
          ['Promises', tr(lang, 'প্রতিশ্রুতি', 'Promises')],
          ['Callbacks', tr(lang, 'গোপন কলব্যাক', 'Private callbacks')],
          ['Verification', tr(lang, 'যাচাইয়ে পাঠানো', 'Verification hold')],
        ].map(([key, label]) => (
          <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>
        ))}
      </div>

      {shown.length > 0 ? (
        <div className="queue-list">
          {shown.map(({ borrower, stmt, pStatus, reasons, inVerification }) => (
            <button key={borrower.id} type="button" className="queue-row queue-row--detail" onClick={() => open({ type: 'followUpCase', id: borrower.id })}>
              <Avatar initials={borrower.initials} tone={borrower.tone} />
              <span className="queue-row__name">
                <b>{borrower.name} <small className="inline-code">{borrower.code}</small></b>
                <small>{reasons.join(' · ')}</small>
                <small className="visit-pill">
                  <Icon name="clock" size={14} /><span>{`${tr(lang, 'পছন্দের সময়:', 'Preferred contact:')} ${lang === 'bn' ? borrower.preferredWindowBn : borrower.preferredWindow}`}</span>
                </small>
              </span>
              <span className="queue-row__amount">
                <b>{fmtMoney(stmt.remaining, lang)}</b>
                <small>{tr(lang, `মূল তারিখ ${formatDate(stmt.originalDue)}`, `Due ${formatDate(stmt.originalDue)}`)}</small>
              </span>
              <Status tone={inVerification ? 'warn' : stmt.overdue ? 'warn' : 'info'}>
                {inVerification ? statusLabel(lang, 'needsReview') : pStatus ? `${tr(lang, 'প্রতিশ্রুতি', 'PTP')}: ${statusLabel(lang, pStatus)}` : stmt.callback ? tr(lang, 'কলব্যাক', 'Callback') : statusLabel(lang, 'overdue')}
              </Status>
            </button>
          ))}
        </div>
      ) : (
        <div className="empty">
          <Icon name="check" size={20} />
          <b>{tr(lang, 'এই ফিল্টারে কোনো ফলো-আপ নেই', 'No cases in this filter')}</b>
          <p>{tr(lang, 'পরিশোধিত কিস্তি স্বয়ংক্রিয়ভাবে তালিকা থেকে সরে যায়।', 'Paid installments drop out of active collection.')}</p>
        </div>
      )}
    </section>
  </div>;
}

export function OfficerShift({ data, account, lang, open, go }) {
  const myBranchId = account.branchId ?? 'central';
  const myBranch = branchById(myBranchId, data);
  const amounts = shift(data, myBranchId, DEMO_DATE);
  const discrepancy = amounts.handed !== null && amounts.variance !== 0;
  const cashReceipts = data.transactions.filter((t) => t.method === 'Cash' && !t.reversedBy && t.branchId === myBranchId && t.date === DEMO_DATE);

  return <div className="borrower-wrap">
    <header className="page-head">
      <div>
        <h1>{tr(lang, 'আমার নগদ শিফট', 'My cash shift')}</h1>
        <p>{OFFICER} · {myBranch.name} ({myBranch.code}) · {formatDate(DEMO_DATE)}</p>
      </div>
      <Button variant="soft-blue" icon="nodes" onClick={() => go('officer')}>{tr(lang, 'সমিতি শিট', 'Collection sheet')}</Button>
    </header>

    <section className="card">
      <CardHead title={tr(lang, 'শিফট নগদ সারসংক্ষেপ', 'Shift cash summary')}>
        <Status tone={amounts.closing ? 'good' : amounts.handed === null ? 'info' : discrepancy ? 'warn' : 'good'}>
          {amounts.closing ? statusLabel(lang, 'closed') : handoverStatus(amounts)}
        </Status>
      </CardHead>
      <Summary entries={[
        [tr(lang, 'পোস্ট করা নগদ (হস্তান্তরযোগ্য)', 'Posted cash (expected handover)'), fmtMoney(amounts.cash, lang)],
        [tr(lang, 'নিশ্চিতকরণের অপেক্ষায় জিম্মা', 'Pending custody'), fmtMoney(amounts.pendingCustody, lang)],
        [tr(lang, 'শাখায় গণনাকৃত মোট জমা', 'Branch physical count'), amounts.handed === null ? tr(lang, 'অপেক্ষমাণ', 'Pending count') : fmtMoney(amounts.handed, lang)],
        [tr(lang, 'পার্থক্য (কম/বেশি)', 'Open difference'), amounts.variance === null ? '—' : amounts.variance === 0 ? tr(lang, `মিলেছে (${fmtMoney(0, 'bn')})`, 'Matched (৳0)') : handoverStatus(amounts)],
      ]} />
      {discrepancy && (
        <div className="detail-flag detail-flag--warn mt-3">
          <Icon name="alert" size={18} />
          <div>
            <b>{handoverStatus(amounts)} · {tr(lang, 'শাখায় কর্মী পর্যালোচনা খোলা আছে', 'Staff review open at branch')}</b>
            <p>{tr(lang, `শাখা ব্যবস্থাপক ${fmtMoney(amounts.handed, lang)} গণনা করেছেন (প্রত্যাশিত ${fmtMoney(amounts.cash, lang)})। সদস্যের বৈধ রসিদ পরিশোধিত আছে।`, `Branch counted ${fmtMoney(amounts.handed, lang)} against ${fmtMoney(amounts.cash, lang)} expected cash. Borrower receipts remain valid and paid.`)}</p>
          </div>
        </div>
      )}
    </section>

    {amounts.entries.length > 0 && (
      <section className="card">
        <CardHead title={tr(lang, 'শাখায় গণনার ধাপসমূহ', 'Branch cash counts')} />
        <div className="handover-log">
          {amounts.entries.map((entry) => (
            <div key={entry.id} className="handover-log__row">
              <div><b>{entry.seq} ({entry.id}) · {entry.label}</b><small>{formatDate(entry.date)}</small></div>
              <strong>+{fmtMoney(entry.amount, lang)}</strong>
            </div>
          ))}
        </div>
      </section>
    )}

    <section className="card">
      <CardHead title={tr(lang, 'আজকের নগদ রসিদসমূহ', 'Posted cash receipts')} />
      {cashReceipts.length > 0 ? (
        <div className="feed">
          {cashReceipts.map((receipt) => {
            const member = byId(receipt.borrowerId, data);
            return (
              <FeedRow
                key={receipt.id}
                title={`${member?.name ?? receipt.borrowerId} · ${tr(lang, 'নগদ রসিদ', 'Cash receipt')}`}
                detail={`${formatDate(receipt.date)} · ${receipt.id}`}
                lead={<span className="feed-icon feed-icon--good"><Icon name="cash" size={18} /></span>}
                end={<strong>{fmtMoney(receipt.amount, lang)}</strong>}
                onClick={() => open({ type: 'receipt', receipt })}
              />
            );
          })}
        </div>
      ) : (
        <div className="empty">
          <Icon name="receipt" size={20} />
          <b>{tr(lang, 'এখনো কোনো নগদ রসিদ পোস্ট হয়নি', 'No posted cash receipts today')}</b>
          <p>{tr(lang, 'সমিতি শিট থেকে নগদ লিখে সদস্যের নিশ্চিতকরণ সম্পন্ন করুন।', 'Enter actual cash on the Shomiti sheet and complete borrower confirmation.')}</p>
        </div>
      )}
    </section>
  </div>;
}
