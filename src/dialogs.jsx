import React, { useState } from 'react';
import { Avatar, Button, Icon, Layer, NotificationCopy, Status, Summary } from './ui.jsx';
import {
  activeSchedule,
  allBorrowers,
  allBranches,
  borrowerHistory,
  branchById,
  branchSummary,
  byCode,
  byId,
  DEMO_DATE,
  formatDate,
  handoverStatus,
  hasPermission,
  money,
  NEXT_DATE,
  OFFICER,
  PRIMARY_ID,
  promiseStatus,
  recentPayments,
  statement,
} from './demo.js';
import { bnDigits, fmtMoney, statusLabel, tr } from './i18n.js';

function FullReceipt({ receipt, data, account, lang, open }) {
  const member = byId(receipt.borrowerId, data);
  const isReversal = receipt.method === 'Reversal';
  const isReversed = Boolean(receipt.reversedBy);
  const canProposeReversal = account?.role === 'manager' && !isReversal && !isReversed;

  return <div className="receipt-detail">
    <div className="receipt-detail__total">
      <span className="receipt-detail__seal"><Icon name={isReversal || isReversed ? 'repeat' : 'check'} size={20} /></span>
      <div>
        <strong>{receipt.amount < 0 ? `-${fmtMoney(Math.abs(receipt.amount), lang)}` : fmtMoney(receipt.amount, lang)}</strong>
        <p>{isReversal ? tr(lang, 'সংযুক্ত সংশোধনী এন্ট্রি', 'Linked reversal entry') : tr(lang, 'নিশ্চিত পেমেন্ট রসিদ', 'Confirmed payment receipt')}</p>
      </div>
      <Status tone={isReversed || isReversal ? 'warn' : 'good'}>
        {isReversed ? statusLabel(lang, 'reversed') : isReversal ? tr(lang, 'রিভার্সাল', 'Reversal') : statusLabel(lang, 'valid')}
      </Status>
    </div>
    <Summary entries={[
      [tr(lang, 'রসিদ নম্বর', 'Receipt ref'), receipt.id],
      [tr(lang, 'মাধ্যম', 'Method'), receipt.method === 'Cash' ? tr(lang, 'নগদ', 'Cash') : receipt.method === 'Reversal' ? tr(lang, 'রিভার্সাল', 'Reversal') : tr(lang, 'মোবাইল ওয়ালেট', 'Mobile wallet')],
      [tr(lang, 'তারিখ', 'Date'), formatDate(receipt.date)],
      [tr(lang, 'সদস্য', 'Borrower'), `${member?.name ?? receipt.borrowerId} (${member?.code ?? ''})`],
      ...(receipt.reversedBy ? [[tr(lang, 'সংযুক্ত সংশোধনী', 'Reversed by'), receipt.reversedBy]] : []),
      ...(receipt.reversalOf ? [[tr(lang, 'মূল রসিদ', 'Reversal of'), receipt.reversalOf]] : []),
    ]} />
    {receipt.note && <p className="muted">{receipt.note}</p>}
    {canProposeReversal && (
      <div className="form-actions">
        <Button variant="soft-terra" icon="repeat" onClick={() => open({ type: 'proposeReversal', receipt })}>
          {tr(lang, 'রিভার্সাল প্রস্তাব', 'Propose reversal')}
        </Button>
      </div>
    )}
  </div>;
}

function WalletPayForm({ data, borrower, lang, perform, close }) {
  const current = statement(data, borrower);
  const [amount, setAmount] = useState(Math.min(300, current.remaining));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function trigger(outcome) {
    if (busy) return;
    const numeric = Number(amount);
    if (!Number.isSafeInteger(numeric) || numeric <= 0 || numeric > current.remaining) {
      setError(tr(lang, `১ থেকে ${bnDigits(current.remaining)} টাকার মধ্যে সঠিক সংখ্যা লিখুন`, `Enter a whole amount between ৳1 and ${fmtMoney(current.remaining, 'en')}`));
      return;
    }
    setBusy(true);
    setError('');
    if (outcome === 'confirmed') await new Promise((r) => setTimeout(r, 240));
    try {
      const msg = outcome === 'confirmed'
        ? tr(lang, `মোবাইল ওয়ালেট ${fmtMoney(numeric, lang)} নিশ্চিত হয়েছে`, `Confirmed ${fmtMoney(numeric, lang)} simulated wallet payment`)
        : outcome === 'pending'
          ? tr(lang, `ওয়ালেট পেমেন্ট ${fmtMoney(numeric, lang)} প্রক্রিয়াধীন রাখা হয়েছে`, `Simulated wallet payment (${fmtMoney(numeric, lang)}) left pending`)
          : tr(lang, 'ওয়ালেট পেমেন্ট ব্যর্থ হয়েছে। বাকি টাকা অপরিবর্তিত।', 'Simulated wallet payment failed. Balance unchanged.');
      const ok = await perform({ type: 'walletAttempt', borrowerId: borrower.id, amount: numeric, outcome }, msg);
      if (ok) close();
    } finally {
      setBusy(false);
    }
  }

  return <form className="detail-stack" onSubmit={(e) => { e.preventDefault(); trigger('confirmed'); }}>
    <Summary entries={[
      [tr(lang, 'সাপ্তাহিক কিস্তি', 'Weekly Due'), fmtMoney(current.weekly, lang)],
      [tr(lang, 'বর্তমান বাকি', 'Remaining'), fmtMoney(current.remaining, lang)],
      [tr(lang, 'চুক্তিভিত্তিক শেষ তারিখ', 'Contractual Due Date'), formatDate(current.originalDue)],
    ]} />
    <div className="detail-flag">
      <Icon name="wallet" size={18} />
      <div>
        <b>{tr(lang, 'সিমুলেটেড মোবাইল ওয়ালেট (ডেমো)', 'Simulated Mobile Wallet (Demo)')}</b>
        <p>{tr(lang, 'নিশ্চিত (W-J6MT), প্রক্রিয়াধীন বা ব্যর্থ অবস্থা পরীক্ষা করুন', 'Simulate Confirmed (issues W-J6MT for Amina), Pending, or Failed states')}</p>
      </div>
    </div>
    <div className="preset-row" role="group" aria-label="Quick payment amounts">
      {[300, current.remaining].filter((val, idx, arr) => val > 0 && val <= current.remaining && arr.indexOf(val) === idx).map((preset) => (
        <button key={preset} type="button" aria-pressed={Number(amount) === preset} onClick={() => { setAmount(preset); setError(''); }}>
          {fmtMoney(preset, lang)} · {preset === current.remaining ? tr(lang, 'সম্পূর্ণ', 'Full') : tr(lang, 'আংশিক', 'Partial')}
        </button>
      ))}
    </div>
    <label className="field">
      <span>{tr(lang, 'টাকার পরিমাণ (৳)', 'Amount (৳)')}</span>
      <input data-initial-focus type="number" inputMode="numeric" min="1" max={current.remaining} step="1" required value={amount} onChange={(e) => { setAmount(e.target.value); setError(''); }} />
    </label>
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="form-actions">
      <Button disabled={busy} onClick={() => trigger('pending')}>{tr(lang, 'অপেক্ষমাণ', 'Pending')}</Button>
      <Button variant="soft-terra" disabled={busy} onClick={() => trigger('failed')}>{tr(lang, 'ব্যর্থ ডেমো', 'Failed')}</Button>
      <Button variant="blue" icon="check" type="submit" disabled={busy}>{tr(lang, `নিশ্চিত ${fmtMoney(Number(amount) || 0, 'bn')}`, `Confirm ${fmtMoney(Number(amount) || 0, 'en')}`)}</Button>
    </div>
  </form>;
}

