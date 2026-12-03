import React from 'react';
import { Button, CardHead, FeedRow, Icon, NotificationCopy, Status } from './ui.jsx';
import { activeSchedule, borrowerHistory, formatDate, PRIMARY_ID, promiseStatus, statement } from './demo.js';
import { bnDigits, fmtMoney, statusLabel, tr } from './i18n.js';

function PassbookList({ data, borrower, current, lang, open, go }) {
  return <section className="card" id="passbook">
    <CardHead title={tr(lang, 'আমার রসিদ', 'Confirmed receipts')}>
      {go && <button type="button" className="link-button" onClick={() => go('borrower/passbook')}>{tr(lang, 'পূর্ণ পাসবই', 'Full passbook')}</button>}
    </CardHead>
    <div className="feed">
      {current.receipts.map((receipt) => {
        const isReversal = receipt.method === 'Reversal';
        const isReversed = Boolean(receipt.reversedBy);
        const title = isReversal
          ? tr(lang, 'সংশোধনী এন্ট্রি (রিভার্সাল)', 'Linked reversal entry')
          : receipt.method === 'Cash'
            ? tr(lang, 'নগদ পেমেন্ট', 'Cash payment')
            : tr(lang, 'মোবাইল ওয়ালেট', 'Mobile wallet');
        const detail = `${formatDate(receipt.date)} · ${receipt.id}${isReversed ? ` · ${statusLabel(lang, 'reversed')}` : ''}${receipt.reversalOf ? ` · Reversal of ${receipt.reversalOf}` : ''}`;
        return (
          <FeedRow
            key={receipt.id}
            title={title}
            detail={detail}
            lead={
              <span className={`feed-icon ${isReversal || isReversed ? 'feed-icon--warn' : receipt.method === 'Cash' ? 'feed-icon--good' : ''}`}>
                <Icon name={isReversal ? 'repeat' : receipt.method === 'Cash' ? 'cash' : 'wallet'} size={18} />
              </span>
            }
            end={
              <div className="row-end-stack">
                <strong>{receipt.amount < 0 ? `-${fmtMoney(Math.abs(receipt.amount), lang)}` : fmtMoney(receipt.amount, lang)}</strong>
                {isReversed && <Status tone="warn">{tr(lang, 'সংশোধিত', 'Reversed')}</Status>}
              </div>
            }
            label={`Open receipt ${receipt.id}`}
            onClick={() => open({ type: 'receipt', receipt })}
          />
        );
      })}
      {!current.receipts.length && (
        <div className="empty">
          <Icon name="receipt" size={20} />
          <b>{tr(lang, 'এখনো কোনো রসিদ নেই', 'No receipts yet')}</b>
          <p>{tr(lang, `এই কিস্তিতে ${fmtMoney(current.remaining, lang)} বাকি আছে।`, `${fmtMoney(current.remaining, lang)} remaining for this installment.`)}</p>
        </div>
      )}
    </div>
  </section>;
}

