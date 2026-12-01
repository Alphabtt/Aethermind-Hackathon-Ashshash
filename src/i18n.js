const LANG_KEY = 'ashshash:lang-v2'; // v2: everyone starts in Bangla + English
const VALID_LANGS = ['bn', 'bi', 'en'];
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

export function bnDigits(value) {
  return String(value ?? '').replace(/\d/g, (digit) => BN_DIGITS[digit]);
}

export function fmtMoney(amount, lang = 'bi') {
  const formatted = `৳${Number(amount ?? 0).toLocaleString('en-IN')}`;
  return lang === 'bn' ? bnDigits(formatted) : formatted;
}

export function readLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    return VALID_LANGS.includes(saved) ? saved : 'bi';
  } catch {
    return 'bi';
  }
}

let currentLang = typeof window !== 'undefined' ? readLang() : 'bi';
const langListeners = new Set();

export function getLang() {
  return currentLang;
}

export function setLang(next) {
  if (!VALID_LANGS.includes(next) || next === currentLang) return;
  currentLang = next;
  if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('embed') === '1') { langListeners.forEach((listener) => listener()); return; }
  try { localStorage.setItem(LANG_KEY, next); } catch { /* Session language active. */ }
  langListeners.forEach((listener) => listener());
}

export function subscribeLang(listener) {
  langListeners.add(listener);
  return () => langListeners.delete(listener);
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === LANG_KEY || event.key === null) {
      const next = readLang();
      if (next !== currentLang) {
        currentLang = next;
        langListeners.forEach((listener) => listener());
      }
    }
  });
}

export function tr(lang, bn, en, mode = 'pair') {
  if (lang === 'bn') return bn;
  if (lang === 'en') return en;
  if (mode === 'bn') return bn;
  if (mode === 'en') return en;
  if (!bn) return en;
  if (!en || bn === en) return bn;
  return `${bn} · ${en}`;
}

export function statusLabel(lang, key) {
  const map = {
    paid: ['পরিশোধিত', 'Paid in full'],
    noCollection: ['আদায়ের প্রয়োজন নেই', 'No collection needed'],
    due: ['কিস্তি বাকি', 'Payment due'],
    partial: ['আংশিক জমা', 'Partial'],
    overdue: ['বকেয়া', 'Overdue'],
    pendingConfirm: ['নিশ্চিতকরণ বাকি', 'Pending confirmation'],
    queuedOffline: ['অফলাইন আউটবক্সে জমা', 'Queued offline'],
    needsReview: ['যাচাই প্রয়োজন', 'Needs review'],
    assigned: ['ব্যবস্থাপকের কাছে ন্যস্ত', 'Assigned to manager'],
    managerUpdated: ['ব্যবস্থাপক আপডেট দিয়েছেন', 'Manager updated'],
    acknowledged: ['হেড অফিস স্বীকৃত', 'Acknowledged'],
    underReview: ['যাচাই চলছে', 'Under review'],
    resolved: ['সমাধান হয়েছে', 'Resolved'],
    approved: ['অনুমোদিত', 'Approved'],
    rejected: ['বাতিল হয়েছে', 'Rejected'],
    pendingApproval: ['অনুমোদনের অপেক্ষায়', 'Pending approval'],
    reversed: ['সংশোধিত (মূল রসিদ সংরক্ষিত)', 'Reversed (original preserved)'],
    valid: ['বৈধ রসিদ', 'Valid receipt'],
    handoverPending: ['হস্তান্তর বাকি', 'Handover pending'],
    handoverMatched: ['হিসাব মিলেছে', 'Handover matched'],
    open: ['খোলা', 'Open'],
    partlyMet: ['আংশিক পূরণ', 'Partly met'],
    kept: ['রক্ষা হয়েছে', 'Kept'],
    missed: ['ভঙ্গ হয়েছে', 'Missed'],
    closed: ['দিন বন্ধ সম্পন্ন', 'Closed'],
    active: ['সক্রিয়', 'Active'],
    archived: ['আর্কাইভকৃত', 'Archived'],
    inactive: ['নিষ্ক্রিয়', 'Inactive'],
  };
  const pair = map[key];
  if (!pair) return key;
  return tr(lang, pair[0], pair[1]);
}