function CashConfirmDrawer({ data, borrower, account, lang, perform, open }) {
  const current = statement(data, borrower);
  const draft = current.draft;
  const [channel, setChannel] = useState('sms');
  const [codeInput, setCodeInput] = useState('');
  const [assistantName, setAssistantName] = useState('Branch Desk Witness');
  const [consent, setConsent] = useState(false);
  const [editAmount, setEditAmount] = useState(draft?.amount ?? current.remaining);
  const [showEditAmount, setShowEditAmount] = useState(false);
  const [feedback, setFeedback] = useState(null);

  if (!draft) return <p className="muted">No active cash draft exists for this borrower.</p>;

  const postedReceipt = draft.receiptId ? data.transactions.find((t) => t.id === draft.receiptId) : null;
  const isPosted = draft.status === 'posted' && postedReceipt;

  async function handleConfirm(forcedCode) {
    if (isPosted) {
      setFeedback({
        tone: 'good',
        text: tr(lang, `পুনরায় নিশ্চিত করায় মূল রসিদ ${postedReceipt.id} ফেরত এসেছে। কোনো ডুপ্লিকেট তৈরি হয়নি।`, `Retry returned original receipt ${postedReceipt.id}. No duplicate credit or receipt created.`),
      });
      return;
    }
    if (draft.expired) {
      setFeedback({ tone: 'warn', text: tr(lang, 'কোডের মেয়াদ শেষ। ড্রাফট অপেক্ষমাণ রয়ে গেছে। নতুন কোড পাঠান।', 'Code expired. Draft remains pending. Reissue a fresh code.') });
      return;
    }
    const submitted = forcedCode !== undefined ? forcedCode : codeInput;
    if (channel !== 'inapp') {
      const clean = String(submitted).trim();
      if ((draft.invalidatedCodes ?? []).includes(clean)) {
        setFeedback({ tone: 'warn', text: tr(lang, `টাকার পরিমাণ বদলানোয় পুরোনো কোড ${clean} বাতিল হয়েছে। নতুন কোড ${draft.code} দিন।`, `Old code ${clean} was invalidated when the amount changed. Use new code ${draft.code}.`) });
        return;
      }
      if (clean !== draft.code) {
        setFeedback({ tone: 'warn', text: tr(lang, `ভুল কোড (${clean || 'খালি'})। ড্রাফট অপেক্ষমাণ রয়ে গেছে।`, `Incorrect code (${clean || 'empty'}). Draft stays pending.`) });
        return;
      }
    }

    const ok = await perform(
      { type: 'confirmCashDraft', borrowerId: borrower.id, code: submitted, channel, actorId: account?.id ?? 'FO-201' },
      data.offline ? 'Borrower confirmed offline. Stored in outbox.' : `Confirmed ${fmtMoney(draft.amount, lang)} cash. Receipt posted.`,
    );
    if (ok) {
      setFeedback({
        tone: 'good',
        text: data.offline ? 'Confirmed offline and saved in outbox custody.' : 'Payment posted and receipt issued.',
      });
    }
  }

  async function handleUpdateAmount(event) {
    event.preventDefault();
    const numeric = Number(editAmount);
    if (!Number.isSafeInteger(numeric) || numeric <= 0 || numeric > current.remaining) {
      setFeedback({ tone: 'warn', text: `Enter an amount between ৳1 and ${fmtMoney(current.remaining, 'en')}.` });
      return;
    }
    const oldCode = draft.code;
    const ok = await perform(
      { type: 'saveCashDraft', borrowerId: borrower.id, amount: numeric, actorId: account?.id ?? 'FO-201' },
      `Updated amount to ${fmtMoney(numeric, lang)}. Old code ${oldCode} invalidated.`,
    );
    if (ok) {
      setShowEditAmount(false);
      setCodeInput('');
      setFeedback({ tone: 'warn', text: `Amount changed. Old code ${oldCode} invalidated; fresh confirmation required.` });
    }
  }

  return <div className="detail-stack">
    <div className="detail-profile">
      <Avatar initials={borrower.initials} tone={borrower.tone} />
      <div><b>{borrower.name} ({borrower.code})</b><small>Inst #{draft.installmentNo} · Stable Ref {draft.draftRef}</small></div>
      <Status tone={isPosted ? 'good' : 'warn'}>{isPosted ? `Posted · ${postedReceipt.id}` : statusLabel(lang, draft.status === 'queuedOffline' ? 'queuedOffline' : 'pendingConfirm')}</Status>
    </div>

    <Summary entries={[
      [tr(lang, 'নিশ্চিতযোগ্য নগদ', 'Exact Cash Amount'), fmtMoney(draft.amount, lang)],
      [tr(lang, 'কিস্তি নম্বর', 'Installment'), `#${draft.installmentNo}`],
      [tr(lang, 'বাকি ব্যালেন্স', 'Remaining Before Post'), fmtMoney(current.remaining, lang)],
      [tr(lang, 'কোড সংস্করণ', 'Code Version'), `v${draft.codeVersion}${draft.expired ? ' (Expired)' : ''}`],
    ]} />

    {!isPosted && account?.role === 'officer' && (
      <div className="cutoff-bar cutoff-bar--compact">
        <div><b>{tr(lang, 'টাকার পরিমাণ পরিবর্তন', 'Change Cash Amount')}</b><small>{tr(lang, 'পরিমাণ বদলালে নতুন নিশ্চিতকরণ লাগবে', 'Changing the amount invalidates the old code')}</small></div>
        <Button variant="soft-blue" onClick={() => setShowEditAmount((v) => !v)}>{showEditAmount ? tr(lang, 'বন্ধ', 'Close') : tr(lang, 'বদলান', 'Edit Amount')}</Button>
      </div>
    )}

    {showEditAmount && !isPosted && (
      <form className="confirm-block" onSubmit={handleUpdateAmount}>
        <label className="field"><span>{tr(lang, 'নতুন নগদ পরিমাণ (৳)', 'New Cash Amount (৳)')}</span><input type="number" min="1" max={current.remaining} value={editAmount} onChange={(e) => setEditAmount(e.target.value)} required /></label>
        <div className="form-actions"><Button onClick={() => setShowEditAmount(false)}>{tr(lang, 'বাতিল', 'Cancel')}</Button><Button variant="terra" type="submit">{tr(lang, 'পরিমাণ আপডেট', 'Update Amount')}</Button></div>
      </form>
    )}

    {!isPosted && (
      <>
        <div className="filter-chips mb-0" role="tablist">
          <button type="button" role="tab" aria-selected={channel === 'sms'} aria-pressed={channel === 'sms'} onClick={() => setChannel('sms')}>{tr(lang, 'বাংলা SMS (সিমুলেটেড)', 'Simulated Bangla SMS')}</button>
          <button type="button" role="tab" aria-selected={channel === 'inapp'} aria-pressed={channel === 'inapp'} onClick={() => setChannel('inapp')}>{tr(lang, 'ইন-অ্যাপ', 'In-App')}</button>
          <button type="button" role="tab" aria-selected={channel === 'assisted'} aria-pressed={channel === 'assisted'} onClick={() => setChannel('assisted')}>{tr(lang, 'শাখা সহায়তা', 'Branch Assisted')}</button>
        </div>

        {channel === 'sms' && (
          <div className="detail-stack detail-stack--tight">
            <div className="sms-phone" aria-label="Simulated basic phone Bangla SMS">
              <div className="sms-phone__head"><span>Simulated Bangla SMS</span><span>{borrower.phone}</span></div>
              <p className="sms-phone__body" lang="bn">
                আশ্বাস (সিমুলেটেড SMS): কিস্তি #{bnDigits(draft.installmentNo)}-এর ৳{bnDigits(draft.amount)} নগদ পরিশোধ নিশ্চিত করতে কোড <b>{draft.code}</b> দিন।
                {draft.expired ? ' [মেয়াদ শেষ · Expired]' : ''}
              </p>
              {draft.invalidatedCodes?.length > 0 && <small className="sms-phone__old">Invalidated old code(s): {draft.invalidatedCodes.join(', ')}</small>}
            </div>

            <label className="field">
              <span>{tr(lang, '৪-অঙ্কের নিশ্চিতকরণ কোড', '4-Digit Confirmation Code')}</span>
              <input data-initial-focus type="text" inputMode="numeric" maxLength={6} placeholder={`e.g. ${draft.code}`} value={codeInput} onChange={(e) => { setCodeInput(e.target.value); setFeedback(null); }} />
            </label>

            <div className="preset-row">
              <button type="button" onClick={() => { setCodeInput('1111'); handleConfirm('1111'); }}>{tr(lang, 'ভুল কোড (1111)', 'Wrong Code (1111)')}</button>
              <button type="button" onClick={() => perform({ type: 'toggleDraftExpired', borrowerId: borrower.id }, draft.expired ? 'Code active' : 'Simulated expired code')}>{draft.expired ? 'Clear Expired' : 'Simulate Expired'}</button>
              {draft.expired && <button type="button" onClick={() => perform({ type: 'reissueDraftCode', borrowerId: borrower.id }, 'Issued fresh code')}>Reissue Code</button>}
              <button type="button" onClick={() => { setCodeInput(draft.code); setFeedback(null); }}>{tr(lang, `সঠিক কোড (${draft.code})`, `Valid Code (${draft.code})`)}</button>
            </div>

            <div className="form-actions">
              <Button variant="terra" icon="check" onClick={() => handleConfirm(codeInput)}>{tr(lang, `${fmtMoney(draft.amount, 'bn')} নিশ্চিত করুন`, `Verify & Post ${fmtMoney(draft.amount, 'en')}`)}</Button>
            </div>
          </div>
        )}

        {channel === 'inapp' && (
          <div className="confirm-block">
            <b>{tr(lang, 'ইন-অ্যাপ অনুমোদন', 'In-App Approval')}</b>
            <p>{tr(lang, `আমি ${borrower.name} কিস্তি #${bnDigits(draft.installmentNo)}-এর ${fmtMoney(draft.amount, 'bn')} নগদ পরিশোধ নিশ্চিত করছি`, `I (${borrower.name}) confirm handing over exactly ${fmtMoney(draft.amount, 'en')} cash for Installment #${draft.installmentNo}`)}</p>
            <div className="form-actions"><Button variant="blue" icon="check" onClick={() => handleConfirm(draft.code)}>{tr(lang, `অনুমোদন (${fmtMoney(draft.amount, 'bn')})`, `Approve ${fmtMoney(draft.amount, 'en')}`)}</Button></div>
          </div>
        )}

        {channel === 'assisted' && (
          <div className="detail-stack detail-stack--tight">
            <div className="detail-flag"><Icon name="users" size={18} /><div><b>{tr(lang, 'শাখা সহায়তায় নিশ্চিতকরণ (সিমুলেটেড)', 'Branch-assisted confirmation (simulated)')}</b><p>Amount read aloud in Bangla and verified with an assisting witness.</p></div></div>
            <label className="field"><span>{tr(lang, 'সহায়ক সাক্ষী (আদায়কারী নন)', 'Assisting witness (not the collector)')}</span><input type="text" value={assistantName} onChange={(e) => setAssistantName(e.target.value)} /></label>
            <Summary entries={[[tr(lang, 'নগদ স্লিপ রেফারেন্স', 'Cash slip reference'), `SLIP-${draft.draftRef}`]]} />
            <label className="check-inline"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> <span>{tr(lang, 'সদস্য সাক্ষী ব্যবহারে সম্মতি দিয়েছেন এবং পরিমাণ নিজে বলেছেন', 'Borrower consented to the witness and stated the amount themselves')}</span></label>
            <label className="field"><span>Code ({draft.code})</span><input type="text" inputMode="numeric" value={codeInput} onChange={(e) => setCodeInput(e.target.value)} /></label>
            <div className="form-actions"><Button variant="terra" icon="check" disabled={!consent || !assistantName.trim()} onClick={() => handleConfirm(codeInput || draft.code)}>{tr(lang, 'নিশ্চিতকরণ সম্পন্ন', 'Confirm assisted')}</Button></div>
          </div>
        )}
      </>
    )}

    {isPosted && (
      <div className="detail-stack detail-stack--tight">
        <div className="detail-flag detail-flag--good">
          <Icon name="check" size={18} />
          <div><b>{tr(lang, `নিশ্চিত রসিদ ইস্যু হয়েছে: ${postedReceipt.id}`, `Confirmed receipt issued: ${postedReceipt.id}`)}</b><p>Posted {fmtMoney(postedReceipt.amount, lang)} cash. Remaining balance updated.</p></div>
        </div>
        <div className="help-actions">
          <Button variant="blue" icon="receipt" onClick={() => open({ type: 'receipt', receipt: postedReceipt })}>{tr(lang, 'রসিদ দেখুন', 'Open receipt')}</Button>
          <Button variant="soft-blue" icon="shield" onClick={() => handleConfirm(draft.code)}>{tr(lang, 'পুনরায় পরীক্ষা', 'Test retry')}</Button>
        </div>
      </div>
    )}

    {feedback && <div className={`detail-flag ${feedback.tone === 'good' ? 'detail-flag--good' : 'detail-flag--warn'}`} role="status"><Icon name={feedback.tone === 'good' ? 'check' : 'alert'} size={18} /><div><p>{feedback.text}</p></div></div>}
  </div>;
}