export function Borrower({ data, borrower, lang, open, go, perform }) {
  const current = statement(data, borrower);
  const sched = activeSchedule(data, borrower);
  const settled = current.remaining === 0;
  const latestCash = current.receipts.find((r) => r.method === 'Cash' && !r.reversedBy);
  const pendingDraft = current.draft && (current.draft.status === 'pendingConfirm' || current.draft.status === 'queuedOffline') ? current.draft : null;
  const rescheduleRequests = (data.approvals ?? []).filter((a) => a.type === 'reschedule' && a.borrowerId === borrower.id);

  const badgeTone = current.issue ? 'warn' : settled ? 'good' : current.overdue ? 'warn' : 'info';
  const badgeText = current.issue
    ? statusLabel(lang, current.issue.status === 'under-review' ? 'underReview' : 'needsReview')
    : settled
      ? statusLabel(lang, 'paid')
      : current.overdue
        ? tr(lang, 'বকেয়া (সময়সীমা পার)', 'Overdue (after cutoff)')
        : statusLabel(lang, 'due');

  const nextActionText = settled
    ? tr(lang, 'কোনো কিস্তি বাকি নেই। পাসবই থেকে রসিদ দেখুন।', 'No installment due. View any receipt in your passbook.')
    : pendingDraft
      ? tr(lang, `মাঠকর্মী ${fmtMoney(pendingDraft.amount, lang)} নগদ লিখেছেন। সঠিক টাকা দেখে নিশ্চিত করুন।`, `Field officer prepared ${fmtMoney(pendingDraft.amount, lang)} cash. Confirm the exact amount.`)
      : current.overdue
        ? tr(lang, `বকেয়া ${fmtMoney(current.remaining, lang)} অনলাইনে পরিশোধ করুন বা নগদ নিশ্চিত করুন।`, `Pay remaining ${fmtMoney(current.remaining, lang)} digitally or confirm cash with your field officer.`)
        : tr(lang, 'অনলাইনে আংশিক বা সম্পূর্ণ পরিশোধ করুন, অথবা নগদ নিশ্চিত করুন।', 'Pay digitally (partial or full) or confirm cash in person.');

  return <div className="borrower-wrap">
    <header className="page-head">
      <div>
        <h1>{lang === 'bn' ? borrower.bnName : borrower.name}</h1>
        <p>{borrower.code} · {borrower.area} · {tr(lang, `কিস্তি #${bnDigits(borrower.installmentNo ?? 8)}`, `Installment #${borrower.installmentNo ?? 8}`)}</p>
      </div>
      <Status tone={badgeTone}>{badgeText}</Status>
    </header>

    <section className={`balance-split ${settled ? 'balance-split--settled' : ''}`} aria-label="Installment balance">
      {!settled && (
        <div className="balance-pane balance-pane--terra">
          <span className="balance-pane__label">{current.overdue ? tr(lang, 'বকেয়া বাকি', 'Overdue balance') : tr(lang, 'বাকি আছে', 'Current balance due')}</span>
          <strong className="balance-pane__amount">{fmtMoney(current.remaining, lang)}</strong>
          <span className="balance-pane__meta">
            {tr(lang, `মূল শেষ তারিখ: ${formatDate(current.originalDue)}`, `Original due date: ${formatDate(current.originalDue)}`)}
            {current.isRescheduled ? ` · Schedule v${current.scheduleVersion} (${formatDate(current.due)})` : ''}
          </span>
        </div>
      )}
      <div className="balance-pane balance-pane--blue">
        <span className="balance-pane__label">{settled ? tr(lang, 'সম্পূর্ণ পরিশোধিত', 'Paid in full') : tr(lang, 'জমা হয়েছে', 'Amount paid')}</span>
        <strong className="balance-pane__amount">{fmtMoney(current.paid, lang)}</strong>
        <span className="balance-pane__meta">{tr(lang, `সাপ্তাহিক কিস্তি: ${fmtMoney(current.weekly, lang)}`, `Weekly installment: ${fmtMoney(current.weekly, lang)}`)} · {tr(lang, `মূল তারিখ: ${formatDate(current.originalDue)}`, `Original due: ${formatDate(current.originalDue)}`)}</span>
      </div>
    </section>

    <div className="next-action-bar">
      <Icon name={settled ? 'check' : pendingDraft ? 'sms' : 'bolt'} size={18} />
      <div>
        <b>{tr(lang, 'পরবর্তী করণীয়', 'Next action')}</b>
        <p>{nextActionText}</p>
      </div>
    </div>

    {current.pendingWallet && (
      <section className={`card ${current.pendingWallet.status === 'failed' ? 'card--warn' : 'card--info'}`}>
        <div className="split-row">
          <div className="detail-flag detail-flag--bare">
            <Icon name={current.pendingWallet.status === 'failed' ? 'alert' : 'clock'} size={18} />
            <div>
              <b>
                {current.pendingWallet.status === 'failed'
                  ? tr(lang, `ওয়ালেট পেমেন্ট ব্যর্থ হয়েছে (${fmtMoney(current.pendingWallet.amount, lang)})`, `Simulated wallet payment failed (${fmtMoney(current.pendingWallet.amount, lang)})`)
                  : tr(lang, `ওয়ালেট পেমেন্ট প্রক্রিয়াধীন (${fmtMoney(current.pendingWallet.amount, lang)})`, `Simulated wallet payment pending (${fmtMoney(current.pendingWallet.amount, lang)})`)}
              </b>
              <p>
                {current.pendingWallet.status === 'failed'
                  ? tr(lang, 'আপনার বাকি টাকা পরিবর্তিত হয়নি। আবার চেষ্টা করুন।', 'Balance unchanged. Retry when ready.')
                  : tr(lang, `রেফারেন্স ${current.pendingWallet.ref}। নিশ্চিত করলে পাসবই আপডেট হবে।`, `Ref ${current.pendingWallet.ref}. Confirming updates your balance and passbook.`)}
              </p>
            </div>
          </div>
          <div className="help-actions">
            {current.pendingWallet.status === 'pending' && (
              <Button variant="blue" icon="check" onClick={() => perform({ type: 'walletAttempt', borrowerId: borrower.id, amount: current.pendingWallet.amount, outcome: 'confirmed' }, tr(lang, 'ওয়ালেট পেমেন্ট নিশ্চিত হয়েছে', 'Wallet payment confirmed'))}>
                {tr(lang, 'নিশ্চিত করুন', 'Confirm now')}
              </Button>
            )}
            <Button variant="soft-terra" onClick={() => open({ type: 'walletPay', id: borrower.id })}>
              {tr(lang, 'আবার চেষ্টা', 'Retry')}
            </Button>
            <Button onClick={() => perform({ type: 'clearWalletAttempt', borrowerId: borrower.id }, tr(lang, 'বাতিল হয়েছে', 'Cleared attempt'))}>
              {tr(lang, 'বাতিল', 'Dismiss')}
            </Button>
          </div>
        </div>
      </section>
    )}

    {pendingDraft && (
      <section className="notice-banner notice-banner--terra">
        <div>
          <h3>
            {tr(
              lang,
              `কিস্তি #${bnDigits(pendingDraft.installmentNo)}-এর জন্য ${fmtMoney(pendingDraft.amount, lang)} নগদ নিশ্চিত করুন`,
              `Confirm ${fmtMoney(pendingDraft.amount, lang)} cash for installment #${pendingDraft.installmentNo}`,
            )}
          </h3>
          <p className="muted mt-1">
            {tr(
              lang,
              `ড্রাফট ${pendingDraft.draftRef} · ডেমো SMS কোড: ${pendingDraft.code} (সঠিক টাকা দেখে নিশ্চিত করুন)`,
              `Draft ${pendingDraft.draftRef} · Demo SMS code: ${pendingDraft.code} (verify exact amount before approving)`,
            )}
          </p>
        </div>
        <Button variant="terra" icon="check" onClick={() => open({ type: 'cashConfirm', id: borrower.id })}>
          {tr(lang, 'নগদ নিশ্চিত করুন', 'Confirm cash')}
        </Button>
      </section>
    )}

    {!settled && (
      <div className="help-actions">
        <Button variant="blue" icon="wallet" onClick={() => open({ type: 'walletPay', id: borrower.id })}>
          {tr(lang, 'অনলাইন পেমেন্ট (ডেমো)', 'Pay online (demo)')}
        </Button>
        {pendingDraft ? (
          <Button variant="terra" icon="sms" onClick={() => open({ type: 'cashConfirm', id: borrower.id })}>
            {tr(lang, 'নগদ নিশ্চিত (SMS)', 'Confirm cash (SMS)')}
          </Button>
        ) : (
          <Button variant="soft-terra" icon="qr" onClick={() => open({ type: 'cashQr', id: borrower.id })}>
            {tr(lang, 'নগদ QR ও আইডি', 'Cash QR & code')}
          </Button>
        )}
      </div>
    )}

    {borrower.id === PRIMARY_ID && !settled && (
      <div className={`cutoff-bar ${data.cutoffPassed ? 'cutoff-bar--active' : ''}`}>
        <div>
          <b>{tr(lang, 'ডেমো ঘড়ি · শুক্রবারের সময়সীমা', 'Demo clock · Friday cutoff (BDT)')}</b>
          <small>
            {data.cutoffPassed
              ? tr(lang, 'সময়সীমা পার হয়েছে। মাঠকর্মীর তালিকায় বকেয়া দেখাবে।', 'Past Friday cutoff. Amina appears overdue in Jamal’s collection queue.')
              : tr(lang, 'সময়সীমা পার করে বকেয়া অবস্থা দেখুন', 'Advance past Friday cutoff to preview overdue status')}
          </small>
        </div>
        <Button
          variant={data.cutoffPassed ? 'soft-blue' : 'soft-terra'}
          icon="clock"
          onClick={() => perform({ type: 'toggleCutoff', actorId: borrower.code }, data.cutoffPassed ? tr(lang, 'সময়সীমার আগে ফেরানো হয়েছে', 'Demo clock reset before cutoff') : tr(lang, 'শুক্রবারের সময়সীমা পার হয়েছে', 'Advanced past Friday cutoff'))}
        >
          {data.cutoffPassed ? tr(lang, 'আগে ফিরুন', 'Before cutoff') : tr(lang, 'সময়সীমা পার করুন', 'Pass cutoff')}
        </Button>
      </div>
    )}

    {latestCash && (
      <section className="notice-banner">
        <NotificationCopy reference={latestCash.id} amount={latestCash.amount} lang={lang} />
        <Button variant="blue" icon="receipt" onClick={() => open({ type: 'noticeReceipt', receipt: latestCash })}>
          {tr(lang, 'রসিদ দেখুন', 'Open receipt')}
        </Button>
      </section>
    )}

    <PassbookList data={data} borrower={borrower} current={current} lang={lang} open={open} go={go} />

    <section className="card">
      <CardHead title={tr(lang, 'পেমেন্ট সহায়তা', 'Payment help')}>
        <button type="button" className="link-button" onClick={() => go('borrower/help')}>{tr(lang, 'সব অপশন', 'Open help')}</button>
      </CardHead>
      {current.issue && (
        <div className="detail-flag detail-flag--warn mb-3">
          <Icon name="alert" size={18} />
          <div>
            <b>{fmtMoney(current.issue.amount, lang)} · {statusLabel(lang, current.issue.status === 'under-review' ? 'underReview' : 'needsReview')}</b>
            <p>{current.issue.note || current.issue.reason}</p>
          </div>
        </div>
      )}
      {current.callback && (
        <div className="detail-flag mb-3">
          <Icon name="phone" size={18} />
          <div>
            <b>{tr(lang, 'গোপন কলব্যাক অনুরোধ (ফলো-আপ রেকর্ড)', 'Private callback requested (follow-up record)')}</b>
            <p>{tr(lang, `প্রস্তাবিত তারিখ: ${formatDate(current.callback.date)} · মূল তারিখ: ${formatDate(current.originalDue)} (অপরিবর্তিত)`, `Callback date: ${formatDate(current.callback.date)} · Original due date remains ${formatDate(current.originalDue)}`)}</p>
          </div>
        </div>
      )}
      {rescheduleRequests.length > 0 && (
        <div className="detail-flag mb-3">
          <Icon name="calendar" size={18} />
          <div>
            <b>{tr(lang, 'কিস্তি পুনঃতফসিল অনুরোধ', 'Rescheduling request')} · {statusLabel(lang, rescheduleRequests[0].status === 'pending' ? 'pendingApproval' : rescheduleRequests[0].status)}</b>
            <p>{rescheduleRequests[0].proposed.summary} · {tr(lang, `অনুমোদনের আগ পর্যন্ত মূল তারিখ ${formatDate(current.originalDue)} বহাল থাকবে`, `Original due date (${formatDate(current.originalDue)}) remains until separate approval`)}</p>
          </div>
        </div>
      )}
      <div className="help-actions">
        {!current.issue && (
          <Button variant="soft-terra" icon="alert" onClick={() => open({ type: 'issueReport', id: borrower.id })}>
            {tr(lang, 'সমস্যা জানান', 'Report dispute')}
          </Button>
        )}
        {!settled && !current.callback && (
          <Button variant="soft-blue" icon="phone" onClick={() => open({ type: 'callback', id: borrower.id })}>
            {tr(lang, 'গোপন কলব্যাক', 'Private callback')}
          </Button>
        )}
        {!settled && (
          <Button icon="calendar" onClick={() => open({ type: 'rescheduleRequest', id: borrower.id })}>
            {tr(lang, 'নতুন সূচি', 'Request reschedule')}
          </Button>
        )}
      </div>
    </section>

    {sched.versions.length > 1 && (
      <div className="detail-flag detail-flag--good">
        <Icon name="calendar" size={18} />
        <div>
          <b>{tr(lang, `অনুমোদিত নতুন সূচি v${sched.version} চালু আছে`, `Approved schedule v${sched.version} active`)}</b>
          <p>{tr(lang, 'পূর্বের সূচি v1 পাসবইয়ে সংরক্ষিত আছে', 'Earlier schedule version v1 remains preserved in your passbook')}</p>
        </div>
      </div>
    )}
  </div>;
}