function QrVector({ code }) {
  const seed = [...code].reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
  const cells = [];
  const inFinder = (r, c) => (r < 5 && c < 5) || (r < 5 && c >= 10) || (r >= 10 && c < 5);
  for (let r = 0; r < 15; r++) {
    for (let c = 0; c < 15; c++) {
      if (inFinder(r, c)) continue;
      if (((r * 17 + c * 13 + seed) % 3 === 0) || ((r + c) % 5 === 0)) {
        cells.push(<rect key={`${r}-${c}`} x={c * 10} y={r * 10} width="8.5" height="8.5" rx="1.5" fill="#1a1815" />);
      }
    }
  }
  const finder = (x, y) => <g key={`f-${x}-${y}`}><rect x={x} y={y} width="48" height="48" rx="6" fill="none" stroke="#2d487f" strokeWidth="7" /><rect x={x + 14} y={y + 14} width="20" height="20" rx="3" fill="#b84d2e" /></g>;
  return <svg viewBox="-6 -6 162 162" width="164" height="164" aria-label={`QR code for ${code}`}>{finder(0, 0)}{finder(102, 0)}{finder(0, 102)}{cells}</svg>;
}

function CashQrView({ data, borrower, lang }) {
  const current = statement(data, borrower);
  return <div className="detail-stack">
    <div className="qr-card">
      <div className="qr-frame"><QrVector code={borrower.code} /></div>
      <span className="qr-code-badge">{borrower.code}</span>
      <div><b>{borrower.name} · {borrower.area}</b><p className="muted mt-1">{tr(lang, `মাঠকর্মীকে এই QR বা সদস্য কোড ${borrower.code} দেখান`, `Show this QR or Member Code (${borrower.code}) during cash collection`)}</p></div>
    </div>
    <Summary entries={[[tr(lang, 'বাকি টাকা', 'Amount Due'), fmtMoney(current.remaining, lang)], [tr(lang, 'শেষ তারিখ', 'Due Date'), formatDate(current.originalDue)]]} />
  </div>;
}

function MemberLookupView({ data, account, lang, open }) {
  const [code, setCode] = useState('MF-1042');
  const [error, setError] = useState('');
  const quickList = allBorrowers(data).filter((b) => b.officerId === (account?.id ?? 'FO-201')).slice(0, 6);

  function submit(e) {
    e.preventDefault();
    const match = byCode(code, data);
    if (!match || (account?.role === 'officer' && match.officerId !== account.id)) {
      setError(tr(lang, 'আপনার নির্ধারিত সমিতিতে এই সদস্য কোড পাওয়া যায়নি।', 'Member code not found in your assigned Shomitis.'));
      return;
    }
    setError('');
    open({ type: 'followUpCase', id: match.id });
  }

  return <form className="detail-stack" onSubmit={submit}>
    <div className="qr-scan-box"><span className="feed-icon"><Icon name="qr" size={20} /></span><div><b>{tr(lang, 'QR / সদস্য কোড অনুসন্ধান', 'QR / member code lookup')}</b></div></div>
    <label className="field"><span>{tr(lang, 'সদস্য কোড', 'Member code')}</span><input data-initial-focus type="text" spellCheck="false" value={code} onChange={(e) => { setCode(e.target.value); setError(''); }} required /></label>
    <div className="preset-row">{quickList.map((b) => <button key={b.id} type="button" aria-pressed={code.toUpperCase() === b.code} onClick={() => { setCode(b.code); setError(''); }}>{b.code} · {b.name.split(' ')[0]}</button>)}</div>
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="form-actions"><Button variant="terra" type="submit">{tr(lang, 'হিসাব খুলুন', 'Open borrower')}</Button></div>
  </form>;
}

function FollowUpCaseDrawer({ data, borrower, account, lang, perform, open }) {
  const current = statement(data, borrower);
  const sched = activeSchedule(data, borrower);
  const promises = data.promises?.[borrower.id] ?? [];
  const contacts = data.contacts?.[borrower.id] ?? [];
  const canCollect = account?.role === 'officer' && hasPermission(data, account, 'collectCash');
  const isManagerReview = account?.role === 'manager' || account?.role === 'ngo_admin';
  const brac = borrower.bracAdvisory;

  const [cashAmt, setCashAmt] = useState('');
  const [ptpAmount, setPtpAmount] = useState(current.remaining || borrower.weekly);
  const [ptpDate, setPtpDate] = useState('2026-12-04');
  const [ptpNote, setPtpNote] = useState('');
  const [channel, setChannel] = useState('Visit');
  const [outcome, setOutcome] = useState('');
  const [nextAction, setNextAction] = useState('');

  async function prepareCash(e) {
    e.preventDefault();
    const numeric = Number(cashAmt);
    if (!Number.isSafeInteger(numeric) || numeric <= 0 || numeric > current.remaining) return;
    const ok = await perform({ type: 'saveCashDraft', borrowerId: borrower.id, amount: numeric, actorId: account.id }, `Prepared ${money(numeric)} cash draft.`);
    if (ok) open({ type: 'cashConfirm', id: borrower.id });
  }

  return <div className="detail-stack">
    <div className="detail-profile">
      <Avatar initials={borrower.initials} tone={borrower.tone} />
      <div>
        <b>{borrower.name} ({borrower.code})</b>
        <small>{borrower.area} · {borrower.phone} · {borrower.isFirstTime ? 'Cycle 1 (First-time)' : `Cycle ${borrower.loanCycle} (Repeat)`}</small>
      </div>
    </div>

    <Summary entries={[
      [tr(lang, 'সাপ্তাহিক কিস্তি', 'Weekly Due'), fmtMoney(current.weekly, lang)],
      [tr(lang, 'জমা হয়েছে', 'Paid'), fmtMoney(current.paid, lang)],
      [tr(lang, 'বাকি আছে', 'Remaining'), fmtMoney(current.remaining, lang)],
      [tr(lang, 'চুক্তিভিত্তিক শেষ তারিখ', 'Contractual Due Date'), formatDate(current.originalDue)],
      [tr(lang, 'অবশিষ্ট আসল', 'Outstanding Principal'), fmtMoney(borrower.principalRemaining, lang)],
      [tr(lang, 'পছন্দের যোগাযোগের সময়', 'Preferred Contact Time'), lang === 'bn' ? borrower.preferredWindowBn : borrower.preferredWindow],
    ]} />

    {/* BRAC Dabi AI Loan-Cycle Advisory Preview — shown in Branch Manager / NGO Loan-Review Drawer! */}
    {isManagerReview && brac && (
      <div className={`brac-box ${brac.eligible && brac.tone === 'warn' ? 'brac-box--warn' : ''}`}>
        <div className="brac-box__head">
          <Icon name="shield" size={18} />
          <div>
            <b>{tr(lang, 'BRAC Dabi AI ঋণ-চক্র ঝুঁকি প্রিভিউ (সিমুলেটেড)', 'BRAC Dabi AI Loan-Cycle Risk Preview (Simulated)')}</b>
            <small>{tr(lang, 'মডেল প্রশিক্ষণ ফাইনালিস্ট পর্বে নির্ধারিত · মানবিক পর্যালোচনার সহায়ক', 'Model training planned for finalist build · Supports human manager review')}</small>
          </div>
          <Status tone={brac.tone}>{brac.flag}</Status>
        </div>
        {brac.eligible ? (
          <>
            <p className="brac-box__reason">{brac.reason}</p>
            <small className="muted"><b>{tr(lang, 'পূর্ববর্তী তথ্য (কাল্পনিক):', 'Fictional Prior Repayment Facts:')}</b> {borrower.priorFacts}</small>
          </>
        ) : (
          <>
            <p className="brac-box__reason"><b>Insufficient prior loan history for an AI risk estimate</b></p>
            <small className="muted">{tr(lang, 'এআই ঝুঁকি অনুমানের জন্য পূর্ববর্তী ঋণের পর্যাপ্ত তথ্য নেই। প্রথমবার ঋণগ্রহীতার জন্য প্রচলিত মানবিক যাচাই প্রযোজ্য।', 'First-time borrower (Cycle 1). Standard human loan review applies.')}</small>
          </>
        )}
        <small className="muted">{tr(lang, 'সাপ্তাহিক রিমাইন্ডার ও ভিজিট অগ্রাধিকার শুধুমাত্র পরিশোধের নিয়ম ও সদস্যের পছন্দের সময় ব্যবহার করে', 'Weekly reminders, visit priorities, and contact times use repayment rules and borrower preferences')}</small>
      </div>
    )}

    {current.issue && (
      <div className="detail-flag detail-flag--warn"><Icon name="alert" size={18} /><div><b>{fmtMoney(current.issue.amount, lang)} · {statusLabel(lang, 'needsReview')}</b><p>{current.issue.note || current.issue.reason}</p></div></div>
    )}

    {current.callback && (
      <div className="detail-flag"><Icon name="phone" size={18} /><div><b>{tr(lang, 'গোপন কলব্যাক অনুরোধ', 'Private callback requested')}</b><p>Suggested: {formatDate(current.callback.date)} · Preferred time: {borrower.preferredWindow} · Contractual due date remains {formatDate(current.originalDue)}</p></div></div>
    )}

    {canCollect && current.remaining > 0 && !current.issue && (
      <form className="confirm-block" onSubmit={prepareCash}>
        <b>{tr(lang, 'নগদ আদায় প্রস্তুত করুন', 'Record actual cash (borrower confirmation required)')}</b>
        <div className="inline-form-row inline-form-row--end">
          <label className="field flex-1"><span>{tr(lang, 'প্রাপ্ত নগদ (৳)', 'Actual cash (৳)')}</span><input type="number" min="1" max={current.remaining} value={cashAmt} onChange={(e) => setCashAmt(e.target.value)} required /></label>
          <Button variant="terra" type="submit">{tr(lang, 'নিশ্চিতকরণ', 'Confirm cash')}</Button>
        </div>
      </form>
    )}

    {/* Promise-to-Pay */}
    <div className="subcard">
      <h3>{tr(lang, 'প্রতিশ্রুত পেমেন্ট (Promise-to-Pay)', 'Promise-to-pay')}</h3>
      <small className="muted">Contractual due date ({formatDate(current.originalDue)}) remains visible</small>
      {promises.length > 0 ? (
        <div className="handover-log mt-2">
          {promises.map((p) => {
            const st = promiseStatus(p, current);
            return (
              <div key={p.id} className="handover-log__row">
                <div><b>{fmtMoney(p.amount, lang)} by {formatDate(p.promisedDate)}</b><small>{p.note || 'Agreed promise'} · Contractual due {formatDate(p.originalDueDate)}</small></div>
                <Status tone={st === 'kept' ? 'good' : st === 'missed' ? 'warn' : 'info'}>{statusLabel(lang, st)}</Status>
              </div>
            );
          })}
        </div>
      ) : <p className="muted mt-1">No promises recorded</p>}

      {current.remaining > 0 && account?.role !== 'borrower' && (
        <form className="detail-stack detail-stack--tight mt-2" onSubmit={async (e) => { e.preventDefault(); if (await perform({ type: 'recordPromise', borrowerId: borrower.id, amount: Number(ptpAmount), promisedDate: ptpDate, note: ptpNote, actorId: account?.id ?? 'FO-201' }, 'Promise-to-pay recorded')) setPtpNote(''); }}>
          <div className="inline-2col">
            <label className="field"><span>Agreed amount (৳)</span><input type="number" min="1" value={ptpAmount} onChange={(e) => setPtpAmount(e.target.value)} required /></label>
            <label className="field"><span>Promised date</span><input type="date" min={NEXT_DATE} value={ptpDate} onChange={(e) => setPtpDate(e.target.value)} required /></label>
          </div>
          <label className="field"><span>Note (optional)</span><input type="text" value={ptpNote} onChange={(e) => setPtpNote(e.target.value)} /></label>
          <Button variant="soft-blue" icon="calendar" type="submit">Record promise-to-pay</Button>
        </form>
      )}
    </div>

    {/* Contact Outcome Log */}
    <div className="subcard">
      <h3>{tr(lang, 'পূর্ববর্তী যোগাযোগ', 'Contact history')}</h3>
      {contacts.length > 0 ? (
        <div className="handover-log mt-2">
          {contacts.map((c) => <div key={c.id} className="handover-log__row"><div><b>{c.channel} · {formatDate(c.date)}</b><small>{c.outcome}{c.nextAction ? ` → Next: ${c.nextAction}` : ''}</small></div></div>)}
        </div>
      ) : <p className="muted mt-1">No contacts logged yet</p>}

      {account?.role !== 'borrower' && (
        <form className="detail-stack detail-stack--tight mt-2" onSubmit={async (e) => { e.preventDefault(); if (!outcome.trim()) return; if (await perform({ type: 'recordContact', borrowerId: borrower.id, channel, outcome, nextAction, actorId: account?.id ?? 'FO-201' }, 'Contact outcome saved')) { setOutcome(''); setNextAction(''); } }}>
          <div className="inline-2col">
            <label className="field"><span>Channel</span><select value={channel} onChange={(e) => setChannel(e.target.value)}><option value="Visit">Visit</option><option value="Call">Call</option><option value="SMS">SMS</option></select></label>
            <label className="field"><span>Next action</span><input type="text" placeholder={borrower.preferredWindow} value={nextAction} onChange={(e) => setNextAction(e.target.value)} /></label>
          </div>
          <label className="field"><span>Contact outcome</span><input type="text" value={outcome} onChange={(e) => setOutcome(e.target.value)} required /></label>
          <Button variant="soft-blue" icon="check" type="submit">Save contact outcome</Button>
        </form>
      )}
    </div>

    {current.receipts.length > 0 && (
      <div className="detail-receipts">
        <h3>{tr(lang, 'রসিদসমূহ', 'Receipts')}</h3>
        {current.receipts.map((receipt) => (
          <button key={receipt.id} type="button" className="detail-link" onClick={() => open({ type: 'receipt', receipt })}>
            <Icon name={receipt.method === 'Reversal' ? 'repeat' : 'receipt'} size={16} />
            <span>{receipt.method} · {receipt.id}{receipt.reversedBy ? ' (Reversed)' : ''}</span>
            <b>{receipt.amount < 0 ? `-${fmtMoney(Math.abs(receipt.amount), lang)}` : fmtMoney(receipt.amount, lang)}</b>
          </button>
        ))}
      </div>
    )}
  </div>;
}