export function BorrowerPassbook({ data, borrower, lang, open, go }) {
  const current = statement(data, borrower);
  const sched = activeSchedule(data, borrower);
  const allReceipts = borrowerHistory(data, borrower);
  const pastReceipts = allReceipts.filter((item) => !current.receipts.some((r) => r.id === item.id));
  const totalConfirmed = allReceipts.reduce((sum, item) => sum + item.amount, 0);

  return <div className="borrower-wrap">
    <header className="page-head">
      <div>
        <h1>{tr(lang, 'ডিজিটাল পাসবই ও সূচি', 'Digital passbook and schedule')}</h1>
        <p>{borrower.name} · {borrower.code} · Schedule v{sched.version}</p>
      </div>
      <Button variant="soft-blue" onClick={() => go('borrower/help')}>{tr(lang, 'সহায়তা', 'Payment help')}</Button>
    </header>

    <div className="installment-bar">
      <div><span>{tr(lang, 'এই কিস্তিতে জমা', 'Paid this cycle')}</span><b>{fmtMoney(current.paid, lang)}</b></div>
      <div><span>{tr(lang, 'বর্তমান বাকি', 'Remaining')}</span><b>{fmtMoney(current.remaining, lang)}</b></div>
      <div><span>{tr(lang, 'মোট নিশ্চিত জমা', 'Total confirmed')}</span><b>{fmtMoney(totalConfirmed, lang)}</b></div>
      <div><span>{tr(lang, 'অবশিষ্ট আসল', 'Outstanding principal')}</span><b>{fmtMoney(borrower.principalRemaining, lang)}</b></div>
    </div>

    <section className="card">
      <CardHead
        title={tr(lang, `সাপ্তাহিক কিস্তির সূচি (v${sched.version})`, `Installment schedule (v${sched.version})`)}
        subtitle={tr(lang, `মূল শেষ তারিখ: ${formatDate(current.originalDue)}`, `Original due date: ${formatDate(current.originalDue)}`)}
      >
        {sched.isRescheduled && <Status tone="info">{tr(lang, 'পুনঃতফসিলকৃত', 'Rescheduled')}</Status>}
      </CardHead>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>{tr(lang, 'কিস্তি', 'Inst #')}</th>
              <th>{tr(lang, 'তারিখ', 'Due date')}</th>
              <th>{tr(lang, 'পরিমাণ', 'Amount')}</th>
              <th>{tr(lang, 'জমা', 'Paid')}</th>
              <th>{tr(lang, 'অবস্থা', 'Status')}</th>
            </tr>
          </thead>
          <tbody>
            {sched.rows.map((row) => {
              const isCurrent = row.no === (borrower.installmentNo ?? 8);
              const paidAmt = row.priorPaid ? row.amount : isCurrent ? current.paid : 0;
              let tone = 'plain';
              let label = tr(lang, 'আসন্ন', 'Upcoming');
              if (row.priorPaid || (isCurrent && current.remaining === 0)) {
                tone = 'good'; label = statusLabel(lang, 'paid');
              } else if (isCurrent && current.overdue) {
                tone = 'warn'; label = statusLabel(lang, 'overdue');
              } else if (isCurrent && current.paid > 0) {
                tone = 'info'; label = statusLabel(lang, 'partial');
              } else if (isCurrent) {
                tone = 'info'; label = statusLabel(lang, 'due');
              }
              return (
                <tr key={row.no} className={isCurrent ? 'is-highlight-row' : ''}>
                  <td><b>#{lang === 'bn' ? bnDigits(row.no) : row.no}</b></td>
                  <td>{formatDate(row.dueDate)}</td>
                  <td>{fmtMoney(row.amount, lang)}</td>
                  <td>{fmtMoney(paidAmt, lang)}</td>
                  <td><Status tone={tone}>{label}</Status></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {sched.versions.length > 1 && (
        <div className="version-history mt-3">
          <b>{tr(lang, 'পূর্ববর্তী সূচির ইতিহাস', 'Schedule version history')}</b>
          {sched.versions.map((v) => (
            <div key={v.version} className="version-row">
              <span><b>v{v.version}</b> ({v.status}) · {fmtMoney(v.weekly, lang)}/wk · Start {formatDate(v.startDue)}</span>
              <small className="muted">{v.approvedBy}</small>
            </div>
          ))}
        </div>
      )}
    </section>

    <PassbookList data={data} borrower={borrower} current={current} lang={lang} open={open} />

    <section className="card">
      <CardHead title={tr(lang, 'পূর্ববর্তী রসিদ', 'Earlier receipts')} />
      <div className="feed">
        {pastReceipts.map((receipt) => (
          <FeedRow
            key={receipt.id}
            title={receipt.method === 'Cash' ? tr(lang, 'নগদ পেমেন্ট', 'Cash payment') : tr(lang, 'মোবাইল ওয়ালেট', 'Mobile wallet')}
            detail={`${formatDate(receipt.date)} · ${receipt.id}`}
            lead={<span className="feed-icon feed-icon--good"><Icon name={receipt.method === 'Cash' ? 'cash' : 'wallet'} size={18} /></span>}
            end={<strong>{fmtMoney(receipt.amount, lang)}</strong>}
            onClick={() => open({ type: 'receipt', receipt })}
          />
        ))}
        {!pastReceipts.length && <p className="muted">{tr(lang, 'আগের কোনো রসিদ নেই', 'No earlier receipts on file')}</p>}
      </div>
    </section>
  </div>;
}

export function BorrowerHelp({ data, borrower, lang, open, go }) {
  const current = statement(data, borrower);
  const { issue, callback, remaining } = current;
  const promises = data.promises?.[borrower.id] ?? [];
  const reschedules = (data.approvals ?? []).filter((a) => a.type === 'reschedule' && a.borrowerId === borrower.id);

  return <div className="borrower-wrap">
    <header className="page-head">
      <div>
        <h1>{tr(lang, 'পেমেন্ট সহায়তা', 'Payment help')}</h1>
        <p>{borrower.name} · {borrower.code} · {tr(lang, `মূল তারিখ: ${formatDate(current.originalDue)}`, `Current due date: ${formatDate(current.originalDue)}`)}</p>
      </div>
      <Button onClick={() => go('borrower/passbook')}>{tr(lang, 'পাসবই দেখুন', 'Digital passbook')}</Button>
    </header>

    <section className="card">
      <CardHead
        title={tr(lang, 'শাখার সাথে যোগাযোগ ও অনুরোধ', 'Branch support and requests')}
        subtitle={tr(lang, 'প্রতিশ্রুত তারিখ কেবল ফলো-আপ রেকর্ড। আলাদা অনুমোদন ছাড়া মূল সূচি বদলায় না।', 'A promised date is a follow-up record. Schedules change only after separate rescheduling approval.')}
      />

      {issue && (
        <div className="detail-flag detail-flag--warn mb-3">
          <Icon name="alert" size={18} />
          <div>
            <b>{fmtMoney(issue.amount, lang)} · {issue.reason} ({statusLabel(lang, issue.status === 'under-review' ? 'underReview' : 'needsReview')})</b>
            <p>{tr(lang, 'শাখা আপনার হিসাব যাচাই করছে', 'The branch is reviewing this disputed amount')}{issue.note ? ` · “${issue.note}”` : ''}</p>
          </div>
        </div>
      )}

      {current.resolvedIssue && (
        <div className="detail-flag detail-flag--good mb-3">
          <Icon name="check" size={18} />
          <div>
            <b>{tr(lang, 'পূর্ববর্তী অভিযোগ সমাধান হয়েছে', 'Previous dispute resolved')} ({current.resolvedIssue.id})</b>
            <p>{current.resolvedIssue.resolution}</p>
          </div>
        </div>
      )}

      {callback && (
        <div className="detail-flag mb-3">
          <Icon name="phone" size={18} />
          <div>
            <b>{tr(lang, 'গোপন কলব্যাক অপেক্ষমাণ', 'Private callback pending')}</b>
            <p>{tr(lang, `মূল শেষ তারিখ: ${formatDate(current.originalDue)} · প্রস্তাবিত কলব্যাক: ${formatDate(callback.date)}`, `Existing due date: ${formatDate(current.originalDue)} · Suggested date: ${formatDate(callback.date)}`)}</p>
          </div>
        </div>
      )}

      {reschedules.map((req) => (
        <div key={req.id} className={`detail-flag mb-3 ${req.status === 'approved' ? 'detail-flag--good' : ''}`}>
          <Icon name="calendar" size={18} />
          <div>
            <b>{tr(lang, 'নতুন সূচির অনুরোধ', 'Schedule change request')} ({req.id}) · {statusLabel(lang, req.status === 'pending' ? 'pendingApproval' : req.status)}</b>
            <p>{req.proposed.summary}</p>
            <small className="muted">{tr(lang, `মূল তারিখ: ${formatDate(current.originalDue)}`, `Original due date: ${formatDate(current.originalDue)}`)}</small>
          </div>
        </div>
      ))}

      <div className="help-actions">
        {!issue && (
          <Button variant="terra" icon="alert" onClick={() => open({ type: 'issueReport', id: borrower.id })}>
            {tr(lang, 'সমস্যা জানান', 'Report dispute')}
          </Button>
        )}
        {remaining > 0 && !callback && (
          <Button variant="blue" icon="phone" onClick={() => open({ type: 'callback', id: borrower.id })}>
            {tr(lang, 'গোপন কলব্যাক', 'Private callback')}
          </Button>
        )}
        {remaining > 0 && (
          <Button variant="soft-blue" icon="calendar" onClick={() => open({ type: 'rescheduleRequest', id: borrower.id })}>
            {tr(lang, 'নতুন সূচি চাই', 'Request schedule')}
          </Button>
        )}
      </div>
    </section>

    {promises.length > 0 && (
      <section className="card">
        <CardHead title={tr(lang, 'ফলো-আপ প্রতিশ্রুতি', 'Follow-up promises')} subtitle={tr(lang, `মূল শেষ তারিখ (${formatDate(current.originalDue)}) অপরিবর্তিত থাকে`, `Original due date (${formatDate(current.originalDue)}) remains unchanged`)} />
        <div className="handover-log">
          {promises.map((p) => (
            <div key={p.id} className="handover-log__row">
              <div>
                <b>{fmtMoney(p.amount, lang)} · {formatDate(p.promisedDate)}</b>
                <small>{p.note || tr(lang, 'ফলো-আপ রেকর্ড', 'Follow-up record')}</small>
              </div>
              {(() => {
                const st = promiseStatus(p, current);
                return <Status tone={st === 'kept' ? 'good' : st === 'missed' ? 'warn' : 'info'}>{statusLabel(lang, st)}</Status>;
              })()}
            </div>
          ))}
        </div>
      </section>
    )}

    <section className="card">
      <CardHead
        title={tr(lang, 'নতুন ঋণের আবেদন (প্রিভিউ)', 'Loan application (preview)')}
        subtitle={tr(lang, 'পরবর্তী ধাপের কাজ। রাউন্ড ১-এ শুধু নমুনা ফর্ম, কিছু জমা হয় না।', 'Later origination workflow. Round 1 shows a sample form only; nothing is submitted.')}
      >
        <Status tone="plain">{tr(lang, 'সিমুলেটেড', 'Simulated')}</Status>
      </CardHead>
      <div className="inline-2col">
        <label className="field"><span>{tr(lang, 'সদস্য কোড', 'Member code')}</span><input type="text" value={borrower.code} readOnly /></label>
        <label className="field"><span>{tr(lang, 'চাওয়া ঋণ (৳)', 'Requested amount (৳)')}</span><input type="number" defaultValue={20000} disabled /></label>
      </div>
      <label className="field"><span>{tr(lang, 'ঋণের উদ্দেশ্য', 'Loan purpose')}</span><input type="text" defaultValue={tr(lang, 'সেলাই মেশিন ও কাপড় কেনা', 'Buy a sewing machine and fabric')} disabled /></label>
      <ol className="step-list">
        <li>{tr(lang, 'সদস্য পরিমাণ ও উদ্দেশ্য জমা দেন', 'Borrower submits the amount and purpose')}</li>
        <li>{tr(lang, 'মাঠকর্মী আয়, স্থিতি, খরচ ও বিদ্যমান ঋণ যাচাই করেন', 'Field officer verifies income, stability, expenses and existing debt')}</li>
        <li>{tr(lang, 'শাখা ব্যবস্থাপক সামর্থ্য দেখে শর্ত ও সূচি ঠিক করেন', 'Branch manager reviews affordability and sets the terms and schedule')}</li>
      </ol>
    </section>
  </div>;
}