function NgoBranchDetailDrawer({ branchId, bizDate, data, lang, open }) {
  const br = branchById(branchId, data);
  const sum = branchSummary(data, branchId, bizDate);
  const dayTx = data.transactions.filter((t) => (t.branchId ?? 'central') === branchId && t.date === bizDate);
  const pendingDrafts = Object.values(data.cashDrafts ?? {}).filter((d) => (d.status === 'pendingConfirm' || d.status === 'queuedOffline') && (byId(d.borrowerId, data)?.branchId ?? 'central') === branchId);

  return <div className="detail-stack">
    <Summary entries={[
      ['Branch', `${br.name} (${br.code})`],
      ['Date', formatDate(bizDate)],
      ['Confirmed repayments', fmtMoney(sum.confirmedTotal, lang)],
      ['Wallet / cash', `${fmtMoney(sum.wallet, lang)} / ${fmtMoney(sum.cash, lang)}`],
      ['Physical cash counted', sum.handed === null ? 'Not counted' : fmtMoney(sum.handed, lang)],
      ['Awaiting verification', fmtMoney(sum.pendingCustody, lang)],
    ]} />

    <div className="subcard">
      <h3>{tr(lang, 'ভিত্তি লেনদেনসমূহ', 'Underlying confirmed payments')} ({dayTx.length})</h3>
      {dayTx.length > 0 ? (
        <div className="handover-log mt-1">
          {dayTx.map((t) => (
            <button key={t.id} type="button" className="detail-link" onClick={() => open({ type: 'receipt', receipt: t })}>
              <Icon name={t.method === 'Cash' ? 'cash' : 'wallet'} size={16} />
              <span>{byId(t.borrowerId, data)?.name} · {t.id} ({t.method})</span>
              <b>{fmtMoney(t.amount, lang)}</b>
            </button>
          ))}
        </div>
      ) : <p className="muted mt-1">No posted payments on {formatDate(bizDate)}</p>}
    </div>

    <div className="subcard">
      <h3>{tr(lang, 'শাখার নগদ গণনাসমূহ', 'Physical Cash Counts')} ({sum.entries.length})</h3>
      {sum.entries.length > 0 ? (
        <div className="handover-log mt-1">
          {sum.entries.map((e) => (
            <div key={e.id} className="handover-log__row"><div><b>{e.seq} ({e.id})</b><small>{e.label}</small></div><strong>+{fmtMoney(e.amount, lang)}</strong></div>
          ))}
        </div>
      ) : <p className="muted mt-1">No physical cash count logged yet</p>}
    </div>

    {pendingDrafts.length > 0 && (
      <div className="subcard">
        <h3>{tr(lang, 'যাচাইয়ের অপেক্ষায় ড্রাফট', 'Cash Awaiting Verification')}</h3>
        <div className="handover-log mt-1">
          {pendingDrafts.map((d) => (
            <div key={d.draftRef} className="handover-log__row"><div><b>{byId(d.borrowerId, data)?.name} · {d.draftRef}</b><small>{d.status}</small></div><strong>{fmtMoney(d.amount, lang)}</strong></div>
          ))}
        </div>
      </div>
    )}

    {sum.closing && (
      <div className="detail-flag detail-flag--good">
        <Icon name="lock" size={18} />
        <div><b>Closed Snapshot {sum.closing.id}</b><p>Signed by {sum.closing.actorName} ({sum.closing.actorId}) at {sum.closing.closedAt}</p></div>
      </div>
    )}
  </div>;
}

function NgoExceptionDetailDrawer({ exceptionId, data, account, lang, perform }) {
  const exc = (data.exceptions ?? []).find((e) => e.id === exceptionId);
  const [note, setNote] = useState(exc?.headOfficeNote || 'Please recount physical cash and record follow-up count or correction.');
  if (!exc) return <p className="muted">Exception not found</p>;
  const br = branchById(exc.branchId, data);

  return <div className="detail-stack">
    <div className={`detail-flag ${exc.status === 'acknowledged' ? 'detail-flag--good' : 'detail-flag--warn'}`}>
      <Icon name={exc.status === 'acknowledged' ? 'check' : 'alert'} size={18} />
      <div><b>{lang === 'bn' ? exc.bnTitle : exc.title}</b><p>{br.name} ({br.code}) · {exc.createdAt}</p></div>
    </div>
    <Summary entries={[
      ['Exception Ref', exc.id],
      ['Related Record', exc.recordRef],
      ['Assigned Manager', `${exc.assignedToName} (${exc.assignedToId})`],
      ['Status', exc.status],
    ]} />
    <p className="muted"><b>Why Flagged:</b> {exc.whyFlagged}</p>
    <p className="muted"><b>Evidence:</b> {exc.evidence}</p>
    {exc.managerUpdate && <div className="detail-flag detail-flag--good"><Icon name="check" size={18} /><div><b>Branch Manager Update</b><p>{exc.managerUpdate}</p></div></div>}

    {exc.status !== 'acknowledged' && (
      <div className="detail-stack detail-stack--tight">
        <label className="field"><span>{tr(lang, 'হেড অফিস নোট / নির্দেশনা', 'Head Office Note / Request')}</span><textarea rows="2" value={note} onChange={(e) => setNote(e.target.value)} /></label>
        <div className="help-actions">
          {(exc.status === 'needs-review' || exc.status === 'assigned') && (
            <Button variant="terra" onClick={() => perform({ type: 'assignException', exceptionId: exc.id, note, actorId: account.id }, `Assigned ${exc.id} to ${exc.assignedToName}`)}>
              {tr(lang, 'ব্যবস্থাপককে দিন', 'Assign & Request Update')}
            </Button>
          )}
          <Button variant="blue" icon="check" onClick={() => perform({ type: 'acknowledgeException', exceptionId: exc.id, note, actorId: account.id }, `Head Office acknowledged ${exc.id}`)}>
            {tr(lang, 'সমাধান স্বীকৃতি', 'Acknowledge')}
          </Button>
        </div>
      </div>
    )}
  </div>;
}

function HandoverForm({ branchId, data, account, lang, perform, close }) {
  const targetBranch = branchId ?? account?.branchId ?? 'central';
  const amounts = branchSummary(data, targetBranch, DEMO_DATE);
  const isFollowUp = amounts.entries.length > 0 && amounts.variance !== null && amounts.variance < 0;
  const suggested = isFollowUp ? Math.abs(amounts.variance) : '';
  const [value, setValue] = useState(suggested);
  const [error, setError] = useState('');

  async function save(e) {
    e.preventDefault();
    const amount = Number(value);
    if (value === '' || !Number.isSafeInteger(amount) || amount < (isFollowUp ? 1 : 0)) {
      setError('Enter a valid whole number amount.');
      return;
    }
    const ok = await perform(
      { type: 'addHandover', branchId: targetBranch, amount, actorId: account?.id ?? 'BM-101' },
      isFollowUp ? `Recorded second count of ${money(amount)}.` : `Recorded branch count of ${money(amount)}.`,
    );
    if (ok) close();
    else setError('Posted cash is required before logging handover.');
  }

  return <form className="detail-stack" onSubmit={save}>
    <Summary entries={[
      ['Expected Cash (Posted)', money(amounts.cash)],
      ['Counted So Far', amounts.handed === null ? '৳0' : money(amounts.handed)],
      ['Pending Custody (Separate)', money(amounts.pendingCustody)],
      ['Wallet Total', money(amounts.wallet)],
    ]} />
    {amounts.entries.length > 0 && (
      <div className="handover-log">
        {amounts.entries.map((entry) => <div key={entry.id} className="handover-log__row"><div><b>{entry.seq} ({entry.id}) · {entry.label}</b></div><strong>+{money(entry.amount)}</strong></div>)}
      </div>
    )}
    {amounts.cash === 0 ? (
      <div className="detail-flag"><Icon name="clock" /><div><b>Awaiting Posted Cash</b><p>Field Officer must confirm cash before branch handover can be counted.</p></div></div>
    ) : (
      <>
        <label className="field">
          <span>{isFollowUp ? tr(lang, 'বাকি দ্বিতীয় গণনা (৳)', 'Second Count / Follow-Up Amount (৳)') : tr(lang, 'শাখায় ভৌত গণনা (৳)', 'Physical Cash Counted at Branch (৳)')}</span>
          <input data-initial-focus type="number" inputMode="numeric" min={isFollowUp ? '1' : '0'} step="1" required value={value} onChange={(e) => { setValue(e.target.value); setError(''); }} placeholder={isFollowUp ? String(suggested) : 'e.g. 180 or 200'} />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-actions"><Button onClick={close}>Cancel</Button><Button variant="terra" icon="check" type="submit">{isFollowUp ? 'Save Second Count' : 'Save Cash Count'}</Button></div>
      </>
    )}
  </form>;
}

function Discrepancy({ branchId, data, account, lang, perform, open }) {
  const targetBranch = branchId ?? account?.branchId ?? 'central';
  const amounts = branchSummary(data, targetBranch, DEMO_DATE);
  const short = amounts.variance !== null && amounts.variance < 0;
  const hoExc = (data.exceptions ?? []).find((e) => e.branchId === targetBranch && e.type === 'shortage');

  return <div className="detail-stack">
    <div className={`detail-flag ${amounts.variance === 0 ? 'detail-flag--good' : 'detail-flag--warn'}`}>
      <Icon name={amounts.variance === 0 ? 'check' : 'alert'} />
      <div><b>{handoverStatus(amounts)}</b><p>{branchById(targetBranch, data).name} · {formatDate(DEMO_DATE)}</p></div>
    </div>
    <Summary entries={[
      ['Expected Posted Cash', money(amounts.cash)],
      ['Physical Counted Cash', amounts.handed === null ? 'Pending' : money(amounts.handed)],
      ['Borrower Receipt Status', 'Valid & Paid in Full'],
    ]} />
    {hoExc?.headOfficeNote && <div className="confirm-block"><b>Head Office Request (NGO-001)</b><p>{hoExc.headOfficeNote}</p></div>}
    <div className="help-actions">
      {amounts.reviewed ? <Status tone="good">Reviewed by Branch</Status> : amounts.variance !== 0 && (
        <Button variant="blue" icon="check" onClick={() => perform({ type: 'reviewHandover', branchId: targetBranch, actorId: account?.id ?? 'BM-101' }, 'Shortage marked reviewed.')}>Mark Reviewed</Button>
      )}
      {short && <Button variant="terra" icon="plus" onClick={() => open({ type: 'handover', branchId: targetBranch })}>Record Remaining {money(Math.abs(amounts.variance))} (2nd Count)</Button>}
    </div>
  </div>;
}

function ReviewIssue({ borrower, data, account, lang, perform, open }) {
  const issue = data.issues?.[borrower.id];
  if (!issue) return <p className="muted">No payment dispute on file.</p>;
  const linkedTx = issue.receiptId ? data.transactions.find((t) => t.id === issue.receiptId) : null;
  const resolved = issue.status === 'resolved';

  return <div className="detail-stack">
    <div className={`detail-flag ${resolved ? 'detail-flag--good' : 'detail-flag--warn'}`}><Icon name={resolved ? 'check' : 'alert'} /><div><b>{resolved ? 'Resolved' : 'Needs review'} · {issue.id}</b><p>{issue.reason}</p></div></div>
    <Summary entries={[['Borrower', `${borrower.name} (${borrower.code})`], ['Disputed Amount', money(issue.amount)], ['Linked Entry', issue.receiptId ?? 'None'], ['Current Balance', money(statement(data, borrower).remaining)]]} />
    {issue.note && <div className="confirm-block"><b>Borrower Note</b><p>{issue.note}</p></div>}
    {issue.resolution && <div className="detail-flag detail-flag--good"><Icon name="check" /><div><b>Resolution</b><p>{issue.resolution}</p></div></div>}
    {!resolved && (
      <div className="help-actions">
        {linkedTx && !linkedTx.reversedBy && <Button variant="terra" icon="repeat" onClick={() => open({ type: 'proposeReversal', receipt: linkedTx })}>Propose Linked Reversal</Button>}
        {issue.status === 'needs-review' && <Button variant="soft-blue" onClick={() => perform({ type: 'reviewIssue', id: borrower.id, actorId: account?.id ?? 'BM-101' }, 'Marked under review.')}>Mark Under Review</Button>}
      </div>
    )}
  </div>;
}

function FlagReview({ flagId, data, account, perform }) {
  const flag = (data.exceptions ?? []).find((d) => d.id === flagId);
  const [note, setNote] = useState('');
  if (!flag) return <p className="muted">Exception not found.</p>;
  const canReview = hasPermission(data, account, 'reviewDiscrepancy');

  return <div className="detail-stack">
    <div className={`detail-flag ${flag.status === 'acknowledged' ? 'detail-flag--good' : 'detail-flag--warn'}`}><Icon name={flag.status === 'acknowledged' ? 'check' : 'alert'} /><div><b>{flag.title}</b><p>{flag.evidence}</p></div></div>
    <p className="muted">{flag.whyFlagged}</p>
    {flag.managerUpdate && <div className="detail-flag detail-flag--good"><Icon name="check" /><div><b>Branch Update</b><p>{flag.managerUpdate}</p></div></div>}
    {flag.status !== 'acknowledged' && canReview && (
      <form className="detail-stack" onSubmit={(e) => { e.preventDefault(); perform({ type: 'resolveDiscrepancy', id: flag.id, resolution: note || 'Verified with officer & borrower.', actorId: account?.id ?? 'BM-101' }, `Recorded update on ${flag.id}`); }}>
        <label className="field"><span>Branch resolution note</span><input data-initial-focus type="text" value={note} onChange={(e) => setNote(e.target.value)} /></label>
        <div className="form-actions"><Button variant="blue" icon="check" type="submit">Record branch update</Button></div>
      </form>
    )}
  </div>;
}

function ProposeReversalModal({ receipt, data, account, perform, close, go }) {
  const borrower = byId(receipt.borrowerId, data);
  const [reason, setReason] = useState('Borrower disputed duplicate/erroneous wallet posting; verified against member statement.');
  const proposerId = data.actingReviewerId || account?.id || 'BM-101';

  return <form className="detail-stack" onSubmit={async (e) => { e.preventDefault(); if (await perform({ type: 'proposeReversal', receiptId: receipt.id, reason, actorId: proposerId }, `Reversal proposed by ${proposerId}.`)) { close(); go('manager/approvals'); } }}>
    <div className="diff-grid">
      <div className="diff-box"><span className="diff-box__tag">Original Transaction</span><b>{receipt.id} · {money(receipt.amount)}</b><p>{borrower?.name} · {receipt.method}</p></div>
      <div className="diff-box diff-box--proposed"><span className="diff-box__tag">Linked Correction</span><b>-{money(receipt.amount)}</b><p>Original {receipt.id} remains visible; linked reversal updates balance.</p></div>
    </div>
    <label className="field"><span>Reason</span><textarea data-initial-focus rows="3" required value={reason} onChange={(e) => setReason(e.target.value)} /></label>
    <div className="form-actions"><Button onClick={close}>Cancel</Button><Button variant="terra" icon="repeat" type="submit">Submit Proposal ({proposerId})</Button></div>
  </form>;
}

function ReportIssue({ borrower, data, perform, close }) {
  const current = statement(data, borrower);
  const [amount, setAmount] = useState(borrower.issueAmount ?? (current.remaining || borrower.weekly));
  const [reason, setReason] = useState('Missing payment');
  const [note, setNote] = useState('');
  return <form className="detail-stack" onSubmit={async (e) => { e.preventDefault(); if (await perform({ type: 'reportIssue', id: borrower.id, reason, amount: Number(amount), note }, 'Dispute submitted to branch.')) close(); }}>
    <label className="field"><span>Issue Type</span><select value={reason} onChange={(e) => setReason(e.target.value)}><option value="Missing payment">Missing payment</option><option value="Incorrect entry">Incorrect entry</option></select></label>
    <label className="field"><span>Disputed Amount (৳)</span><input data-initial-focus type="number" min="1" max={borrower.weekly} required value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
    <label className="field"><span>Details (optional)</span><textarea rows="3" value={note} onChange={(e) => setNote(e.target.value)} /></label>
    <div className="form-actions"><Button onClick={close}>Cancel</Button><Button variant="terra" type="submit">Submit Dispute</Button></div>
  </form>;
}

function CallbackForm({ data, borrower, perform, close }) {
  const current = statement(data, borrower);
  const [date, setDate] = useState('2026-12-03');
  const [note, setNote] = useState('');
  return <form className="detail-stack" onSubmit={async (e) => { e.preventDefault(); if (await perform({ type: 'requestCallback', id: borrower.id, date, note }, 'Private callback requested.')) close(); }}>
    <Summary entries={[['Contractual Due Date', formatDate(current.originalDue)], ['Remaining', money(current.remaining)]]} />
    <p className="bn-note">A callback date is a follow-up record only. Your contractual due date ({formatDate(current.originalDue)}) remains unchanged.</p>
    <label className="field"><span>Suggested Date</span><input data-initial-focus type="date" required min={NEXT_DATE} value={date} onChange={(e) => setDate(e.target.value)} /></label>
    <label className="field"><span>Private Note (optional)</span><input type="text" value={note} onChange={(e) => setNote(e.target.value)} /></label>
    <div className="form-actions"><Button onClick={close}>Cancel</Button><Button variant="blue" icon="phone" type="submit">Request Callback</Button></div>
  </form>;
}

function RescheduleRequestForm({ data, borrower, account, perform, close }) {
  const current = statement(data, borrower);
  const [weekly, setWeekly] = useState(Math.max(200, current.weekly - 100));
  const [dueDate, setDueDate] = useState('2026-12-07');
  const [reason, setReason] = useState('');
  return <form className="detail-stack" onSubmit={async (e) => { e.preventDefault(); if (await perform({ type: 'proposeReschedule', borrowerId: borrower.id, weekly: Number(weekly), dueDate, reason, actorId: account?.id ?? borrower.code }, 'Rescheduling request submitted for independent approval.')) close(); }}>
    <Summary entries={[['Current Weekly', money(current.weekly)], ['Contractual Due Date', formatDate(current.originalDue)]]} />
    <p className="bn-note">An approved reschedule creates a new schedule version while keeping the earlier version in history.</p>
    <div className="inline-2col">
      <label className="field"><span>Proposed Weekly (৳)</span><input data-initial-focus type="number" min="100" step="50" required value={weekly} onChange={(e) => setWeekly(e.target.value)} /></label>
      <label className="field"><span>Proposed Start Date</span><input type="date" min={NEXT_DATE} required value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></label>
    </div>
    <label className="field"><span>Reason</span><textarea rows="3" required value={reason} onChange={(e) => setReason(e.target.value)} /></label>
    <div className="form-actions"><Button onClick={close}>Cancel</Button><Button variant="blue" icon="calendar" type="submit">Submit Request</Button></div>
  </form>;
}

function ResetModal({ account, lang, perform, close, go }) {
  return <div className="detail-stack">
    <p className="muted">{tr(lang, 'সব ডেমো তথ্য শুরুর অবস্থায় ফিরবে: আমিনার ৳৫০০ বাকি, কোনো পেমেন্ট হয়নি।', 'All demo data goes back to the start: Amina owes ৳500 and nothing has been paid.')}</p>
    <p className="muted">{tr(lang, 'অথবা “নগদ হস্তান্তরে” থেকে শুরু করুন: ওয়ালেট ৳৩০০ ও নগদ ৳২০০ পোস্ট হয়েছে, শাখা হস্তান্তর বাকি।', 'Or start “At cash handover”: the ৳300 wallet and ৳200 cash are posted and the branch handover is next.')}</p>
    <div className="form-actions">
      <Button onClick={close}>{tr(lang, 'বাতিল', 'Cancel')}</Button>
      {[
        ['at-handover', 'soft-blue', tr(lang, 'নগদ হস্তান্তরে', 'At cash handover'), tr(lang, 'ডেমো নগদ হস্তান্তর ধাপে সেট হয়েছে।', 'Demo set to the cash handover step.')],
        ['before-repayment', 'terra', tr(lang, 'পরিশোধের আগে', 'Before repayment'), tr(lang, 'ডেমো শুরুর অবস্থায় ফিরেছে।', 'Demo reset to the start.')],
      ].map(([scenario, variant, label, msg]) => (
        <Button
          key={scenario}
          variant={variant}
          icon="refresh"
          onClick={async () => {
            await perform({ type: 'reset', scenario }, msg);
            close();
            if (account) go(account.homeRoute);
          }}
        >
          {label}
        </Button>
      ))}
    </div>
  </div>;
}

function Finder({ data, account, lang, open, go }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const needle = query.trim().toLowerCase();

  let entries = [];
  if (account.role === 'ngo_admin') {
    entries = [
      { key: 'n-ov', icon: 'home', name: 'NGO Overview', summary: 'All branches daily summary', action: () => go('ngo-admin') },
      { key: 'n-br', icon: 'card', name: 'Branches', summary: 'Add, edit, archive branches', action: () => go('ngo-admin/branches') },
      { key: 'n-st', icon: 'users', name: 'Staff & Access', summary: 'Invite, assign, deactivate managers', action: () => go('ngo-admin/staff') },
      { key: 'n-rl', icon: 'sliders', name: 'Follow-Up Rules', summary: 'Organization defaults & overrides', action: () => go('ngo-admin/rules') },
      { key: 'n-ex', icon: 'alert', name: 'Exceptions', summary: 'Assign shortages & acknowledge', action: () => go('ngo-admin/exceptions') },
      { key: 'n-rp', icon: 'chart', name: 'Reports & PAR30', summary: 'NGO combined PAR30 & export', action: () => go('ngo-admin/reports') },
      { key: 'n-au', icon: 'book', name: 'Audit History', summary: 'Read-only audit ledger', action: () => go('ngo-admin/audit') },
      ...allBranches(data).map((b) => ({ key: `br-${b.id}`, icon: 'home', name: `${b.name} (${b.code})`, summary: b.location, action: () => open({ type: 'ngoBranchDetail', id: b.id, date: DEMO_DATE }) })),
    ];
  } else if (account.role === 'manager') {
    const myBranchId = account.branchId ?? 'central';
    const scoped = allBorrowers(data).filter((b) => b.branchId === myBranchId);
    entries = [
      { key: 'm-ov', icon: 'home', name: 'Overview', summary: `${branchById(myBranchId, data).name} dashboard`, action: () => go('manager') },
      { key: 'm-ho', icon: 'card', name: 'Handover & Close', summary: 'Branch cash count & day close', action: () => go('manager/handover') },
      { key: 'm-cs', icon: 'alert', name: 'Review & Exceptions', summary: 'Branch shortages & disputes', action: () => go('manager/cases') },
      { key: 'm-ap', icon: 'shield', name: 'Approvals & Audit', summary: 'Independent reversals & rescheduling', action: () => go('manager/approvals') },
      { key: 'm-pr', icon: 'chart', name: 'Branch PAR30', summary: 'Portfolio at Risk', action: () => go('manager/par') },
      ...scoped.map((b) => ({ key: b.id, icon: 'users', name: b.name, summary: `${b.code} · ${b.area}`, action: () => open({ type: 'followUpCase', id: b.id }) })),
      ...recentPayments(data, myBranchId).slice(0, 6).map((r) => ({ key: r.id, icon: 'receipt', name: r.id, summary: `${r.method} · ${byId(r.borrowerId, data)?.name} · ${money(r.amount)}`, action: () => open({ type: 'receipt', receipt: r }) })),
    ];
  } else if (account.role === 'officer') {
    const scoped = allBorrowers(data).filter((b) => b.officerId === account.id);
    entries = [
      { key: 'o-sh', icon: 'nodes', name: 'Shomiti Sheet', summary: 'Today’s collections', action: () => go('officer') },
      { key: 'o-ob', icon: 'upload', name: 'Offline Outbox', summary: 'Pending custody & sync', action: () => go('officer/outbox') },
      { key: 'o-fu', icon: 'phone', name: 'Follow-Up Queue', summary: 'Promises & callbacks', action: () => go('officer/followup') },
      { key: 'o-sf', icon: 'cash', name: 'My Cash Shift', summary: 'Posted vs custody', action: () => go('officer/shift') },
      ...scoped.map((b) => ({ key: b.id, icon: 'users', name: b.name, summary: `${b.code} · ${b.area}`, action: () => open({ type: 'followUpCase', id: b.id }) })),
    ];
  } else {
    const me = byId(account.borrowerId, data);
    entries = [
      { key: 'b-h', icon: 'home', name: 'My Installment', summary: me.code, action: () => go('borrower') },
      { key: 'b-p', icon: 'book', name: 'Passbook & Schedule', summary: 'Receipts & schedule', action: () => go('borrower/passbook') },
      { key: 'b-hl', icon: 'help', name: 'Payment Help', summary: 'Dispute, callback, reschedule', action: () => go('borrower/help') },
      ...borrowerHistory(data, me).map((r) => ({ key: r.id, icon: 'receipt', name: r.id, summary: `${r.method} · ${money(r.amount)}`, action: () => open({ type: 'receipt', receipt: r }) })),
    ];
  }

  const shown = entries.filter((e) => `${e.name} ${e.summary}`.toLowerCase().includes(needle)).slice(0, 7);

  return <form onSubmit={(e) => { e.preventDefault(); shown[active]?.action(); }}>
    <label className="finder-input"><Icon name="search" size={18} /><input data-initial-focus placeholder={tr(lang, 'রেকর্ড খুঁজুন', 'Search records', lang === 'en' ? 'en' : 'bn')} value={query} onChange={(e) => { setQuery(e.target.value); setActive(0); }} /></label>
    <div className="finder-results" role="listbox">
      {shown.map((entry, idx) => (
        <button key={entry.key} type="button" role="option" aria-selected={active === idx} onPointerMove={() => setActive(idx)} onClick={entry.action}>
          <span className="feed-icon"><Icon name={entry.icon} size={16} /></span><span><b>{entry.name}</b><small>{entry.summary}</small></span>
        </button>
      ))}
    </div>
    {!shown.length && <p className="empty">No matching record in your scope</p>}
  </form>;
}

function NotificationsPanel({ data, account, lang, open, go }) {
  if (account.role === 'borrower') {
    const me = byId(account.borrowerId, data);
    const current = statement(data, me);
    const cashReceipt = current.receipts.find((r) => r.method === 'Cash' && !r.reversedBy);
    const pendingDraft = current.draft && current.draft.status === 'pendingConfirm' ? current.draft : null;
    if (!cashReceipt && !pendingDraft && !current.issue) return <p className="empty">No new notifications</p>;
    return <div className="detail-stack">
      {pendingDraft && <div className="detail-flag detail-flag--warn"><Icon name="sms" size={18} /><div><b>Confirm {fmtMoney(pendingDraft.amount, lang)} Cash</b><p>Code: {pendingDraft.code}</p><Button variant="terra" className="mt-1" onClick={() => open({ type: 'cashConfirm', id: me.id })}>Confirm</Button></div></div>}
      {cashReceipt && <><NotificationCopy reference={cashReceipt.id} amount={cashReceipt.amount} lang={lang} /><Button variant="blue" icon="receipt" onClick={() => open({ type: 'noticeReceipt', receipt: cashReceipt })}>Open Receipt</Button></>}
    </div>;
  }

  const scope = account.role === 'ngo_admin' ? 'all' : (account.branchId ?? 'central');
  const openExcs = (data.exceptions ?? []).filter((e) => (scope === 'all' || e.branchId === scope) && e.status !== 'acknowledged');
  return <div className="detail-stack">
    {openExcs.length > 0 ? openExcs.map((e) => (
      <div key={e.id} className="detail-flag detail-flag--warn"><Icon name="alert" size={18} /><div><b>{e.title}</b><p>{e.evidence} · {e.status}</p></div></div>
    )) : <p className="empty">All clear in your scope</p>}
    {account.role === 'ngo_admin' && <Button variant="blue" onClick={() => go('ngo-admin/exceptions')}>Open NGO Exceptions</Button>}
    {account.role === 'manager' && <Button variant="blue" onClick={() => go('manager/cases')}>Open Branch Cases</Button>}
  </div>;
}

export function Dialogs({ overlay, data, account, lang, close, open, go, perform, navItems, theme, toggleTheme, onSignOut }) {
  if (!overlay) return null;
  const { type, receipt, id, branchId, date } = overlay;
  const borrower = id ? byId(id, data) : null;
  let config;

  // Scope enforcement for direct drawer opens
  if (borrower && account?.role === 'borrower' && borrower.id !== account.borrowerId) return null;
  if (borrower && account?.role === 'officer' && borrower.officerId !== account.id) return null;
  if (borrower && account?.role === 'manager' && borrower.branchId !== (account.branchId ?? 'central')) return null;

  switch (type) {
    case 'receipt':
    case 'noticeReceipt':
      config = [tr(lang, 'পেমেন্ট রসিদ', 'Payment receipt'), receipt.id, 'drawer', () => <FullReceipt receipt={receipt} data={data} account={account} lang={lang} open={open} />];
      break;
    case 'walletPay':
      config = [tr(lang, 'অনলাইনে পরিশোধ (সিমুলেটেড)', 'Pay digitally (simulated)'), `${borrower.name} · ${borrower.code}`, 'modal', (dismiss) => <WalletPayForm data={data} borrower={borrower} lang={lang} perform={perform} close={dismiss} />];
      break;
    case 'cashConfirm':
      config = [tr(lang, 'নগদ নিশ্চিতকরণ', 'Borrower cash confirmation'), `${borrower.name} · ${borrower.code}`, 'drawer', () => <CashConfirmDrawer data={data} borrower={borrower} account={account} lang={lang} perform={perform} open={open} />];
      break;
    case 'cashQr':
      config = [tr(lang, 'নগদ QR ও আইডি', 'Cash collection QR & code'), `${borrower.name} · ${borrower.code}`, 'drawer', () => <CashQrView data={data} borrower={borrower} lang={lang} />];
      break;
    case 'memberLookup':
      config = [tr(lang, 'QR / সদস্য কোড', 'QR / member code lookup'), 'Assigned Shomitis', 'drawer', () => <MemberLookupView data={data} account={account} lang={lang} open={open} />];
      break;
    case 'followUpCase':
    case 'officerRecord':
      config = [account?.role === 'manager' ? tr(lang, 'ঋণ পর্যালোচনা (BRAC Dabi প্রিভিউ)', 'Loan review') : tr(lang, 'সদস্য ও ফলো-আপ বিবরণ', 'Member and follow-up'), `${borrower.name} · ${borrower.code}`, 'drawer', () => <FollowUpCaseDrawer data={data} borrower={borrower} account={account} lang={lang} perform={perform} open={open} />];
      break;
    case 'ngoBranchDetail':
      config = [tr(lang, 'শাখার বিস্তারিত রেকর্ড', 'Branch underlying records'), `${branchById(id, data).name} · ${formatDate(date || DEMO_DATE)}`, 'drawer', () => <NgoBranchDetailDrawer branchId={id} bizDate={date || DEMO_DATE} data={data} lang={lang} open={open} />];
      break;
    case 'ngoExceptionDetail':
      config = [tr(lang, 'ব্যতিক্রম পর্যালোচনা (হেড অফিস)', 'Head office exception'), id, 'drawer', () => <NgoExceptionDetailDrawer exceptionId={id} data={data} account={account} lang={lang} perform={perform} />];
      break;
    case 'handover':
      config = [tr(lang, 'নগদ হস্তান্তর গণনা', 'Branch physical cash count'), branchById(branchId ?? account?.branchId ?? 'central', data).name, 'drawer', (dismiss) => <HandoverForm branchId={branchId} data={data} account={account} lang={lang} perform={perform} close={dismiss} />];
      break;
    case 'discrepancy':
      config = [tr(lang, 'নগদ ঘাটতি পর্যালোচনা', 'Review cash shortage'), branchById(branchId ?? account?.branchId ?? 'central', data).name, 'drawer', () => <Discrepancy branchId={branchId} data={data} account={account} lang={lang} perform={perform} open={open} />];
      break;
    case 'issueReport':
      config = [tr(lang, 'হিসাবে সমস্যা জানান', 'Report payment dispute'), borrower.name, 'modal', (dismiss) => <ReportIssue borrower={borrower} data={data} perform={perform} close={dismiss} />];
      break;
    case 'issueReview':
      config = [tr(lang, 'সদস্যের বিরোধ পর্যালোচনা', 'Review borrower dispute'), `${borrower.name} · ${borrower.code}`, 'drawer', () => <ReviewIssue borrower={borrower} data={data} account={account} lang={lang} perform={perform} open={open} />];
      break;
    case 'flagReview':
      config = [tr(lang, 'ব্যতিক্রম পর্যালোচনা', 'Review branch exception'), id, 'drawer', () => <FlagReview flagId={id} data={data} account={account} perform={perform} />];
      break;
    case 'proposeReversal':
      config = [tr(lang, 'সংশোধনী (Reversal) প্রস্তাব', 'Propose linked reversal'), `Ref ${receipt.id}`, 'modal', (dismiss) => <ProposeReversalModal receipt={receipt} data={data} account={account} perform={perform} close={dismiss} go={go} />];
      break;
    case 'callback':
      config = [tr(lang, 'গোপন কলব্যাক অনুরোধ', 'Request private callback'), borrower.name, 'modal', (dismiss) => <CallbackForm borrower={borrower} data={data} perform={perform} close={dismiss} />];
      break;
    case 'rescheduleRequest':
      config = [tr(lang, 'নতুন কিস্তি সূচি অনুরোধ', 'Request rescheduling'), `${borrower.name} · ${borrower.code}`, 'modal', (dismiss) => <RescheduleRequestForm data={data} borrower={borrower} account={account} perform={perform} close={dismiss} />];
      break;
    case 'callbackReview': {
      const request = data.callbacks?.[id];
      config = ['Private callback request', borrower.name, 'drawer', () => request ? <Summary entries={[['Status', 'Pending'], ['Contractual due date', formatDate(borrower.due)], ['Suggested date', formatDate(request.date)], ['Preferred window', borrower.preferredWindow]]} /> : <p className="muted">Cleared.</p>];
      break;
    }
    case 'chart':
      config = [overlay.label, formatDate(overlay.period.date.toISOString().slice(0, 10)), 'drawer', () => <Summary entries={[['Total collected', fmtMoney(overlay.period.total, lang)], ['Wallet', fmtMoney(overlay.period.wallet, lang)], ['Cash', fmtMoney(overlay.period.cash, lang)]]} />];
      break;
    case 'notifications':
      config = [tr(lang, 'বার্তা ও বিজ্ঞপ্তি', 'Notifications'), account ? `${account.name} · ${account.id}` : 'Alerts', 'drawer', () => <NotificationsPanel data={data} account={account} lang={lang} open={open} go={go} />];
      break;
    case 'finder':
      config = [tr(lang, 'অনুসন্ধান', 'Search'), undefined, 'finder', () => <Finder data={data} account={account} lang={lang} open={open} go={go} />];
      break;
    case 'more':
      config = [account.name, `${account.roleLabel} · ${account.id}`, 'drawer', () => <div className="more-links">
        {navItems.map((item) => <Button key={item.route ?? item.en} icon={item.icon} onClick={() => item.route ? go(item.route) : item.action === 'signOut' ? onSignOut() : open({ type: item.dialog })}>{tr(lang, item.bn, item.en)}</Button>)}
      </div>];
      break;
    case 'settings':
      config = [tr(lang, 'অ্যাকাউন্ট ও পছন্দ', 'Account and preferences'), account ? `${account.name} · ${account.id}` : 'Ashshash', 'drawer', () => <div className="detail-stack">
        {account && <div className="detail-profile"><Avatar initials={account.initials} tone={account.tone} /><div><b>{account.name}</b><small>{account.roleLabel} · {account.detail}</small></div></div>}
        <Button icon={theme === 'dark' ? 'sun' : 'moon'} onClick={(e) => toggleTheme(e.currentTarget)}>{theme === 'dark' ? tr(lang, 'লাইট থিম', 'Light theme') : tr(lang, 'ডার্ক থিম', 'Dark theme')}</Button>
        <Button icon="refresh" onClick={() => open({ type: 'reset' })}>{tr(lang, 'ডেমো রিসেট', 'Reset demo')}</Button>
        {account && <Button variant="terra" icon="logout" onClick={onSignOut}>{tr(lang, 'লগআউট', 'Sign out')}</Button>}
      </div>];
      break;
    case 'reset':
      config = [tr(lang, 'ডেমো রিসেট করুন', 'Reset demo'), undefined, 'modal', (dismiss) => <ResetModal data={data} account={account} lang={lang} perform={perform} close={dismiss} go={go} />];
      break;
    default:
      return null;
  }

  const [title, subtitle, kind, content] = config;
  return <Layer key={`${type}:${receipt?.id ?? id ?? branchId ?? ''}`} title={title} subtitle={subtitle} kind={kind} onClose={close}>{content}</Layer>;
}
