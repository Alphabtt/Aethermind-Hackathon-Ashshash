import { SAMPLE_IMPORT_ROWS, validateImportRows } from './export.js';

export const NGO_ID = 'ashshash-ngo';
export const NGO_NAME = 'Ashshash Microfinance NGO';
export const NGO_NAME_BN = 'আশ্বাস ক্ষুদ্রঋণ সংস্থা';

export const DEMO_DATE = '2026-11-30';
export const PRIOR_DATE = '2026-11-29';
export const NEXT_DATE = '2026-12-01';
export const PRIMARY_ID = 'amina';
export const NGO_ADMIN_NAME = 'Dr. Sabina Yasmin';
export const MANAGER = 'Farhana Rahman';
export const CHECKER = 'Rafiqul Islam';
export const RIVER_MANAGER = 'Mahmudul Hasan';
export const OFFICER = 'Jamal Hossain';
export const BRANCH_ID = 'central';
export const BRANCH_NAME = 'Central Branch';
export const WALLET_REF_AMINA = 'W-J6MT';
export const CASH_REF_AMINA = 'C-K7Q4';

const KEY = 'ashshash:round-1-v4';
const SESSION_KEY = 'ashshash:session-v4';
// Story frames (?embed=1) run on a private in-memory ledger and never touch the visitor's saved demo.
export const EMBED = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('embed') === '1';
const OPAQUE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function opaqueRef(prefix, seedText) {
  let h = 2166136261;
  const text = String(seedText);
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let code = '';
  let n = h >>> 0;
  for (let i = 0; i < 4; i++) {
    code += OPAQUE_ALPHABET[n % OPAQUE_ALPHABET.length];
    n = Math.floor(n / OPAQUE_ALPHABET.length) + ((h >>> (i * 5)) & 31);
  }
  return `${prefix}-${code}`;
}

function demoCodeFromSeed(seedText) {
  let h = 5381;
  for (let i = 0; i < seedText.length; i++) h = ((h << 5) + h) ^ seedText.charCodeAt(i);
  return String(1000 + (Math.abs(h) % 9000));
}

export const defaultBranches = [
  { id: 'central', ngoId: NGO_ID, code: 'BR-01', name: 'Central Branch', bn: 'কেন্দ্রীয় শাখা', location: 'Dhaka Central · North Market', status: 'active' },
  { id: 'river', ngoId: NGO_ID, code: 'BR-02', name: 'River Branch', bn: 'নদী শাখা', location: 'Narayanganj · Riverfront', status: 'active' },
];

export const shomitis = [
  { id: 'central-market-shomiti', name: 'Central Market Shomiti', bn: 'কেন্দ্রীয় বাজার সমিতি', branchId: 'central', meetingDay: 'Monday · সোমবার', officerId: 'FO-201' },
  { id: 'station-road-shomiti', name: 'Station Road Shomiti', bn: 'স্টেশন রোড সমিতি', branchId: 'central', meetingDay: 'Monday · সোমবার', officerId: 'FO-201' },
  { id: 'river-ghat-shomiti', name: 'River Ghat Shomiti', bn: 'নদীঘাট সমিতি', branchId: 'river', meetingDay: 'Monday · সোমবার', officerId: 'FO-202' },
];

const tx = (id, borrowerId, amount, date, method, extra = {}) => ({
  id,
  borrowerId,
  amount,
  date,
  method, // 'Mobile wallet' | 'Cash' | 'Reversal'
  installmentNo: extra.installmentNo ?? 8,
  branchId: extra.branchId ?? 'central',
  actorId: extra.actorId ?? (method === 'Cash' ? 'FO-201' : borrowerId),
  status: extra.status ?? 'posted', // 'posted' | 'reversed'
  reversedBy: extra.reversedBy ?? null,
  reversalOf: extra.reversalOf ?? null,
  note: extra.note ?? '',
  postCloseOf: extra.postCloseOf ?? null,
});

function buildSchedule(dueDate, weekly, currentNo = 8, paidPrior = 7) {
  const base = new Date(`${dueDate}T00:00:00Z`);
  return Array.from({ length: 10 }, (_, idx) => {
    const no = idx + 1;
    const d = new Date(base);
    d.setUTCDate(d.getUTCDate() + (no - currentNo) * 7);
    return { no, dueDate: d.toISOString().slice(0, 10), amount: weekly, priorPaid: no <= paidPrior };
  });
}

export const baseBorrowers = [
  {
    id: PRIMARY_ID,
    name: 'Amina Akter',
    bnName: 'আমিনা আক্তার',
    initials: 'AA',
    code: 'MF-1042',
    branchId: 'central',
    shomitiId: 'central-market-shomiti',
    area: 'Central Market Shomiti',
    officerId: 'FO-201',
    tone: 'terra',
    phone: '01711-000142',
    weekly: 500,
    principalTotal: 11000,
    principalRemaining: 7500,
    due: DEMO_DATE,
    oldestUnpaidDue: DEMO_DATE,
    installmentNo: 8,
    loanCycle: 2,
    isFirstTime: false,
    priorFacts: 'Cycle 1 completed cleanly (10/10 installments paid on time; 0 overdue days).',
    bracAdvisory: { eligible: true, flag: 'Low Cycle Risk', tone: 'good', reason: 'Repeat borrower (Cycle 2): prior cycle had 100% on-time repayment and 0 missed promises.' },
    preferredWindow: '10:00 AM – 12:00 PM',
    preferredWindowBn: 'সকাল ১০:০০ – দুপুর ১২:০০',
    baseSchedule: buildSchedule(DEMO_DATE, 500, 8, 7),
  },
  {
    id: 'salma',
    name: 'Salma Begum',
    bnName: 'সালমা বেগম',
    initials: 'SB',
    code: 'MF-1048',
    branchId: 'central',
    shomitiId: 'central-market-shomiti',
    area: 'Central Market Shomiti',
    officerId: 'FO-201',
    tone: 'blue',
    phone: '01711-000148',
    weekly: 500,
    principalTotal: 10000,
    principalRemaining: 6000,
    due: DEMO_DATE,
    oldestUnpaidDue: null,
    installmentNo: 8,
    loanCycle: 2,
    isFirstTime: false,
    priorFacts: 'Cycle 1 settled early via digital wallet with zero late installments.',
    bracAdvisory: { eligible: true, flag: 'Low Cycle Risk', tone: 'good', reason: 'Repeat borrower (Cycle 2): paid full prior cycle via digital wallet before cutoff.' },
    preferredWindow: '9:00 AM – 11:00 AM',
    preferredWindowBn: 'সকাল ৯:০০ – ১১:০০',
    baseSchedule: buildSchedule(DEMO_DATE, 500, 8, 7),
  },
  {
    id: 'karima',
    name: 'Karima Khatun',
    bnName: 'করিমা খাতুন',
    initials: 'KK',
    code: 'MF-1049',
    branchId: 'central',
    shomitiId: 'central-market-shomiti',
    area: 'Central Market Shomiti',
    officerId: 'FO-201',
    tone: 'sage',
    phone: '01711-000149',
    weekly: 400,
    principalTotal: 8000,
    principalRemaining: 5200,
    due: DEMO_DATE,
    oldestUnpaidDue: DEMO_DATE,
    installmentNo: 8,
    loanCycle: 1,
    isFirstTime: true,
    priorFacts: 'First-time borrower in Cycle 1 with no completed prior loan cycle.',
    bracAdvisory: { eligible: false, flag: 'No AI Estimate', tone: 'info', reason: 'Insufficient prior loan history for an AI risk estimate.' },
    preferredWindow: '11:00 AM – 1:00 PM',
    preferredWindowBn: 'সকাল ১১:০০ – দুপুর ১:০০',
    baseSchedule: buildSchedule(DEMO_DATE, 400, 8, 7),
  },
  {
    id: 'rina',
    name: 'Rina Das',
    bnName: 'রিনা দাস',
    initials: 'RD',
    code: 'MF-1055',
    branchId: 'central',
    shomitiId: 'station-road-shomiti',
    area: 'Station Road Shomiti',
    officerId: 'FO-201',
    tone: 'sand',
    phone: '01812-000155',
    weekly: 500,
    principalTotal: 12000,
    principalRemaining: 8400,
    due: DEMO_DATE,
    oldestUnpaidDue: DEMO_DATE,
    installmentNo: 8,
    issueAmount: 150,
    loanCycle: 2,
    isFirstTime: false,
    priorFacts: 'Cycle 1 completed with 1 minor delay; active ৳150 entry dispute under manager review.',
    bracAdvisory: { eligible: true, flag: 'Standard Review', tone: 'info', reason: 'Repeat borrower (Cycle 2): completed Cycle 1 with 9/10 on-time installments; open entry dispute excluded from risk scoring.' },
    preferredWindow: '2:00 PM – 4:00 PM',
    preferredWindowBn: 'দুপুর ২:০০ – বিকেল ৪:০০',
    baseSchedule: buildSchedule(DEMO_DATE, 500, 8, 7),
  },
  {
    id: 'nasima',
    name: 'Nasima Begum',
    bnName: 'নাসিমা বেগম',
    initials: 'NB',
    code: 'MF-1061',
    branchId: 'central',
    shomitiId: 'station-road-shomiti',
    area: 'Station Road Shomiti',
    officerId: 'FO-201',
    tone: 'sage',
    phone: '01913-000161',
    weekly: 400,
    principalTotal: 12000,
    principalRemaining: 9200,
    due: '2026-11-18',
    oldestUnpaidDue: '2026-11-18',
    installmentNo: 8,
    loanCycle: 3,
    isFirstTime: false,
    priorFacts: 'Cycle 2 had 3 installments >10 days overdue and 2 missed promises; Cycle 3 is 12 days late.',
    bracAdvisory: {
      eligible: true,
      flag: 'BRAC Dabi Advisory · Elevated Cycle Risk',
      tone: 'warn',
      reason: 'Eligible repeat borrower (Cycle 3): fictional prior repayment history shows 3 late installments (>10 days) in Cycle 2, 1 missed promise on 25 Nov, and 12 days overdue in the current cycle. Recommend human review before cycle renewal.',
    },
    preferredWindow: '3:00 PM – 5:00 PM',
    preferredWindowBn: 'বিকেল ৩:০০ – ৫:০০',
    baseSchedule: buildSchedule('2026-11-18', 400, 8, 7),
  },
  {
    id: 'momena',
    name: 'Momena Begum',
    bnName: 'মোমেনা বেগম',
    initials: 'MB',
    code: 'MF-1064',
    branchId: 'central',
    shomitiId: 'station-road-shomiti',
    area: 'Station Road Shomiti',
    officerId: 'FO-201',
    tone: 'terra',
    phone: '01714-000164',
    weekly: 500,
    principalTotal: 15000,
    principalRemaining: 12000,
    due: '2026-10-23',
    oldestUnpaidDue: '2026-10-23', // 38 days overdue -> Central PAR30
    installmentNo: 6,
    loanCycle: 4,
    isFirstTime: false,
    priorFacts: 'Cycle 3 required 1 rescheduling; current Cycle 4 has principal overdue 38 days.',
    bracAdvisory: {
      eligible: true,
      flag: 'BRAC Dabi Advisory · High Cycle Risk',
      tone: 'warn',
      reason: 'Eligible repeat borrower (Cycle 4): prior cycle required schedule restructuring and current loan is 38 days overdue (PAR30). Human rescheduling review required.',
    },
    preferredWindow: '4:00 PM – 6:00 PM',
    preferredWindowBn: 'বিকেল ৪:০০ – সন্ধ্যা ৬:০০',
    baseSchedule: buildSchedule('2026-10-23', 500, 6, 5),
  },
  {
    id: 'shapla',
    name: 'Shapla Akter',
    bnName: 'শাপলা আক্তার',
    initials: 'SA',
    code: 'MF-1068',
    branchId: 'central',
    shomitiId: 'central-market-shomiti',
    area: 'Central Market Shomiti',
    officerId: 'FO-201',
    tone: 'blue',
    phone: '01716-000168',
    weekly: 450,
    principalTotal: 9000,
    principalRemaining: 6500,
    due: DEMO_DATE,
    oldestUnpaidDue: null,
    installmentNo: 8,
    initiallyRescheduled: true,
    loanCycle: 2,
    isFirstTime: false,
    priorFacts: 'Current on Schedule v2 after seasonal rescheduling.',
    bracAdvisory: { eligible: true, flag: 'Watch (Rescheduled)', tone: 'info', reason: 'Repeat borrower (Cycle 2): currently paying on time under approved Schedule v2.' },
    preferredWindow: '10:00 AM – 12:00 PM',
    preferredWindowBn: 'সকাল ১০:০০ – দুপুর ১২:০০',
    baseSchedule: buildSchedule(DEMO_DATE, 450, 8, 7),
  },
  // River Branch (BR-02) borrowers — gives exact ৳700 wallet + ৳400 posted & counted cash on 2026-11-30!
  {
    id: 'tahmina',
    name: 'Tahmina Begum',
    bnName: 'তাহমিনা বেগম',
    initials: 'TB',
    code: 'MF-2015',
    branchId: 'river',
    shomitiId: 'river-ghat-shomiti',
    area: 'River Ghat Shomiti',
    officerId: 'FO-202',
    tone: 'blue',
    phone: '01720-000215',
    weekly: 700,
    principalTotal: 14000,
    principalRemaining: 10000,
    due: DEMO_DATE,
    oldestUnpaidDue: null,
    installmentNo: 8,
    loanCycle: 2,
    isFirstTime: false,
    priorFacts: 'Consistent wallet repayments across Cycle 1 and Cycle 2.',
    bracAdvisory: { eligible: true, flag: 'Low Cycle Risk', tone: 'good', reason: 'Repeat borrower (Cycle 2): consistent digital wallet repayments with zero late days.' },
    preferredWindow: '10:00 AM – 12:00 PM',
    preferredWindowBn: 'সকাল ১০:০০ – দুপুর ১২:০০',
    baseSchedule: buildSchedule(DEMO_DATE, 700, 8, 7),
  },
  {
    id: 'sadia',
    name: 'Sadia Akter',
    bnName: 'সাদিয়া আক্তার',
    initials: 'SD',
    code: 'MF-2018',
    branchId: 'river',
    shomitiId: 'river-ghat-shomiti',
    area: 'River Ghat Shomiti',
    officerId: 'FO-202',
    tone: 'sage',
    phone: '01720-000218',
    weekly: 400,
    principalTotal: 9000,
    principalRemaining: 6200,
    due: DEMO_DATE,
    oldestUnpaidDue: null,
    installmentNo: 8,
    loanCycle: 1,
    isFirstTime: true,
    priorFacts: 'First-time borrower in Cycle 1.',
    bracAdvisory: { eligible: false, flag: 'No AI Estimate', tone: 'info', reason: 'Insufficient prior loan history for an AI risk estimate.' },
    preferredWindow: '11:00 AM – 1:00 PM',
    preferredWindowBn: 'সকাল ১১:০০ – দুপুর ১:০০',
    baseSchedule: buildSchedule(DEMO_DATE, 400, 8, 7),
  },
  {
    id: 'rasheda',
    name: 'Rasheda Khatun',
    bnName: 'রাশেদা খাতুন',
    initials: 'RK',
    code: 'MF-2011',
    branchId: 'river',
    shomitiId: 'river-ghat-shomiti',
    area: 'River Ghat Shomiti',
    officerId: 'FO-202',
    tone: 'sand',
    phone: '01720-000211',
    weekly: 600,
    principalTotal: 18000,
    principalRemaining: 14000,
    due: '2026-10-19',
    oldestUnpaidDue: '2026-10-19', // 42 days overdue -> River PAR30
    installmentNo: 5,
    loanCycle: 3,
    isFirstTime: false,
    priorFacts: 'Cycle 2 had 2 overdue installments; Cycle 3 is 42 days overdue.',
    bracAdvisory: { eligible: true, flag: 'BRAC Dabi Advisory · High Cycle Risk', tone: 'warn', reason: 'Eligible repeat borrower (Cycle 3): 42 days overdue in current cycle and 2 late weeks in Cycle 2.' },
    preferredWindow: '2:00 PM – 4:00 PM',
    preferredWindowBn: 'দুপুর ২:০০ – বিকেল ৪:০০',
    baseSchedule: buildSchedule('2026-10-19', 600, 5, 4),
  },
];

export const baseAccounts = [
  {
    id: 'NGO-001',
    password: 'ngo001',
    role: 'ngo_admin',
    permRole: 'ngo_admin',
    roleLabel: 'এনজিও অ্যাডমিন · NGO Admin',
    name: NGO_ADMIN_NAME,
    initials: 'SY',
    tone: 'blue',
    ngoId: NGO_ID,
    branchId: null,
    email: 'sabina@ashshash-ngo.org',
    detail: `${NGO_NAME} · Head Office`,
    homeRoute: 'ngo-admin',
    summary: 'সব শাখা, কর্মী, নীতিমালা ও রিপোর্ট',
  },
  {
    id: 'BM-101',
    password: 'branch101',
    role: 'manager',
    permRole: 'manager',
    roleLabel: 'শাখা ব্যবস্থাপক · Branch Manager',
    name: MANAGER,
    initials: 'FR',
    tone: 'blue',
    ngoId: NGO_ID,
    branchId: 'central',
    email: 'farhana@ashshash-ngo.org',
    detail: 'Central Branch (BR-01)',
    homeRoute: 'manager',
    summary: 'কেন্দ্রীয় শাখার হিসাব, ক্লোজ ও অনুমোদন',
  },
  {
    id: 'BM-102',
    password: 'checker102',
    role: 'manager',
    permRole: 'checker',
    roleLabel: 'অপারেশনস চেকার · Ops Checker',
    name: CHECKER,
    initials: 'RI',
    tone: 'sage',
    ngoId: NGO_ID,
    branchId: 'central',
    email: 'rafiqul@ashshash-ngo.org',
    detail: 'Central Branch (BR-01) · 2nd Approver',
    homeRoute: 'manager/approvals',
    summary: 'দ্বৈত অনুমোদন (Maker-Checker)',
  },
  {
    id: 'BM-201',
    password: 'river201',
    role: 'manager',
    permRole: 'manager',
    roleLabel: 'শাখা ব্যবস্থাপক · Branch Manager',
    name: RIVER_MANAGER,
    initials: 'MH',
    tone: 'sand',
    ngoId: NGO_ID,
    branchId: 'river',
    email: 'mahmudul@ashshash-ngo.org',
    detail: 'River Branch (BR-02)',
    homeRoute: 'manager',
    summary: 'নদী শাখার হিসাব ও ক্লোজ',
  },
  {
    id: 'FO-201',
    password: 'officer201',
    role: 'officer',
    permRole: 'officer',
    roleLabel: 'মাঠকর্মী · Field Officer',
    name: OFFICER,
    initials: 'JH',
    tone: 'terra',
    ngoId: NGO_ID,
    branchId: 'central',
    email: 'jamal@ashshash-ngo.org',
    detail: 'Central Market & Station Road',
    homeRoute: 'officer',
    summary: 'সমিতি শিট, অফলাইন আউটবক্স ও ফলো-আপ',
  },
  {
    id: 'MF-1042',
    password: 'amina1042',
    role: 'borrower',
    permRole: 'borrower',
    roleLabel: 'ঋণগ্রহীতা · Borrower',
    name: 'Amina Akter',
    initials: 'AA',
    tone: 'terra',
    ngoId: NGO_ID,
    branchId: 'central',
    detail: 'Central Market Shomiti · MF-1042',
    borrowerId: PRIMARY_ID,
    homeRoute: 'borrower',
    summary: 'সাপ্তাহিক কিস্তি ৳500',
  },
  {
    id: 'MF-1048',
    password: 'salma1048',
    role: 'borrower',
    permRole: 'borrower',
    roleLabel: 'ঋণগ্রহীতা · Borrower',
    name: 'Salma Begum',
    initials: 'SB',
    tone: 'blue',
    ngoId: NGO_ID,
    branchId: 'central',
    detail: 'Central Market Shomiti · MF-1048',
    borrowerId: 'salma',
    homeRoute: 'borrower',
    summary: 'সম্পূর্ণ পরিশোধিত',
  },
  {
    id: 'MF-1055',
    password: 'rina1055',
    role: 'borrower',
    permRole: 'borrower',
    roleLabel: 'ঋণগ্রহীতা · Borrower',
    name: 'Rina Das',
    initials: 'RD',
    tone: 'sand',
    ngoId: NGO_ID,
    branchId: 'central',
    detail: 'Station Road Shomiti · MF-1055',
    borrowerId: 'rina',
    homeRoute: 'borrower',
    summary: '৳150 বিরোধ যাচাই',
  },
  {
    id: 'MF-1061',
    password: 'nasima1061',
    role: 'borrower',
    permRole: 'borrower',
    roleLabel: 'ঋণগ্রহীতা · Borrower',
    name: 'Nasima Begum',
    initials: 'NB',
    tone: 'sage',
    ngoId: NGO_ID,
    branchId: 'central',
    detail: 'Station Road Shomiti · MF-1061',
    borrowerId: 'nasima',
    homeRoute: 'borrower',
    summary: 'বাকি ৳400 · কলব্যাক ও প্রতিশ্রুতি',
  },
];

export const accounts = baseAccounts;

const DEFAULT_STAFF = [
  { id: 'BM-101', name: MANAGER, email: 'farhana@ashshash-ngo.org', role: 'Branch Manager', permRole: 'manager', branchId: 'central', status: 'active', effectiveDate: '2026-01-10', invited: false },
  { id: 'BM-102', name: CHECKER, email: 'rafiqul@ashshash-ngo.org', role: 'Ops Checker', permRole: 'checker', branchId: 'central', status: 'active', effectiveDate: '2026-02-15', invited: false },
  { id: 'BM-201', name: RIVER_MANAGER, email: 'mahmudul@ashshash-ngo.org', role: 'Branch Manager', permRole: 'manager', branchId: 'river', status: 'active', effectiveDate: '2026-03-01', invited: false },
];

const DEFAULT_PERMISSIONS = {
  ngo_admin: {
    branchAccess: 'All branches in NGO',
    collectCash: false,
    dayClose: false,
    reviewDiscrepancy: true,
    approveChanges: true,
    exportData: true,
  },
  officer: {
    branchAccess: 'Assigned Shomitis only',
    collectCash: true,
    dayClose: false,
    reviewDiscrepancy: false,
    approveChanges: false,
    exportData: false,
  },
  manager: {
    branchAccess: 'Assigned branch only',
    collectCash: false,
    dayClose: true,
    reviewDiscrepancy: true,
    approveChanges: true,
    exportData: true,
  },
  checker: {
    branchAccess: 'Assigned branch only',
    collectCash: false,
    dayClose: true,
    reviewDiscrepancy: true,
    approveChanges: true,
    exportData: true,
  },
};

export const archive = [
  tx('W-B3YN', 'nasima', 400, '2026-11-11', 'Mobile wallet', { installmentNo: 7, branchId: 'central' }),
  tx('W-H2QF', PRIMARY_ID, 500, '2026-11-23', 'Mobile wallet', { installmentNo: 7, branchId: 'central' }),
  tx('C-P9TZ', 'salma', 500, '2026-11-22', 'Cash', { installmentNo: 7, branchId: 'central' }),
  tx('W-D5LK', 'rina', 500, '2026-11-22', 'Mobile wallet', { installmentNo: 7, branchId: 'central' }),
  tx('C-M8JH', 'karima', 400, '2026-11-23', 'Cash', { installmentNo: 7, branchId: 'central' }),
  tx('W-G4NT', 'shapla', 450, '2026-11-23', 'Mobile wallet', { installmentNo: 7, branchId: 'central' }),
];

const number = new Intl.NumberFormat('en-BD');
const dateLabel = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const money = (amount) => `৳${number.format(Number(amount) || 0)}`;
export const count = (amount) => number.format(Number(amount) || 0);
export const formatDate = (date) => {
  if (!date) return '—';
  try { return dateLabel.format(new Date(`${date}T00:00:00Z`)); } catch { return String(date); }
};

export function daysBetween(earlierIso, laterIso) {
  if (!earlierIso || !laterIso) return 0;
  const a = Date.parse(`${earlierIso}T00:00:00Z`);
  const b = Date.parse(`${laterIso}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.floor((b - a) / 86400000);
}

export function allAccounts(state) {
  const s = state ?? snapshot;
  const staffMap = new Map((s?.staff ?? DEFAULT_STAFF).map((st) => [st.id, st]));
  const merged = baseAccounts.map((acc) => {
    const st = staffMap.get(acc.id);
    if (!st) return acc;
    const br = branchById(st.branchId, s);
    return {
      ...acc,
      branchId: st.branchId,
      status: st.status,
      email: st.email,
      detail: `${br?.name ?? st.branchId} (${br?.code ?? ''})${acc.permRole === 'checker' ? ' · 2nd Approver' : ''}`,
    };
  });
  // Include newly invited branch managers from NGO Admin Staff screen
  const invited = (s?.staff ?? [])
    .filter((st) => st.invited && !baseAccounts.some((b) => b.id === st.id))
    .map((st) => {
      const br = branchById(st.branchId, s);
      const initials = st.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
      return {
        id: st.id,
        password: st.password || 'manager202',
        role: 'manager',
        permRole: 'manager',
        roleLabel: 'শাখা ব্যবস্থাপক · Branch Manager',
        name: st.name,
        initials,
        tone: 'blue',
        ngoId: NGO_ID,
        branchId: st.branchId,
        status: st.status,
        email: st.email,
        detail: `${br?.name ?? st.branchId} (${br?.code ?? ''})`,
        homeRoute: 'manager',
        summary: 'আমন্ত্রিত শাখা ব্যবস্থাপক (সিমুলেটেড)',
      };
    });
  return [...merged, ...invited];
}

export function accountById(id, state) {
  const clean = String(id ?? '').trim().toUpperCase();
  return allAccounts(state).find((entry) => entry.id.toUpperCase() === clean) ?? null;
}

export function authenticate(userId, password, state) {
  const cleanId = String(userId ?? '').trim();
  const cleanPass = String(password ?? '');
  if (!cleanId || !cleanPass) return { ok: false, error: 'আইডি ও পাসওয়ার্ড দুটোই লিখুন · Enter both User ID and password.' };
  const match = accountById(cleanId, state);
  if (!match || match.password !== cleanPass) return { ok: false, error: 'ভুল আইডি বা পাসওয়ার্ড · Incorrect User ID or password.' };
  if (match.status === 'inactive') return { ok: false, error: 'এই অ্যাকাউন্টটি নিষ্ক্রিয় করা হয়েছে · This staff account has been deactivated by NGO Admin.' };
  return { ok: true, account: match };
}

export function allBranches(state) {
  return state?.branches ?? defaultBranches;
}

export function branchById(id, state) {
  return allBranches(state).find((b) => b.id === id) ?? allBranches(state)[0];
}

export function branchManagerFor(state, branchId) {
  return (state.staff ?? DEFAULT_STAFF).find((s) => s.branchId === branchId && s.permRole === 'manager' && s.status === 'active') ?? null;
}

export function newDemo(scenario = 'before-repayment') {
  const atHandover = scenario === 'at-handover';

  const baseTransactions = [
    // River Branch (BR-02) on 2026-11-30: ৳700 wallet + ৳400 cash = ৳1,100 confirmed repayments!
    tx('W-V2LP', 'tahmina', 700, DEMO_DATE, 'Mobile wallet', { installmentNo: 8, branchId: 'river', actorId: 'MF-2015', note: 'Confirmed simulated wallet payment (River Branch)' }),
    tx('C-R7N2', 'sadia', 400, DEMO_DATE, 'Cash', { installmentNo: 8, branchId: 'river', actorId: 'FO-202', note: 'Borrower-confirmed cash receipt (River Branch)' }),
    // Prior-date confirmed entries on Central Branch (do not inflate today's 2026-11-30 collection total!)
    tx('W-M4RP', 'salma', 500, '2026-11-28', 'Mobile wallet', { installmentNo: 8, branchId: 'central', actorId: 'MF-1048', note: 'Paid in full before cutoff' }),
    tx('W-N8VX', 'rina', 350, '2026-11-28', 'Mobile wallet', { installmentNo: 8, branchId: 'central', actorId: 'MF-1055', note: 'Confirmed partial wallet payment' }),
    tx('W-R4PL', 'rina', 150, PRIOR_DATE, 'Mobile wallet', { installmentNo: 8, branchId: 'central', actorId: 'MF-1055', note: 'Disputed duplicate entry flagged by borrower' }),
    tx('W-T6GK', 'shapla', 450, PRIOR_DATE, 'Mobile wallet', { installmentNo: 8, branchId: 'central', actorId: 'MF-1068', note: 'Confirmed installment on Schedule v2' }),
  ];

  const scenarioTransactions = atHandover
    ? [
        tx(CASH_REF_AMINA, PRIMARY_ID, 200, DEMO_DATE, 'Cash', { installmentNo: 8, branchId: 'central', actorId: 'FO-201', note: 'Borrower confirmed ৳200 cash via Bangla SMS code' }),
        tx(WALLET_REF_AMINA, PRIMARY_ID, 300, DEMO_DATE, 'Mobile wallet', { installmentNo: 8, branchId: 'central', actorId: 'MF-1042', note: 'Confirmed simulated mobile wallet payment' }),
        ...baseTransactions,
      ]
    : baseTransactions;

  const cashDrafts = {
    karima: {
      draftRef: 'D-Q8RN',
      borrowerId: 'karima',
      branchId: 'central',
      installmentNo: 8,
      amount: 250,
      code: '6194',
      codeVersion: 1,
      invalidatedCodes: [],
      expired: false,
      status: 'pendingConfirm',
      channel: null,
      receiptId: null,
      createdAt: `${DEMO_DATE} 09:40 BDT`,
      updatedAt: `${DEMO_DATE} 09:40 BDT`,
    },
  };

  if (atHandover) {
    cashDrafts.amina = {
      draftRef: 'D-A4K2',
      borrowerId: PRIMARY_ID,
      branchId: 'central',
      installmentNo: 8,
      amount: 200,
      code: '4829',
      codeVersion: 1,
      invalidatedCodes: [],
      expired: false,
      status: 'posted',
      channel: 'sms',
      receiptId: CASH_REF_AMINA,
      borrowerConfirmed: true,
      createdAt: `${DEMO_DATE} 10:15 BDT`,
      updatedAt: `${DEMO_DATE} 10:20 BDT`,
    };
  }

  return {
    version: 4,
    scenario,
    cutoffPassed: atHandover,
    offline: false,
    businessDate: DEMO_DATE,
    actingReviewerId: 'BM-101',

    branches: defaultBranches.map((b) => ({ ...b })),
    staff: DEFAULT_STAFF.map((s) => ({ ...s })),
    assignmentHistory: [
      { id: 'ASN-101', staffId: 'BM-101', staffName: MANAGER, action: 'Assigned', fromBranch: '—', toBranch: 'Central Branch (BR-01)', effectiveDate: '2026-01-10', actorName: NGO_ADMIN_NAME },
      { id: 'ASN-102', staffId: 'BM-102', staffName: CHECKER, action: 'Assigned', fromBranch: '—', toBranch: 'Central Branch (BR-01)', effectiveDate: '2026-02-15', actorName: NGO_ADMIN_NAME },
      { id: 'ASN-201', staffId: 'BM-201', staffName: RIVER_MANAGER, action: 'Assigned', fromBranch: '—', toBranch: 'River Branch (BR-02)', effectiveDate: '2026-03-01', actorName: NGO_ADMIN_NAME },
    ],

    importedBorrowers: [],
    transactions: scenarioTransactions,
    walletPending: {},
    cashDrafts,
    outbox: [],

    // Handovers keyed per branch & businessDate
    handovers: [
      // River Branch (BR-02) has ৳400 counted cash matching its ৳400 posted cash on 2026-11-30!
      { id: 'H-R4K9', seq: 'HO-01', branchId: 'river', date: DEMO_DATE, amount: 400, actorId: 'BM-201', actorName: RIVER_MANAGER, label: 'Initial Branch Count' },
    ],
    handoverReviewed: { central: false, river: true },

    // Immutable closing snapshots (preserve original signer name & ID permanently!)
    closings: [
      {
        id: 'CL-RV84',
        branchId: 'river',
        date: DEMO_DATE,
        actorId: 'BM-201',
        actorName: RIVER_MANAGER,
        closedAt: `${DEMO_DATE} 16:40 BDT`,
        expectedCash: 400,
        countedCash: 400,
        walletTotal: 700,
        pendingCustody: 0,
        variance: 0,
        entries: [{ id: 'H-R4K9', seq: 'HO-01', amount: 400, date: DEMO_DATE, label: 'Initial Branch Count' }],
        status: 'closed',
      },
      {
        id: 'CL-K4V8',
        branchId: 'central',
        date: PRIOR_DATE,
        actorId: 'BM-101',
        actorName: MANAGER,
        closedAt: `${PRIOR_DATE} 17:45 BDT`,
        expectedCash: 900,
        countedCash: 900,
        walletTotal: 1300,
        pendingCustody: 0,
        variance: 0,
        entries: [{ id: 'H-P7T2', seq: 'HO-01', amount: 900, date: PRIOR_DATE, label: 'Initial Branch Count' }],
        status: 'closed',
      },
    ],
    postCloseAdjustments: [],

    // Exceptions (head office <-> branch manager closed loop!)
    // Cash shortage exceptions are auto-created when variance !== 0; disputes & conflicts also live here.
    exceptions: [
      {
        id: 'EXC-R4PL',
        branchId: 'central',
        type: 'dispute', // 'shortage' | 'dispute' | 'conflict'
        borrowerId: 'rina',
        recordRef: 'W-R4PL',
        amount: 150,
        title: 'Rina Das · ৳150 Disputed Wallet Entry',
        bnTitle: 'রিনা দাস · ৳150 ওয়ালেট বিরোধ',
        whyFlagged: 'Borrower reported ৳150 wallet posting (W-R4PL) as duplicate/unauthorized; only ৳350 was authorized.',
        evidence: 'Entry W-R4PL (৳150, 29 Nov) vs confirmed W-N8VX (৳350, 28 Nov)',
        assignedToId: 'BM-101',
        assignedToName: MANAGER,
        status: 'needs-review', // 'needs-review' | 'assigned' | 'manager-updated' | 'acknowledged'
        headOfficeNote: '',
        managerUpdate: '',
        createdAt: `${PRIOR_DATE} 16:10 BDT`,
      },
    ],

    issues: {
      rina: {
        id: 'EXC-R4PL',
        borrowerId: 'rina',
        branchId: 'central',
        receiptId: 'W-R4PL',
        amount: 150,
        reason: 'Incorrect entry',
        note: 'Member reported ৳150 entry posted in error; only ৳350 wallet transfer was authorized.',
        status: 'needs-review',
        handler: MANAGER,
        resolution: '',
        createdAt: `${PRIOR_DATE} 16:10 BDT`,
      },
    },
    callbacks: {
      nasima: {
        id: 'CB-N6Q1',
        borrowerId: 'nasima',
        branchId: 'central',
        date: '2026-12-03',
        note: 'Requested private phone check-in during preferred 3:00–5:00 PM window.',
        status: 'pending',
        createdAt: `${PRIOR_DATE} 14:20 BDT`,
      },
    },
    promises: {
      nasima: [
        {
          id: 'PTP-N1K8',
          borrowerId: 'nasima',
          amount: 400,
          promisedDate: '2026-11-25',
          originalDueDate: '2026-11-18',
          createdBy: 'FO-201',
          createdAt: '2026-11-20',
          note: 'Agreed to pay ৳400 after bazaar receipts.',
        },
      ],
    },
    contacts: {
      nasima: [
        {
          id: 'CT-N4W2',
          date: '2026-11-25',
          channel: 'Call',
          outcome: 'Spoke during preferred window; shop slow this week, promised follow-up.',
          nextAction: 'Call back on 3 Dec between 3:00–5:00 PM.',
          actorId: 'FO-201',
        },
      ],
      momena: [
        {
          id: 'CT-M7P3',
          date: '2026-11-24',
          channel: 'Visit',
          outcome: 'Verified medical bill; prepared rescheduling proposal.',
          nextAction: 'Await two-person branch approval on Schedule v2.',
          actorId: 'FO-201',
        },
      ],
    },

    schedules: {
      shapla: [
        { version: 1, status: 'superseded', weekly: 550, startDue: '2026-11-16', note: 'Original schedule (৳550/wk)', approvedBy: 'Disbursement' },
        { version: 2, status: 'active', weekly: 450, startDue: '2026-11-23', note: 'Reduced weekly installment to ৳450 after seasonal dip', approvedBy: `${CHECKER} (BM-102)` },
      ],
    },

    approvals: [
      {
        id: 'AP-RS4V',
        branchId: 'central',
        type: 'reschedule',
        borrowerId: 'momena',
        proposedById: 'FO-201',
        proposedByName: OFFICER,
        proposedAt: `${PRIOR_DATE} 15:30 BDT`,
        reason: 'Hospitalization reduced household income; member requested smaller weekly installments.',
        original: { label: 'Schedule v1', weekly: 500, dueDate: '2026-10-23', summary: '৳500/week · Original due 23 Oct 2026 (38 days overdue)' },
        proposed: { label: 'Schedule v2', weekly: 350, dueDate: '2026-12-07', summary: '৳350/week · New cycle starting 07 Dec 2026 (Schedule v1 preserved)' },
        status: 'pending',
        decisions: [],
      },
    ],

    // Organization-level follow-up rules + manager override controls
    ngoRules: {
      reminderDaysBefore: 2,
      overdueThresholdDays: 7,
      callbackEscalationDays: 2,
      allowOverrideReminder: true,
      allowOverrideOverdue: false,
      allowOverrideEscalation: true,
      effectiveDate: DEMO_DATE,
    },
    branchRuleOverrides: {
      central: {},
      river: {},
    },

    permissions: JSON.parse(JSON.stringify(DEFAULT_PERMISSIONS)),
    importHistory: [],
    exportHistory: [],
    noticeRead: false,

    // Read-only structured audit ledger (who, when, why, branch, record, prev -> next)
    audit: [
      {
        id: 'EV-RV84',
        at: `${DEMO_DATE} 16:40 BDT`,
        date: DEMO_DATE,
        branchId: 'river',
        category: 'closing',
        actorId: 'BM-201',
        actorName: RIVER_MANAGER,
        target: 'CL-RV84',
        reason: 'Daily branch cash count matched posted cash.',
        prevVal: 'Open',
        newVal: 'Closed · Counted ৳400, Wallet ৳700',
        summary: 'Closed River Branch (BR-02) business day 30 Nov 2026 (৳400 counted cash, ৳700 wallet).',
      },
      {
        id: 'EV-9K2M',
        at: `${PRIOR_DATE} 17:45 BDT`,
        date: PRIOR_DATE,
        branchId: 'central',
        category: 'closing',
        actorId: 'BM-101',
        actorName: MANAGER,
        target: 'CL-K4V8',
        reason: 'End-of-day cash reconciliation matched.',
        prevVal: 'Open',
        newVal: 'Closed · Counted ৳900, Wallet ৳1,300',
        summary: 'Closed Central Branch (BR-01) business day 29 Nov 2026.',
      },
      {
        id: 'EV-6T8P',
        at: `${PRIOR_DATE} 16:10 BDT`,
        date: PRIOR_DATE,
        branchId: 'central',
        category: 'exception',
        actorId: 'MF-1055',
        actorName: 'Rina Das',
        target: 'W-R4PL',
        reason: 'Borrower reported unauthorized duplicate wallet credit.',
        prevVal: 'Posted',
        newVal: 'Needs review (EXC-R4PL)',
        summary: 'Reported ৳150 payment dispute on entry W-R4PL.',
      },
      {
        id: 'EV-2C5N',
        at: '2026-11-28 11:20 BDT',
        date: '2026-11-28',
        branchId: 'central',
        category: 'payment',
        actorId: 'MF-1048',
        actorName: 'Salma Begum',
        target: 'W-M4RP',
        reason: 'Confirmed digital wallet repayment before cutoff.',
        prevVal: '৳500 due',
        newVal: '৳0 due (W-M4RP)',
        summary: 'Confirmed ৳500 mobile wallet payment (W-M4RP); installment settled.',
      },
    ],
  };
}

export function allBorrowers(state) {
  return [...baseBorrowers, ...(state?.importedBorrowers ?? [])];
}

export const byId = (id, state) => allBorrowers(state).find((b) => b.id === id) ?? null;
export const byCode = (code, state) => allBorrowers(state).find((b) => b.code.toUpperCase() === String(code ?? '').trim().toUpperCase()) ?? null;
export const primary = baseBorrowers[0];

export function hasPermission(state, account, permKey) {
  if (!account) return false;
  const rolePerms = state.permissions?.[account.permRole ?? account.role];
  return Boolean(rolePerms?.[permKey]);
}

export function effectiveRules(state, branchId = 'central') {
  const org = state.ngoRules;
  const ov = state.branchRuleOverrides?.[branchId] ?? {};
  return {
    reminderDaysBefore: org.allowOverrideReminder && ov.reminderDaysBefore !== undefined ? ov.reminderDaysBefore : org.reminderDaysBefore,
    overdueThresholdDays: org.allowOverrideOverdue && ov.overdueThresholdDays !== undefined ? ov.overdueThresholdDays : org.overdueThresholdDays,
    callbackEscalationDays: org.allowOverrideEscalation && ov.callbackEscalationDays !== undefined ? ov.callbackEscalationDays : org.callbackEscalationDays,
    effectiveDate: org.effectiveDate,
  };
}

export function activeSchedule(state, borrower) {
  const versions = state.schedules?.[borrower.id];
  const latest = versions?.length ? versions[versions.length - 1] : null;
  const weekly = latest ? latest.weekly : borrower.weekly;
  const due = latest ? latest.startDue : borrower.due;
  const version = latest ? latest.version : 1;
  const isRescheduled = Boolean(borrower.initiallyRescheduled || (versions && versions.length > 1));
  return {
    version,
    weekly,
    due,
    originalDue: borrower.due,
    isRescheduled,
    versions: versions ?? [{ version: 1, status: 'active', weekly: borrower.weekly, startDue: borrower.due, note: 'Original loan schedule', approvedBy: 'Disbursement' }],
    rows: buildSchedule(due, weekly, borrower.installmentNo ?? 8, (borrower.installmentNo ?? 8) - 1),
  };
}

export function statement(state, borrower) {
  const sched = activeSchedule(state, borrower);
  const allTx = state.transactions.filter((t) => t.borrowerId === borrower.id);
  const paid = Math.max(0, allTx.reduce((sum, item) => sum + item.amount, 0));
  const remaining = Math.max(0, sched.weekly - paid);

  const issue = state.issues?.[borrower.id] ?? null;
  const activeIssue = issue && issue.status !== 'resolved' ? issue : null;
  const callback = state.callbacks?.[borrower.id] ?? null;
  const draft = state.cashDrafts?.[borrower.id] ?? null;
  const pendingWallet = state.walletPending?.[borrower.id] ?? null;

  let daysLate = 0;
  if (remaining > 0) {
    if (borrower.oldestUnpaidDue && borrower.oldestUnpaidDue < DEMO_DATE && !sched.isRescheduled) {
      daysLate = daysBetween(borrower.oldestUnpaidDue, DEMO_DATE);
    } else if (borrower.id === PRIMARY_ID && state.cutoffPassed) {
      daysLate = 1;
    }
  }
  const overdue = remaining > 0 && (daysLate > 0 || (borrower.id === PRIMARY_ID && state.cutoffPassed));
  const walletPaid = allTx.filter((t) => t.method === 'Mobile wallet' && !t.reversedBy).reduce((s, t) => s + t.amount, 0);
  const cashPaid = allTx.filter((t) => t.method === 'Cash' && !t.reversedBy).reduce((s, t) => s + t.amount, 0);

  return {
    receipts: allTx,
    weekly: sched.weekly,
    due: sched.due,
    originalDue: sched.originalDue,
    scheduleVersion: sched.version,
    isRescheduled: sched.isRescheduled,
    paid,
    walletPaid,
    cashPaid,
    remaining,
    daysLate,
    overdue,
    issue: activeIssue,
    resolvedIssue: issue && issue.status === 'resolved' ? issue : null,
    callback,
    draft,
    pendingWallet,
  };
}

export function borrowerHistory(state, borrower) {
  const current = statement(state, borrower);
  const past = archive.filter((r) => r.borrowerId === borrower.id);
  return [...current.receipts, ...past].sort((a, b) => b.date.localeCompare(a.date));
}

export function promiseStatus(promise, stmt, asOf = DEMO_DATE) {
  if (!promise) return 'open';
  if (stmt.remaining === 0) return 'kept';
  if (stmt.paid > 0 && stmt.paid < promise.amount) return 'partlyMet';
  if (asOf > promise.promisedDate) return 'missed';
  return 'open';
}

/**
 * Single shared ledger rollup per branch & business date!
 * Every dashboard (Borrower, Officer, Branch Manager, NGO Admin) computes from this exact function.
 */
export function branchSummary(state, branchId, bizDate = DEMO_DATE) {
  const closing = (state.closings ?? []).find((c) => c.branchId === branchId && c.date === bizDate) ?? null;

  // Historical date closed snapshot (e.g. 2026-11-29 Central)
  if (bizDate !== DEMO_DATE && closing) {
    return {
      branchId,
      date: bizDate,
      wallet: closing.walletTotal,
      cash: closing.expectedCash,
      confirmedTotal: closing.walletTotal + closing.expectedCash,
      pendingCustody: closing.pendingCustody,
      handed: closing.countedCash,
      entries: closing.entries,
      variance: closing.variance,
      reviewed: true,
      closing,
      openShortageExcess: Math.abs(closing.variance),
      forecast: 0,
    };
  }

  const dayTx = state.transactions.filter((t) => (t.branchId ?? 'central') === branchId && t.date === bizDate);
  const wallet = dayTx.filter((t) => t.method === 'Mobile wallet' && !t.reversedBy).reduce((s, t) => s + t.amount, 0);
  const cash = dayTx.filter((t) => t.method === 'Cash' && !t.reversedBy).reduce((s, t) => s + t.amount, 0);

  const draftCustody = Object.values(state.cashDrafts ?? {})
    .filter((d) => (d.status === 'pendingConfirm' || d.status === 'queuedOffline') && (byId(d.borrowerId, state)?.branchId ?? 'central') === branchId)
    .reduce((sum, d) => sum + d.amount, 0);
  const outboxOnly = (state.outbox ?? [])
    .filter((o) => o.status === 'queuedOffline' && !state.cashDrafts?.[o.borrowerId] && (byId(o.borrowerId, state)?.branchId ?? 'central') === branchId)
    .reduce((sum, o) => sum + o.amount, 0);
  const pendingCustody = bizDate === DEMO_DATE ? draftCustody + outboxOnly : 0;

  const entries = (state.handovers ?? []).filter((h) => h.branchId === branchId && h.date === bizDate);
  const handed = entries.length ? entries.reduce((s, e) => s + e.amount, 0) : null;
  const variance = handed === null ? (cash > 0 ? null : 0) : handed - cash;
  const aminaStmt = statement(state, primary);
  const forecast = branchId === 'central' ? Math.max(0, aminaStmt.weekly - aminaStmt.walletPaid) : cash;

  return {
    branchId,
    date: bizDate,
    wallet,
    cash,
    confirmedTotal: wallet + cash,
    pendingCustody,
    handed,
    entries,
    variance,
    reviewed: Boolean(state.handoverReviewed?.[branchId]),
    closing,
    openShortageExcess: variance !== null && variance !== 0 ? variance : 0,
    forecast,
  };
}

export function shift(state, branchId = 'central', bizDate = DEMO_DATE) {
  return branchSummary(state, branchId, bizDate);
}

export function ngoTotals(state, branchFilter = 'all', bizDate = DEMO_DATE) {
  const list = allBranches(state).filter((b) => branchFilter === 'all' || b.id === branchFilter);
  const perBranch = list.map((branch) => ({
    branch,
    ...branchSummary(state, branch.id, bizDate),
    manager: branchManagerFor(state, branch.id),
    openExceptions: (state.exceptions ?? []).filter((e) => e.branchId === branch.id && e.status !== 'acknowledged').length,
  }));

  const wallet = perBranch.reduce((s, r) => s + r.wallet, 0);
  const cash = perBranch.reduce((s, r) => s + r.cash, 0);
  const confirmedTotal = wallet + cash;
  const pendingCustody = perBranch.reduce((s, r) => s + r.pendingCustody, 0);
  const countedCash = perBranch.reduce((s, r) => s + (r.handed ?? 0), 0);
  const netVariance = perBranch.reduce((s, r) => s + (r.variance ?? 0), 0);
  const openVarianceBranches = perBranch.filter((r) => r.variance !== null && r.variance !== 0).length;
  const closedCount = perBranch.filter((r) => Boolean(r.closing)).length;

  return {
    perBranch,
    wallet,
    cash,
    confirmedTotal,
    pendingCustody,
    countedCash,
    netVariance,
    openVarianceBranches,
    closedCount,
    totalBranches: perBranch.length,
  };
}

export function computePar30(state, branchFilter = 'all', cutoffDate = DEMO_DATE) {
  const list = allBorrowers(state).filter((b) => branchFilter === 'all' || b.branchId === branchFilter);
  const loans = list.map((borrower) => {
    const stmt = statement(state, borrower);
    const principal = borrower.principalRemaining ?? 0;
    const unpaidDate = stmt.remaining > 0 ? (borrower.oldestUnpaidDue || stmt.due) : null;
    const daysOverdue = unpaidDate && !stmt.isRescheduled
      ? Math.max(0, daysBetween(unpaidDate, cutoffDate))
      : (stmt.overdue ? stmt.daysLate : 0);
    const inPar30 = principal > 0 && daysOverdue > 30;
    return {
      borrower,
      principal,
      daysOverdue,
      unpaidDate,
      inPar30,
      isRescheduled: stmt.isRescheduled,
      scheduleVersion: stmt.scheduleVersion,
      remainingInstallment: stmt.remaining,
    };
  });

  const totalPrincipal = loans.reduce((s, l) => s + l.principal, 0);
  const par30Principal = loans.filter((l) => l.inPar30).reduce((s, l) => s + l.principal, 0);
  const rescheduledPrincipal = loans.filter((l) => l.isRescheduled).reduce((s, l) => s + l.principal, 0);
  const ratio = totalPrincipal > 0 ? (par30Principal / totalPrincipal) * 100 : null;

  return { loans, totalPrincipal, par30Principal, rescheduledPrincipal, par30Count: loans.filter((l) => l.inPar30).length, ratio };
}

export function ruleAffectedCases(state, branchFilter = 'all', rulesOverride = null) {
  const list = allBorrowers(state).filter((b) => branchFilter === 'all' || b.branchId === branchFilter);
  const affected = [];
  const excluded = [];

  for (const borrower of list) {
    const rules = rulesOverride ?? effectiveRules(state, borrower.branchId);
    const stmt = statement(state, borrower);
    if (stmt.remaining === 0) {
      excluded.push({ borrower, reason: 'Paid in full — excluded from automated collection' });
      continue;
    }
    if (stmt.issue) {
      excluded.push({ borrower, reason: 'Dispute hold (Needs review) — excluded from automated collection' });
      continue;
    }
    const triggers = [];
    const daysUntilDue = daysBetween(DEMO_DATE, stmt.due);
    if (daysUntilDue >= 0 && daysUntilDue <= rules.reminderDaysBefore) {
      triggers.push(`Reminder (${rules.reminderDaysBefore}d before due)`);
    }
    if (stmt.daysLate >= rules.overdueThresholdDays) {
      triggers.push(`Overdue threshold (>= ${rules.overdueThresholdDays}d late)`);
    }
    if (stmt.callback) {
      const waitDays = Math.max(1, daysBetween(stmt.callback.createdAt.slice(0, 10), DEMO_DATE));
      if (waitDays >= rules.callbackEscalationDays || stmt.daysLate >= rules.overdueThresholdDays) {
        triggers.push(`Escalation (>= ${rules.callbackEscalationDays}d)`);
      }
    }
    if (triggers.length) affected.push({ borrower, stmt, triggers });
  }
  return { affected, excluded };
}

export function recentPayments(state, branchFilter = 'all') {
  return [...state.transactions, ...archive]
    .filter((t) => branchFilter === 'all' || (t.branchId ?? byId(t.borrowerId, state)?.branchId) === branchFilter)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function handoverStatus(shiftTotals) {
  if (shiftTotals.handed === null) return shiftTotals.cash > 0 ? 'Handover Pending' : 'No Cash Posted';
  if (shiftTotals.variance === 0) return 'Handover Matched';
  return `${money(Math.abs(shiftTotals.variance))} ${shiftTotals.variance < 0 ? 'Short' : 'Over'}`;
}

export function openDiscrepancyCount(state, branchFilter = 'all') {
  return (state.exceptions ?? []).filter((e) => (branchFilter === 'all' || e.branchId === branchFilter) && e.status !== 'acknowledged').length;
}

export function pendingApprovalCount(state, branchFilter = 'all') {
  return (state.approvals ?? []).filter((a) => (branchFilter === 'all' || a.branchId === branchFilter) && a.status === 'pending').length;
}

function appendAudit(state, entry) {
  const id = opaqueRef('EV', `${entry.category}:${entry.target}:${state.audit.length}:${entry.summary}`);
  const stamp = `${DEMO_DATE} ${String(10 + (state.audit.length % 8)).padStart(2, '0')}:${String(12 + ((state.audit.length * 7) % 45)).padStart(2, '0')} BDT`;
  return [{ id, at: stamp, date: DEMO_DATE, branchId: entry.branchId ?? 'central', reason: entry.reason ?? '', prevVal: entry.prevVal ?? '—', newVal: entry.newVal ?? '—', ...entry }, ...state.audit];
}

function actorMeta(actorId, state) {
  const acc = accountById(actorId, state);
  return { actorId: acc?.id ?? actorId ?? 'SYSTEM', actorName: acc?.name ?? actorId ?? 'System' };
}

export function update(state, action) {
  switch (action.type) {
    case 'reset':
      return newDemo(action.scenario ?? state.scenario ?? 'before-repayment');

    case 'setActingReviewer':
      return action.id && accountById(action.id, state) ? { ...state, actingReviewerId: action.id } : state;

    case 'toggleCutoff': {
      const next = typeof action.passed === 'boolean' ? action.passed : !state.cutoffPassed;
      if (next === state.cutoffPassed) return state;
      return {
        ...state,
        cutoffPassed: next,
        audit: appendAudit(state, {
          category: 'role',
          branchId: 'central',
          ...actorMeta(action.actorId ?? 'SYSTEM', state),
          target: 'DEMO-CLOCK',
          reason: 'Simulated Bangladesh time cutoff toggle.',
          prevVal: state.cutoffPassed ? 'After Friday cutoff' : 'Before Friday cutoff',
          newVal: next ? 'After Friday cutoff' : 'Before Friday cutoff',
          summary: next ? 'Advanced demo clock past Friday cutoff.' : 'Reset demo clock before Friday cutoff.',
        }),
      };
    }

    case 'setOffline': {
      const next = typeof action.offline === 'boolean' ? action.offline : !state.offline;
      if (next === state.offline) return state;
      return {
        ...state,
        offline: next,
        audit: appendAudit(state, {
          category: 'role',
          branchId: 'central',
          ...actorMeta(action.actorId ?? 'FO-201', state),
          target: 'CONNECTIVITY',
          reason: 'Field app connectivity simulation.',
          prevVal: state.offline ? 'Offline' : 'Online',
          newVal: next ? 'Offline' : 'Online',
          summary: next ? 'Switched Field Officer app to Offline mode.' : 'Reconnected Field Officer app (Online).',
        }),
      };
    }

    case 'walletAttempt': {
      const borrower = byId(action.borrowerId ?? PRIMARY_ID, state);
      if (!borrower) return state;
      const before = statement(state, borrower);
      const amount = Number(action.amount);
      const outcome = action.outcome ?? 'confirmed';
      if (!Number.isSafeInteger(amount) || amount <= 0 || amount > before.remaining) return state;

      const ref = borrower.id === PRIMARY_ID && !state.transactions.some((t) => t.id === WALLET_REF_AMINA)
        ? WALLET_REF_AMINA
        : opaqueRef('W', `${borrower.code}:${amount}:${state.transactions.length}`);

      if (outcome === 'pending' || outcome === 'failed') {
        return {
          ...state,
          walletPending: { ...state.walletPending, [borrower.id]: { amount, status: outcome, ref, updatedAt: DEMO_DATE } },
          audit: appendAudit(state, {
            category: 'payment',
            branchId: borrower.branchId,
            actorId: borrower.code,
            actorName: borrower.name,
            target: ref,
            reason: `Simulated wallet payment (${outcome}).`,
            prevVal: `${money(before.remaining)} due`,
            newVal: `${money(before.remaining)} due (${outcome})`,
            summary: `Simulated wallet attempt of ${money(amount)} marked ${outcome}.`,
          }),
        };
      }

      const nextPending = { ...state.walletPending };
      delete nextPending[borrower.id];
      const newTx = tx(ref, borrower.id, amount, DEMO_DATE, 'Mobile wallet', {
        installmentNo: borrower.installmentNo ?? 8,
        branchId: borrower.branchId,
        actorId: borrower.code,
        note: 'Confirmed simulated mobile wallet payment',
      });
      return {
        ...state,
        walletPending: nextPending,
        transactions: [newTx, ...state.transactions],
        audit: appendAudit(state, {
          category: 'payment',
          branchId: borrower.branchId,
          actorId: borrower.code,
          actorName: borrower.name,
          target: ref,
          reason: 'Borrower confirmed simulated digital wallet payment.',
          prevVal: `${money(before.remaining)} remaining`,
          newVal: `${money(Math.max(0, before.remaining - amount))} remaining (${ref})`,
          summary: `Confirmed ${money(amount)} wallet payment (${ref}) for ${borrower.name}.`,
        }),
      };
    }

    case 'clearWalletAttempt': {
      if (!state.walletPending?.[action.borrowerId]) return state;
      const next = { ...state.walletPending };
      delete next[action.borrowerId];
      return { ...state, walletPending: next };
    }

    case 'saveCashDraft': {
      const borrower = byId(action.borrowerId, state);
      if (!borrower) return state;
      if (action.actorId && !hasPermission(state, accountById(action.actorId, state), 'collectCash')) return state;
      const before = statement(state, borrower);
      const amount = Number(action.amount);
      if (!Number.isSafeInteger(amount) || amount <= 0 || amount > before.remaining) return state;

      const existing = state.cashDrafts?.[borrower.id];
      const draftRef = existing?.draftRef ?? opaqueRef('D', `${borrower.code}:${borrower.installmentNo ?? 8}`);
      const amountChanged = existing && existing.amount !== amount;
      const nextVersion = existing ? (amountChanged ? existing.codeVersion + 1 : existing.codeVersion) : 1;
      const nextCode = (!existing || amountChanged)
        ? (borrower.id === PRIMARY_ID && nextVersion === 1 ? '4829' : demoCodeFromSeed(`${draftRef}:${amount}:v${nextVersion}`))
        : existing.code;
      const invalidatedCodes = amountChanged
        ? [...(existing.invalidatedCodes ?? []), existing.code]
        : (existing?.invalidatedCodes ?? []);

      const nextDraft = {
        draftRef,
        borrowerId: borrower.id,
        branchId: borrower.branchId,
        installmentNo: borrower.installmentNo ?? 8,
        amount,
        code: nextCode,
        codeVersion: nextVersion,
        invalidatedCodes,
        expired: false,
        status: state.offline ? 'queuedOffline' : 'pendingConfirm',
        channel: null,
        receiptId: existing?.receiptId ?? null,
        createdAt: existing?.createdAt ?? `${DEMO_DATE} 10:15 BDT`,
        updatedAt: `${DEMO_DATE} 10:25 BDT`,
      };

      let nextOutbox = state.outbox ?? [];
      if (state.offline) {
        const outboxRef = nextOutbox.find((o) => o.draftRef === draftRef)?.outboxRef ?? opaqueRef('OFF', draftRef);
        const entry = {
          outboxRef,
          draftRef,
          borrowerId: borrower.id,
          branchId: borrower.branchId,
          amount,
          installmentNo: nextDraft.installmentNo,
          code: nextCode,
          borrowerConfirmed: Boolean(action.offlineConfirmed),
          status: 'queuedOffline',
          receiptId: null,
          queuedAt: `${DEMO_DATE} 10:25 BDT`,
          note: amountChanged ? 'Amount updated offline; old code invalidated.' : 'Queued offline pending reconnect.',
        };
        const idx = nextOutbox.findIndex((o) => o.draftRef === draftRef);
        nextOutbox = idx >= 0 ? nextOutbox.map((o, i) => (i === idx ? entry : o)) : [entry, ...nextOutbox];
      }

      return {
        ...state,
        cashDrafts: { ...state.cashDrafts, [borrower.id]: nextDraft },
        outbox: nextOutbox,
        audit: appendAudit(state, {
          category: 'payment',
          branchId: borrower.branchId,
          ...actorMeta(action.actorId ?? 'FO-201', state),
          target: draftRef,
          reason: amountChanged ? 'Officer edited cash draft amount; old code invalidated.' : 'Prepared pending cash draft awaiting borrower confirmation.',
          prevVal: existing ? `${money(existing.amount)} (v${existing.codeVersion})` : 'No draft',
          newVal: `${money(amount)} (v${nextVersion})`,
          summary: amountChanged
            ? `Updated cash draft ${draftRef} for ${borrower.name} to ${money(amount)} (invalidated old code ${existing.code}).`
            : `Prepared ${money(amount)} cash draft ${draftRef} for ${borrower.name}.`,
        }),
      };
    }

    case 'toggleDraftExpired': {
      const draft = state.cashDrafts?.[action.borrowerId];
      if (!draft || draft.status === 'posted') return state;
      return { ...state, cashDrafts: { ...state.cashDrafts, [action.borrowerId]: { ...draft, expired: typeof action.expired === 'boolean' ? action.expired : !draft.expired } } };
    }

    case 'reissueDraftCode': {
      const draft = state.cashDrafts?.[action.borrowerId];
      if (!draft || draft.status === 'posted') return state;
      const nextVersion = draft.codeVersion + 1;
      const nextCode = demoCodeFromSeed(`${draft.draftRef}:${draft.amount}:v${nextVersion}`);
      return {
        ...state,
        cashDrafts: {
          ...state.cashDrafts,
          [action.borrowerId]: { ...draft, code: nextCode, codeVersion: nextVersion, invalidatedCodes: [...(draft.invalidatedCodes ?? []), draft.code], expired: false },
        },
        outbox: (state.outbox ?? []).map((o) => (o.draftRef === draft.draftRef ? { ...o, code: nextCode } : o)),
      };
    }

    case 'confirmCashDraft': {
      const borrower = byId(action.borrowerId, state);
      const draft = state.cashDrafts?.[action.borrowerId];
      if (!borrower || !draft) return state;
      if (draft.status === 'posted' && draft.receiptId) return state; // Idempotent retry returns original receipt

      const channel = action.channel ?? 'sms';
      if (draft.expired) return state;
      if (channel !== 'inapp' && String(action.code ?? '').trim() !== draft.code) return state;

      if (state.offline) {
        const outboxRef = (state.outbox ?? []).find((o) => o.draftRef === draft.draftRef)?.outboxRef ?? opaqueRef('OFF', draft.draftRef);
        const idx = (state.outbox ?? []).findIndex((o) => o.draftRef === draft.draftRef);
        const entry = {
          outboxRef,
          draftRef: draft.draftRef,
          borrowerId: borrower.id,
          branchId: borrower.branchId,
          amount: draft.amount,
          installmentNo: draft.installmentNo,
          code: draft.code,
          borrowerConfirmed: true,
          channel,
          status: 'queuedOffline',
          receiptId: null,
          queuedAt: `${DEMO_DATE} 10:30 BDT`,
          note: `Borrower confirmed ${money(draft.amount)} offline via ${channel.toUpperCase()}; awaiting reconnect sync.`,
        };
        const nextOutbox = idx >= 0 ? state.outbox.map((o, i) => (i === idx ? entry : o)) : [entry, ...(state.outbox ?? [])];
        return {
          ...state,
          cashDrafts: { ...state.cashDrafts, [borrower.id]: { ...draft, status: 'queuedOffline', channel, borrowerConfirmed: true } },
          outbox: nextOutbox,
          audit: appendAudit(state, {
            category: 'payment',
            branchId: borrower.branchId,
            ...actorMeta(action.actorId ?? 'FO-201', state),
            target: outboxRef,
            reason: 'Offline borrower confirmation stored in custody.',
            prevVal: 'Pending draft',
            newVal: `Queued offline (${money(draft.amount)})`,
            summary: `Stored offline confirmed cash (${money(draft.amount)}) in outbox ${outboxRef}.`,
          }),
        };
      }

      const before = statement(state, borrower);
      if (before.remaining < draft.amount || before.remaining === 0) {
        const excId = opaqueRef('EXC', `${draft.draftRef}:conflict`);
        const mgr = branchManagerFor(state, borrower.branchId);
        const newExc = {
          id: excId,
          branchId: borrower.branchId,
          type: 'conflict',
          borrowerId: borrower.id,
          recordRef: draft.draftRef,
          amount: draft.amount,
          title: `Payment Conflict · ${borrower.name}`,
          bnTitle: `ডবল পেমেন্ট সংঘাত · ${borrower.bnName}`,
          whyFlagged: `Cash draft ${draft.draftRef} (${money(draft.amount)}) conflicted with already-settled remaining balance (${money(before.remaining)}).`,
          evidence: `Draft ${draft.draftRef} (${money(draft.amount)}) vs Remaining ${money(before.remaining)}`,
          assignedToId: mgr?.id ?? 'BM-101',
          assignedToName: mgr?.name ?? MANAGER,
          status: 'needs-review',
          headOfficeNote: '',
          managerUpdate: '',
          createdAt: `${DEMO_DATE} 11:05 BDT`,
        };
        return {
          ...state,
          cashDrafts: { ...state.cashDrafts, [borrower.id]: { ...draft, status: 'verification' } },
          exceptions: [newExc, ...(state.exceptions ?? [])],
          audit: appendAudit(state, {
            category: 'exception',
            branchId: borrower.branchId,
            ...actorMeta(action.actorId ?? 'FO-201', state),
            target: excId,
            reason: 'Wallet already settled installment; cash draft routed to branch review.',
            prevVal: `Draft ${money(draft.amount)}`,
            newVal: `Verification (${excId})`,
            summary: `Routed conflicting cash draft ${draft.draftRef} to branch review.`,
          }),
        };
      }

      const receiptId = borrower.id === PRIMARY_ID && !state.transactions.some((t) => t.id === CASH_REF_AMINA)
        ? CASH_REF_AMINA
        : opaqueRef('C', `${draft.draftRef}:${borrower.code}`);

      const closedToday = (state.closings ?? []).find((c) => c.branchId === borrower.branchId && c.date === DEMO_DATE);
      const newTx = tx(receiptId, borrower.id, draft.amount, DEMO_DATE, 'Cash', {
        installmentNo: draft.installmentNo,
        branchId: borrower.branchId,
        actorId: action.actorId ?? 'FO-201',
        postCloseOf: closedToday?.id ?? null,
        note: `Borrower confirmed ${money(draft.amount)} via ${channel === 'inapp' ? 'In-App' : channel === 'assisted' ? 'Branch Assisted' : 'Bangla SMS'}`,
      });

      const nextCallbacks = { ...state.callbacks };
      if (before.remaining - draft.amount <= 0) delete nextCallbacks[borrower.id];

      const nextPostClose = closedToday
        ? [
            {
              id: opaqueRef('ADJ', `${closedToday.id}:${receiptId}`),
              closingId: closedToday.id,
              date: DEMO_DATE,
              branchId: borrower.branchId,
              amount: draft.amount,
              kind: 'Late Cash Posting',
              reference: receiptId,
              actorName: OFFICER,
              summary: `Posted ${money(draft.amount)} (${receiptId}) after closing ${closedToday.id}; original closing preserved.`,
            },
            ...(state.postCloseAdjustments ?? []),
          ]
        : state.postCloseAdjustments;

      return {
        ...state,
        callbacks: nextCallbacks,
        transactions: [newTx, ...state.transactions],
        cashDrafts: { ...state.cashDrafts, [borrower.id]: { ...draft, status: 'posted', channel, receiptId, borrowerConfirmed: true, updatedAt: `${DEMO_DATE} 10:35 BDT` } },
        postCloseAdjustments: nextPostClose,
        noticeRead: borrower.id === PRIMARY_ID ? false : state.noticeRead,
        audit: appendAudit(state, {
          category: 'payment',
          branchId: borrower.branchId,
          ...actorMeta(action.actorId ?? 'FO-201', state),
          target: receiptId,
          reason: `Borrower-confirmed cash collection (${channel}).`,
          prevVal: `${money(before.remaining)} due`,
          newVal: `${money(Math.max(0, before.remaining - draft.amount))} due (${receiptId})`,
          summary: `Posted ${money(draft.amount)} cash receipt ${receiptId} for ${borrower.name}.`,
        }),
      };
    }

    case 'syncOutboxItem': {
      if (state.offline) return state;
      const item = (state.outbox ?? []).find((o) => o.outboxRef === action.outboxRef);
      if (!item || item.status === 'synced' || item.status === 'verification') return state;

      const borrower = byId(item.borrowerId, state);
      if (!borrower) return state;
      const before = statement(state, borrower);

      if (before.remaining === 0 || before.remaining < item.amount) {
        const excId = opaqueRef('EXC', `${item.outboxRef}:conflict`);
        const mgr = branchManagerFor(state, borrower.branchId);
        const newExc = {
          id: excId,
          branchId: borrower.branchId,
          type: 'conflict',
          borrowerId: borrower.id,
          recordRef: item.outboxRef,
          amount: item.amount,
          title: `Offline Cash vs Wallet Conflict · ${borrower.name}`,
          bnTitle: `অফলাইন নগদ ও ওয়ালেট সংঘাত · ${borrower.bnName}`,
          whyFlagged: `While offline draft ${item.outboxRef} (${money(item.amount)}) waited, wallet payment settled ${borrower.name}'s installment.`,
          evidence: `Outbox ${item.outboxRef} (${money(item.amount)}) vs Remaining ${money(before.remaining)}`,
          assignedToId: mgr?.id ?? 'BM-101',
          assignedToName: mgr?.name ?? MANAGER,
          status: 'needs-review',
          headOfficeNote: '',
          managerUpdate: '',
          createdAt: `${DEMO_DATE} 11:20 BDT`,
        };
        return {
          ...state,
          outbox: state.outbox.map((o) => (o.outboxRef === item.outboxRef ? { ...o, status: 'verification', note: 'Wallet settled installment — routed to branch review.' } : o)),
          cashDrafts: state.cashDrafts?.[borrower.id] ? { ...state.cashDrafts, [borrower.id]: { ...state.cashDrafts[borrower.id], status: 'verification' } } : state.cashDrafts,
          exceptions: [newExc, ...(state.exceptions ?? [])],
          audit: appendAudit(state, {
            category: 'exception',
            branchId: borrower.branchId,
            ...actorMeta(action.actorId ?? 'FO-201', state),
            target: excId,
            reason: 'Offline sync conflict with already-settled wallet balance.',
            prevVal: `Outbox ${item.outboxRef}`,
            newVal: `Branch Review (${excId})`,
            summary: `Routed offline draft ${item.outboxRef} to branch review (wallet settled installment).`,
          }),
        };
      }

      if (!item.borrowerConfirmed) return state;

      const receiptId = borrower.id === PRIMARY_ID && !state.transactions.some((t) => t.id === CASH_REF_AMINA)
        ? CASH_REF_AMINA
        : opaqueRef('C', `${item.outboxRef}:${borrower.code}`);

      if (state.transactions.some((t) => t.id === receiptId)) {
        return { ...state, outbox: state.outbox.map((o) => (o.outboxRef === item.outboxRef ? { ...o, status: 'synced', receiptId } : o)) };
      }

      const closedToday = (state.closings ?? []).find((c) => c.branchId === borrower.branchId && c.date === DEMO_DATE);
      const newTx = tx(receiptId, borrower.id, item.amount, DEMO_DATE, 'Cash', {
        installmentNo: item.installmentNo,
        branchId: borrower.branchId,
        actorId: action.actorId ?? 'FO-201',
        postCloseOf: closedToday?.id ?? null,
        note: `Synced from offline outbox ${item.outboxRef}`,
      });

      const nextPostClose = closedToday
        ? [{ id: opaqueRef('ADJ', `${closedToday.id}:${receiptId}`), closingId: closedToday.id, date: DEMO_DATE, branchId: borrower.branchId, amount: item.amount, kind: 'Late Offline Sync', reference: receiptId, actorName: OFFICER, summary: `Synced ${money(item.amount)} (${receiptId}) after closing ${closedToday.id}.` }, ...(state.postCloseAdjustments ?? [])]
        : state.postCloseAdjustments;

      return {
        ...state,
        transactions: [newTx, ...state.transactions],
        outbox: state.outbox.map((o) => (o.outboxRef === item.outboxRef ? { ...o, status: 'synced', receiptId, note: `Synced cleanly — receipt ${receiptId} issued.` } : o)),
        cashDrafts: state.cashDrafts?.[borrower.id] ? { ...state.cashDrafts, [borrower.id]: { ...state.cashDrafts[borrower.id], status: 'posted', receiptId } } : state.cashDrafts,
        postCloseAdjustments: nextPostClose,
        noticeRead: borrower.id === PRIMARY_ID ? false : state.noticeRead,
        audit: appendAudit(state, {
          category: 'payment',
          branchId: borrower.branchId,
          ...actorMeta(action.actorId ?? 'FO-201', state),
          target: receiptId,
          reason: `Offline outbox ${item.outboxRef} synced after reconnect.`,
          prevVal: 'Queued offline',
          newVal: `Posted ${money(item.amount)} (${receiptId})`,
          summary: `Synced offline draft ${item.outboxRef} → single receipt ${receiptId}.`,
        }),
      };
    }

    case 'queueConflictDemo': {
      const outboxRef = 'OFF-S4LM';
      if ((state.outbox ?? []).some((o) => o.outboxRef === outboxRef)) return state;
      const entry = {
        outboxRef,
        draftRef: 'D-S4LM',
        borrowerId: 'salma',
        branchId: 'central',
        amount: 500,
        installmentNo: 8,
        code: '7241',
        borrowerConfirmed: true,
        status: 'queuedOffline',
        receiptId: null,
        queuedAt: `${DEMO_DATE} 10:50 BDT`,
        note: 'Demo conflict: cash collected offline while wallet W-M4RP already settled Salma’s installment.',
      };
      return {
        ...state,
        outbox: [entry, ...(state.outbox ?? [])],
        audit: appendAudit(state, {
          category: 'payment',
          branchId: 'central',
          actorId: 'FO-201',
          actorName: OFFICER,
          target: outboxRef,
          reason: 'Queued wallet-conflict simulation draft.',
          prevVal: 'None',
          newVal: 'Queued offline (৳500)',
          summary: 'Queued offline conflict demo draft (OFF-S4LM) for Salma Begum.',
        }),
      };
    }

    case 'addHandover': {
      const branchId = action.branchId ?? 'central';
      const amount = Number(action.amount);
      const amounts = branchSummary(state, branchId, DEMO_DATE);
      if (amounts.cash === 0 || !Number.isSafeInteger(amount) || amount < 0) return state;
      const existing = amounts.entries;
      if (existing.length > 0 && amount === 0) return state;

      const actor = actorMeta(action.actorId ?? 'BM-101', state);
      const seq = `HO-${String(existing.length + 1).padStart(2, '0')}`;
      const id = opaqueRef('H', `${branchId}:${seq}:${amount}:${state.handovers.length}`);
      const entry = {
        id,
        seq,
        branchId,
        date: DEMO_DATE,
        amount,
        actorId: actor.actorId,
        actorName: actor.actorName,
        label: existing.length === 0 ? 'প্রথম নগদ গণনা · Initial Branch Count' : 'দ্বিতীয় নগদ গণনা · Follow-Up Count',
      };

      const nextCounted = (amounts.handed ?? 0) + amount;
      const nextVariance = nextCounted - amounts.cash;
      const closedToday = amounts.closing;

      const nextPostClose = closedToday
        ? [
            {
              id: opaqueRef('ADJ', `${closedToday.id}:${id}`),
              closingId: closedToday.id,
              date: DEMO_DATE,
              branchId,
              amount,
              kind: 'Post-Close Handover Adjustment',
              reference: `${seq} (${id})`,
              actorName: actor.actorName,
              summary: `Logged ${money(amount)} (${seq}) after closing ${closedToday.id}; original snapshot preserved.`,
            },
            ...(state.postCloseAdjustments ?? []),
          ]
        : state.postCloseAdjustments;

      // Sync shortage/excess exception in the shared NGO + Branch exceptions inbox!
      const excId = `EXC-HO-${branchId.toUpperCase()}`;
      let nextExceptions = state.exceptions ?? [];
      const existingExc = nextExceptions.find((e) => e.id === excId);
      const mgr = branchManagerFor(state, branchId);
      const br = branchById(branchId, state);

      if (nextVariance !== 0) {
        const shortageObj = {
          id: excId,
          branchId,
          type: 'shortage',
          borrowerId: null,
          recordRef: `${seq} (${id})`,
          amount: Math.abs(nextVariance),
          title: `${br.name} · ${money(Math.abs(nextVariance))} Cash ${nextVariance < 0 ? 'Shortage' : 'Excess'}`,
          bnTitle: `${br.bn} · ${money(Math.abs(nextVariance))} নগদ ${nextVariance < 0 ? 'ঘাটতি' : 'উদ্বৃত্ত'}`,
          whyFlagged: `Branch counted ${money(nextCounted)} against ${money(amounts.cash)} expected posted cash. Borrower receipts remain valid and paid.`,
          evidence: `${seq} (${id}) · Expected ${money(amounts.cash)} vs Counted ${money(nextCounted)}`,
          assignedToId: existingExc?.assignedToId ?? mgr?.id ?? actor.actorId,
          assignedToName: existingExc?.assignedToName ?? mgr?.name ?? actor.actorName,
          status: existingExc?.status === 'assigned' ? 'assigned' : 'needs-review',
          headOfficeNote: existingExc?.headOfficeNote ?? '',
          managerUpdate: existingExc?.managerUpdate ?? '',
          createdAt: existingExc?.createdAt ?? `${DEMO_DATE} 11:35 BDT`,
        };
        nextExceptions = existingExc
          ? nextExceptions.map((e) => (e.id === excId ? shortageObj : e))
          : [shortageObj, ...nextExceptions];
      } else if (existingExc) {
        // Variance resolved by follow-up count -> mark manager-updated so Head Office can acknowledge!
        nextExceptions = nextExceptions.map((e) => (e.id === excId
          ? {
              ...e,
              status: 'manager-updated',
              managerUpdate: `${actor.actorName} recorded follow-up count ${seq} (+${money(amount)}). Combined counted cash ${money(nextCounted)} now matches expected ${money(amounts.cash)}.`,
            }
          : e));
      }

      return {
        ...state,
        handovers: [...state.handovers, entry],
        handoverReviewed: { ...state.handoverReviewed, [branchId]: false },
        postCloseAdjustments: nextPostClose,
        exceptions: nextExceptions,
        audit: appendAudit(state, {
          category: 'handover',
          branchId,
          ...actor,
          target: `${seq} (${id})`,
          reason: existing.length === 0 ? 'Independent branch physical cash count.' : 'Follow-up physical cash count to resolve shortage.',
          prevVal: amounts.handed === null ? 'Not counted' : `${money(amounts.handed)} counted`,
          newVal: `${money(nextCounted)} counted (${nextVariance === 0 ? 'Matched' : `${money(Math.abs(nextVariance))} ${nextVariance < 0 ? 'short' : 'over'}`})`,
          summary: `Recorded ${seq} branch count of ${money(amount)} for ${br.name} (total ${money(nextCounted)} vs expected ${money(amounts.cash)}).`,
        }),
      };
    }

    case 'reviewHandover': {
      const branchId = action.branchId ?? 'central';
      const amounts = branchSummary(state, branchId, DEMO_DATE);
      if (!amounts.entries.length || amounts.variance === 0) return state;
      return {
        ...state,
        handoverReviewed: { ...state.handoverReviewed, [branchId]: true },
        audit: appendAudit(state, {
          category: 'handover',
          branchId,
          ...actorMeta(action.actorId ?? 'BM-101', state),
          target: `HO-REVIEW-${branchId.toUpperCase()}`,
          reason: 'Branch reviewed cash handover variance while keeping borrower receipts valid.',
          prevVal: 'Unreviewed',
          newVal: 'Reviewed by branch',
          summary: `Branch reviewed ${handoverStatus(amounts)} discrepancy on ${branchById(branchId, state).name}.`,
        }),
      };
    }

    case 'closeBusinessDay': {
      const actor = accountById(action.actorId ?? 'BM-101', state);
      if (!hasPermission(state, actor, 'dayClose')) return state;
      const branchId = action.branchId ?? actor.branchId ?? 'central';
      const date = action.date ?? DEMO_DATE;
      if ((state.closings ?? []).some((c) => c.branchId === branchId && c.date === date)) return state;

      const amounts = branchSummary(state, branchId, date);
      const id = opaqueRef('CL', `${branchId}:${date}:${amounts.handed ?? 0}`);
      const snapshotObj = {
        id,
        branchId,
        date,
        actorId: actor.id,
        actorName: actor.name,
        closedAt: `${date} 17:30 BDT`,
        expectedCash: amounts.cash,
        countedCash: amounts.handed ?? 0,
        walletTotal: amounts.wallet,
        pendingCustody: amounts.pendingCustody,
        variance: amounts.variance ?? (0 - amounts.cash),
        entries: amounts.entries.map((e) => ({ ...e })),
        status: 'closed',
      };
      return {
        ...state,
        closings: [snapshotObj, ...(state.closings ?? [])],
        audit: appendAudit(state, {
          category: 'closing',
          branchId,
          actorId: actor.id,
          actorName: actor.name,
          target: id,
          reason: 'End-of-day branch close snapshot.',
          prevVal: 'Open business day',
          newVal: `Closed (${id}) · Counted ${money(snapshotObj.countedCash)}, Wallet ${money(snapshotObj.walletTotal)}`,
          summary: `Closed ${branchById(branchId, state).name} (${date}): counted ${money(snapshotObj.countedCash)} across ${snapshotObj.entries.length} count(s).`,
        }),
      };
    }

    // === NGO ADMIN ACTIONS ===
    case 'saveBranch': {
      const code = String(action.code ?? '').trim().toUpperCase();
      const name = String(action.name ?? '').trim();
      const bn = String(action.bn ?? '').trim() || name;
      const location = String(action.location ?? '').trim();
      if (!code || !name || !location) return state;

      const existingBranches = allBranches(state);
      const duplicate = existingBranches.some((b) => b.code.toUpperCase() === code && b.id !== action.id);
      if (duplicate) return state;

      const actor = actorMeta(action.actorId ?? 'NGO-001', state);
      if (action.id) {
        const prev = existingBranches.find((b) => b.id === action.id);
        if (!prev) return state;
        return {
          ...state,
          branches: existingBranches.map((b) => (b.id === action.id ? { ...b, code, name, bn, location } : b)),
          audit: appendAudit(state, {
            category: 'branch',
            branchId: action.id,
            ...actor,
            target: code,
            reason: 'NGO Admin updated branch profile.',
            prevVal: `${prev.name} (${prev.code}) · ${prev.location}`,
            newVal: `${name} (${code}) · ${location}`,
            summary: `Updated branch ${name} (${code}).`,
          }),
        };
      }

      const newId = code.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const created = { id: newId, ngoId: NGO_ID, code, name, bn, location, status: 'active' };
      return {
        ...state,
        branches: [...existingBranches, created],
        audit: appendAudit(state, {
          category: 'branch',
          branchId: newId,
          ...actor,
          target: code,
          reason: 'NGO Admin added new branch.',
          prevVal: 'None',
          newVal: `${name} (${code}) · ${location}`,
          summary: `Added new branch ${name} (${code}) in ${location}.`,
        }),
      };
    }

    case 'archiveBranch': {
      const target = branchById(action.branchId, state);
      if (!target || target.status === 'archived') return state;
      const sum = branchSummary(state, target.id, DEMO_DATE);
      const openExc = (state.exceptions ?? []).filter((e) => e.branchId === target.id && e.status !== 'acknowledged').length;
      const openHandover = sum.cash > 0 && (sum.handed === null || sum.variance !== 0);
      if (openExc > 0 || openHandover || sum.pendingCustody > 0) return state; // Guarded!

      return {
        ...state,
        branches: allBranches(state).map((b) => (b.id === target.id ? { ...b, status: 'archived' } : b)),
        audit: appendAudit(state, {
          category: 'branch',
          branchId: target.id,
          ...actorMeta(action.actorId ?? 'NGO-001', state),
          target: target.code,
          reason: 'Archived branch after all open handovers and reviews were resolved (historical reports preserved).',
          prevVal: 'Active',
          newVal: 'Archived',
          summary: `Archived ${target.name} (${target.code}); historical reports remain available.`,
        }),
      };
    }

    case 'inviteManager': {
      const name = String(action.name ?? '').trim();
      const email = String(action.email ?? '').trim().toLowerCase();
      const branchId = action.branchId;
      const effectiveDate = action.effectiveDate || DEMO_DATE;
      if (!name || !email.includes('@') || !branchId) return state;

      const staffList = state.staff ?? [];
      const newId = `BM-${202 + staffList.filter((s) => s.invited).length}`;
      const br = branchById(branchId, state);
      const newStaff = {
        id: newId,
        name,
        email,
        role: 'Branch Manager',
        permRole: 'manager',
        branchId,
        status: 'active',
        effectiveDate,
        invited: true,
        password: `manager${newId.slice(-3)}`,
      };
      const hist = {
        id: opaqueRef('ASN', `${newId}:${branchId}:${state.assignmentHistory.length}`),
        staffId: newId,
        staffName: name,
        action: 'Invited (Simulated Email)',
        fromBranch: '—',
        toBranch: `${br.name} (${br.code})`,
        effectiveDate,
        actorName: actorMeta(action.actorId ?? 'NGO-001', state).actorName,
      };
      return {
        ...state,
        staff: [...staffList, newStaff],
        assignmentHistory: [hist, ...(state.assignmentHistory ?? [])],
        audit: appendAudit(state, {
          category: 'staff',
          branchId,
          ...actorMeta(action.actorId ?? 'NGO-001', state),
          target: newId,
          reason: `Simulated work-email invite sent to ${email}.`,
          prevVal: 'Not invited',
          newVal: `${name} (${newId}) → ${br.name} eff. ${effectiveDate}`,
          summary: `Invited ${name} (${email}) as Branch Manager for ${br.name}.`,
        }),
      };
    }

    case 'reassignStaff': {
      const staff = (state.staff ?? []).find((s) => s.id === action.staffId);
      const nextBranch = branchById(action.branchId, state);
      const effectiveDate = action.effectiveDate || DEMO_DATE;
      if (!staff || !nextBranch || staff.branchId === nextBranch.id) return state;
      const prevBranch = branchById(staff.branchId, state);
      const actor = actorMeta(action.actorId ?? 'NGO-001', state);
      const hist = {
        id: opaqueRef('ASN', `${staff.id}:${nextBranch.id}:${state.assignmentHistory.length}`),
        staffId: staff.id,
        staffName: staff.name,
        action: action.isReplace ? 'Replaced / Reassigned' : 'Reassigned',
        fromBranch: `${prevBranch.name} (${prevBranch.code})`,
        toBranch: `${nextBranch.name} (${nextBranch.code})`,
        effectiveDate,
        actorName: actor.actorName,
      };
      return {
        ...state,
        staff: state.staff.map((s) => (s.id === staff.id ? { ...s, branchId: nextBranch.id, effectiveDate } : s)),
        assignmentHistory: [hist, ...(state.assignmentHistory ?? [])],
        audit: appendAudit(state, {
          category: 'staff',
          branchId: nextBranch.id,
          ...actor,
          target: staff.id,
          reason: `Manager reassignment effective ${effectiveDate}; prior closing signatures preserved.`,
          prevVal: `${prevBranch.name} (${prevBranch.code})`,
          newVal: `${nextBranch.name} (${nextBranch.code})`,
          summary: `Reassigned ${staff.name} (${staff.id}) from ${prevBranch.name} to ${nextBranch.name} (eff. ${effectiveDate}).`,
        }),
      };
    }

    case 'toggleStaffActive': {
      const staff = (state.staff ?? []).find((s) => s.id === action.staffId);
      if (!staff) return state;
      const nextStatus = staff.status === 'active' ? 'inactive' : 'active';
      const br = branchById(staff.branchId, state);
      const actor = actorMeta(action.actorId ?? 'NGO-001', state);
      const hist = {
        id: opaqueRef('ASN', `${staff.id}:${nextStatus}:${state.assignmentHistory.length}`),
        staffId: staff.id,
        staffName: staff.name,
        action: nextStatus === 'inactive' ? 'Deactivated' : 'Reactivated',
        fromBranch: `${br.name} (${br.code})`,
        toBranch: nextStatus === 'inactive' ? 'Inactive' : `${br.name} (${br.code})`,
        effectiveDate: DEMO_DATE,
        actorName: actor.actorName,
      };
      return {
        ...state,
        staff: state.staff.map((s) => (s.id === staff.id ? { ...s, status: nextStatus } : s)),
        assignmentHistory: [hist, ...(state.assignmentHistory ?? [])],
        audit: appendAudit(state, {
          category: 'staff',
          branchId: staff.branchId,
          ...actor,
          target: staff.id,
          reason: nextStatus === 'inactive' ? 'Access deactivated; historical close signatures preserved.' : 'Access restored by NGO Admin.',
          prevVal: staff.status,
          newVal: nextStatus,
          summary: `${nextStatus === 'inactive' ? 'Deactivated' : 'Reactivated'} ${staff.name} (${staff.id}).`,
        }),
      };
    }

    case 'updateNgoRules': {
      const prev = state.ngoRules;
      const next = {
        reminderDaysBefore: Math.max(0, Math.min(7, Number(action.reminderDaysBefore) || 0)),
        overdueThresholdDays: Math.max(1, Math.min(30, Number(action.overdueThresholdDays) || 7)),
        callbackEscalationDays: Math.max(1, Math.min(14, Number(action.callbackEscalationDays) || 2)),
        allowOverrideReminder: Boolean(action.allowOverrideReminder),
        allowOverrideOverdue: Boolean(action.allowOverrideOverdue),
        allowOverrideEscalation: Boolean(action.allowOverrideEscalation),
        effectiveDate: action.effectiveDate || DEMO_DATE,
      };
      return {
        ...state,
        ngoRules: next,
        audit: appendAudit(state, {
          category: 'rules',
          branchId: 'all',
          ...actorMeta(action.actorId ?? 'NGO-001', state),
          target: 'NGO-RULES',
          reason: `Organization follow-up defaults updated effective ${next.effectiveDate}.`,
          prevVal: `Rem ${prev.reminderDaysBefore}d · Overdue ${prev.overdueThresholdDays}d · Esc ${prev.callbackEscalationDays}d`,
          newVal: `Rem ${next.reminderDaysBefore}d · Overdue ${next.overdueThresholdDays}d · Esc ${next.callbackEscalationDays}d (eff. ${next.effectiveDate})`,
          summary: `Updated NGO follow-up rules effective ${next.effectiveDate}.`,
        }),
      };
    }

    case 'assignException': {
      const exc = (state.exceptions ?? []).find((e) => e.id === action.exceptionId);
      if (!exc) return state;
      const mgr = branchManagerFor(state, exc.branchId);
      const assigneeId = action.assigneeId ?? mgr?.id ?? 'BM-101';
      const assignee = accountById(assigneeId, state);
      const note = String(action.note ?? '').trim() || 'Head Office requests physical recount and follow-up count entry.';
      return {
        ...state,
        exceptions: state.exceptions.map((e) => (e.id === exc.id
          ? { ...e, status: 'assigned', assignedToId: assignee?.id ?? assigneeId, assignedToName: assignee?.name ?? MANAGER, headOfficeNote: note }
          : e)),
        audit: appendAudit(state, {
          category: 'exception',
          branchId: exc.branchId,
          ...actorMeta(action.actorId ?? 'NGO-001', state),
          target: exc.id,
          reason: note,
          prevVal: exc.status,
          newVal: `Assigned to ${assignee?.name ?? assigneeId}`,
          summary: `Assigned exception ${exc.id} to ${assignee?.name ?? assigneeId} and requested branch update.`,
        }),
      };
    }

    case 'acknowledgeException': {
      const exc = (state.exceptions ?? []).find((e) => e.id === action.exceptionId);
      if (!exc || exc.status === 'acknowledged') return state;
      const note = String(action.note ?? '').trim() || 'Head Office verified branch resolution and closed case.';
      return {
        ...state,
        exceptions: state.exceptions.map((e) => (e.id === exc.id ? { ...e, status: 'acknowledged', headOfficeNote: note } : e)),
        audit: appendAudit(state, {
          category: 'exception',
          branchId: exc.branchId,
          ...actorMeta(action.actorId ?? 'NGO-001', state),
          target: exc.id,
          reason: note,
          prevVal: exc.status,
          newVal: 'Acknowledged',
          summary: `Head Office acknowledged resolution of exception ${exc.id}.`,
        }),
      };
    }

    // === EXISTING MANAGER & BORROWER ACTIONS ===
    case 'reportIssue': {
      const borrower = byId(action.id, state);
      if (!borrower || state.issues?.[borrower.id]?.status === 'needs-review') return state;
      const amount = Number(action.amount);
      if (!Number.isSafeInteger(amount) || amount <= 0 || amount > borrower.weekly) return state;
      const excId = opaqueRef('EXC', `${borrower.code}:${amount}`);
      const mgr = branchManagerFor(state, borrower.branchId);
      const issue = {
        id: excId,
        borrowerId: borrower.id,
        branchId: borrower.branchId,
        receiptId: action.receiptId ?? null,
        amount,
        reason: action.reason || 'Missing payment',
        note: String(action.note ?? '').trim().slice(0, 280),
        status: 'needs-review',
        handler: mgr?.name ?? MANAGER,
        resolution: '',
        createdAt: `${DEMO_DATE} 11:10 BDT`,
      };
      const newExc = {
        id: excId,
        branchId: borrower.branchId,
        type: 'dispute',
        borrowerId: borrower.id,
        recordRef: action.receiptId ?? borrower.code,
        amount,
        title: `${borrower.name} · ${money(amount)} Dispute`,
        bnTitle: `${borrower.bnName} · ${money(amount)} বিরোধ`,
        whyFlagged: `${issue.reason}: ${issue.note || 'Reported by borrower.'}`,
        evidence: `${borrower.code} · ${money(amount)}`,
        assignedToId: mgr?.id ?? 'BM-101',
        assignedToName: mgr?.name ?? MANAGER,
        status: 'needs-review',
        headOfficeNote: '',
        managerUpdate: '',
        createdAt: `${DEMO_DATE} 11:10 BDT`,
      };
      return {
        ...state,
        issues: { ...state.issues, [borrower.id]: issue },
        exceptions: [newExc, ...(state.exceptions ?? [])],
        audit: appendAudit(state, {
          category: 'exception',
          branchId: borrower.branchId,
          actorId: borrower.code,
          actorName: borrower.name,
          target: excId,
          reason: issue.reason,
          prevVal: 'No dispute',
          newVal: `Needs review (${money(amount)})`,
          summary: `${borrower.name} reported ${money(amount)} dispute.`,
        }),
      };
    }

    case 'reviewIssue': {
      const issue = state.issues?.[action.id];
      if (!issue || issue.status === 'resolved') return state;
      const nextStatus = action.resolve ? 'resolved' : 'under-review';
      return {
        ...state,
        issues: { ...state.issues, [action.id]: { ...issue, status: nextStatus, resolution: action.resolution ?? issue.resolution } },
        exceptions: (state.exceptions ?? []).map((e) => (e.id === issue.id ? { ...e, status: action.resolve ? 'manager-updated' : e.status, managerUpdate: action.resolution || 'Branch manager opened dispute review.' } : e)),
        audit: appendAudit(state, {
          category: 'exception',
          branchId: issue.branchId ?? 'central',
          ...actorMeta(action.actorId ?? 'BM-101', state),
          target: issue.id,
          reason: action.resolution || 'Branch manager reviewing borrower dispute.',
          prevVal: issue.status,
          newVal: nextStatus,
          summary: `Updated dispute ${issue.id} status to ${nextStatus}.`,
        }),
      };
    }

    case 'resolveDiscrepancy': {
      const target = (state.exceptions ?? []).find((d) => d.id === action.id);
      if (!target) return state;
      const actor = accountById(action.actorId ?? 'BM-101', state);
      if (!hasPermission(state, actor, 'reviewDiscrepancy')) return state;
      const note = String(action.resolution ?? 'Verified with officer and borrower.').trim();
      return {
        ...state,
        exceptions: state.exceptions.map((d) => (d.id === action.id ? { ...d, status: 'manager-updated', managerUpdate: note } : d)),
        audit: appendAudit(state, {
          category: 'exception',
          branchId: target.branchId,
          actorId: actor.id,
          actorName: actor.name,
          target: target.id,
          reason: note,
          prevVal: target.status,
          newVal: 'manager-updated',
          summary: `Branch recorded update on ${target.id}: ${note}`,
        }),
      };
    }

    case 'requestCallback': {
      const borrower = byId(action.id, state);
      if (!borrower || !/^\d{4}-\d{2}-\d{2}$/.test(action.date)) return state;
      const cb = { id: opaqueRef('CB', `${borrower.code}:${action.date}`), borrowerId: borrower.id, branchId: borrower.branchId, date: action.date, note: String(action.note ?? 'Private branch callback requested.').trim().slice(0, 240), status: 'pending', createdAt: `${DEMO_DATE} 11:30 BDT` };
      return {
        ...state,
        callbacks: { ...state.callbacks, [borrower.id]: cb },
        audit: appendAudit(state, {
          category: 'schedule',
          branchId: borrower.branchId,
          actorId: borrower.code,
          actorName: borrower.name,
          target: cb.id,
          reason: 'Borrower requested private callback (contractual due date unchanged).',
          prevVal: 'None',
          newVal: `Callback ${action.date}`,
          summary: `${borrower.name} requested a private callback for ${action.date}.`,
        }),
      };
    }

    case 'recordPromise': {
      const borrower = byId(action.borrowerId, state);
      if (!borrower || !/^\d{4}-\d{2}-\d{2}$/.test(action.promisedDate)) return state;
      const amount = Number(action.amount);
      if (!Number.isSafeInteger(amount) || amount <= 0) return state;
      const sched = activeSchedule(state, borrower);
      const entry = { id: opaqueRef('PTP', `${borrower.code}:${action.promisedDate}:${amount}`), borrowerId: borrower.id, amount, promisedDate: action.promisedDate, originalDueDate: sched.originalDue, createdBy: action.actorId ?? 'FO-201', createdAt: DEMO_DATE, note: String(action.note ?? '').trim().slice(0, 240) };
      return {
        ...state,
        promises: { ...state.promises, [borrower.id]: [entry, ...(state.promises?.[borrower.id] ?? [])] },
        audit: appendAudit(state, {
          category: 'schedule',
          branchId: borrower.branchId,
          ...actorMeta(action.actorId ?? 'FO-201', state),
          target: entry.id,
          reason: 'Recorded borrower promise-to-pay (contractual due date stays visible).',
          prevVal: `Due ${sched.originalDue}`,
          newVal: `Promise ${money(amount)} on ${action.promisedDate}`,
          summary: `Recorded promise-to-pay of ${money(amount)} by ${action.promisedDate} for ${borrower.name}.`,
        }),
      };
    }

    case 'recordContact': {
      const borrower = byId(action.borrowerId, state);
      if (!borrower || !String(action.outcome ?? '').trim()) return state;
      const entry = { id: opaqueRef('CT', `${borrower.code}:${(state.contacts?.[borrower.id] ?? []).length}`), date: DEMO_DATE, channel: action.channel || 'Visit', outcome: String(action.outcome).trim().slice(0, 240), nextAction: String(action.nextAction ?? '').trim().slice(0, 200), actorId: action.actorId ?? 'FO-201' };
      return {
        ...state,
        contacts: { ...state.contacts, [borrower.id]: [entry, ...(state.contacts?.[borrower.id] ?? [])] },
        audit: appendAudit(state, {
          category: 'schedule',
          branchId: borrower.branchId,
          ...actorMeta(action.actorId ?? 'FO-201', state),
          target: entry.id,
          reason: entry.outcome,
          prevVal: 'Follow-up open',
          newVal: `${entry.channel}: ${entry.nextAction || 'Logged'}`,
          summary: `Logged ${entry.channel.toLowerCase()} contact for ${borrower.name}.`,
        }),
      };
    }

    case 'proposeReversal': {
      const receipt = state.transactions.find((t) => t.id === action.receiptId);
      if (!receipt || receipt.reversedBy || receipt.method === 'Reversal') return state;
      if ((state.approvals ?? []).some((a) => a.type === 'reversal' && a.receiptId === receipt.id && a.status === 'pending')) return state;
      const borrower = byId(receipt.borrowerId, state);
      const actor = actorMeta(action.actorId ?? 'BM-101', state);
      const approvalId = opaqueRef('AP', `rev:${receipt.id}:${state.approvals.length}`);
      const reason = String(action.reason ?? '').trim() || 'Borrower disputed erroneous entry.';
      const currentStmt = statement(state, borrower);

      const proposal = {
        id: approvalId,
        branchId: borrower.branchId,
        type: 'reversal',
        borrowerId: borrower.id,
        receiptId: receipt.id,
        proposedById: actor.actorId,
        proposedByName: actor.actorName,
        proposedAt: `${DEMO_DATE} 12:10 BDT`,
        reason,
        original: { label: `Original Receipt ${receipt.id}`, amount: receipt.amount, method: receipt.method, date: receipt.date, summary: `${receipt.id} · ${money(receipt.amount)} (${receipt.method}) · Balance ${money(currentStmt.remaining)}` },
        proposed: { label: 'Linked Reversal Entry', amount: -receipt.amount, summary: `Linked correction -${money(receipt.amount)} · New balance ${money(Math.min(currentStmt.weekly, currentStmt.remaining + receipt.amount))} · Original ${receipt.id} preserved` },
        status: 'pending',
        decisions: [],
      };
      return {
        ...state,
        approvals: [proposal, ...(state.approvals ?? [])],
        audit: appendAudit(state, {
          category: 'approval',
          branchId: borrower.branchId,
          ...actor,
          target: approvalId,
          reason,
          prevVal: `Receipt ${receipt.id} (${money(receipt.amount)})`,
          newVal: `Pending reversal (${approvalId})`,
          summary: `Proposed reversal ${approvalId} on ${borrower.name}'s entry ${receipt.id}.`,
        }),
      };
    }

    case 'proposeReschedule': {
      const borrower = byId(action.borrowerId, state);
      if (!borrower) return state;
      const sched = activeSchedule(state, borrower);
      const newWeekly = Number(action.weekly);
      const newDue = action.dueDate;
      if (!Number.isSafeInteger(newWeekly) || newWeekly < 100 || !/^\d{4}-\d{2}-\d{2}$/.test(newDue)) return state;
      const actor = actorMeta(action.actorId ?? borrower.code, state);
      const approvalId = opaqueRef('AP', `rs:${borrower.code}:${newDue}:${state.approvals.length}`);
      const reason = String(action.reason ?? '').trim() || 'Borrower requested lighter weekly schedule.';

      const proposal = {
        id: approvalId,
        branchId: borrower.branchId,
        type: 'reschedule',
        borrowerId: borrower.id,
        proposedById: actor.actorId,
        proposedByName: actor.actorName,
        proposedAt: `${DEMO_DATE} 12:20 BDT`,
        reason,
        original: { label: `Schedule v${sched.version}`, weekly: sched.weekly, dueDate: sched.due, summary: `${money(sched.weekly)}/week · Current due ${formatDate(sched.due)}` },
        proposed: { label: `Schedule v${sched.version + 1}`, weekly: newWeekly, dueDate: newDue, summary: `${money(newWeekly)}/week · Proposed start ${formatDate(newDue)} (v${sched.version} kept in history)` },
        status: 'pending',
        decisions: [],
      };
      return {
        ...state,
        approvals: [proposal, ...(state.approvals ?? [])],
        audit: appendAudit(state, {
          category: 'schedule',
          branchId: borrower.branchId,
          ...actor,
          target: approvalId,
          reason,
          prevVal: `Schedule v${sched.version} (${money(sched.weekly)}/wk)`,
          newVal: `Pending v${sched.version + 1} (${money(newWeekly)}/wk)`,
          summary: `Submitted rescheduling request ${approvalId} for ${borrower.name}.`,
        }),
      };
    }

    case 'decideApproval': {
      const approval = (state.approvals ?? []).find((a) => a.id === action.approvalId);
      const actor = accountById(action.actorId, state);
      if (!approval || !actor || !hasPermission(state, actor, 'approveChanges')) return state;
      if (approval.status !== 'pending' || approval.proposedById === actor.id) return state;

      const decision = action.decision === 'rejected' ? 'rejected' : 'approved';
      const note = String(action.note ?? '').trim() || (decision === 'approved' ? 'Verified supporting evidence and approved.' : 'Rejected after review.');
      const decisionRecord = { decision, actorId: actor.id, actorName: actor.name, at: `${DEMO_DATE} 12:40 BDT`, note };

      let nextTransactions = state.transactions;
      let nextIssues = state.issues;
      let nextExceptions = state.exceptions;
      let nextSchedules = state.schedules;
      let linkedRef = approval.id;

      if (decision === 'approved' && approval.type === 'reversal') {
        const orig = state.transactions.find((t) => t.id === approval.receiptId);
        if (orig && !orig.reversedBy) {
          const revId = opaqueRef('R', `${orig.id}:${approval.id}`);
          linkedRef = revId;
          const reversalTx = tx(revId, orig.borrowerId, -orig.amount, DEMO_DATE, 'Reversal', {
            installmentNo: orig.installmentNo,
            branchId: orig.branchId,
            actorId: actor.id,
            reversalOf: orig.id,
            note: `Approved reversal of ${orig.id} (${approval.id}): ${approval.reason}`,
          });
          nextTransactions = [reversalTx, ...state.transactions.map((t) => (t.id === orig.id ? { ...t, status: 'reversed', reversedBy: revId } : t))];
          const linkedIssue = state.issues?.[orig.borrowerId];
          if (linkedIssue && (linkedIssue.receiptId === orig.id || linkedIssue.amount === orig.amount)) {
            nextIssues = { ...state.issues, [orig.borrowerId]: { ...linkedIssue, status: 'resolved', handler: actor.name, resolution: `Linked reversal ${revId} approved via ${approval.id}; original ${orig.id} preserved.` } };
            nextExceptions = (state.exceptions ?? []).map((e) => (e.id === linkedIssue.id
              ? { ...e, status: 'manager-updated', managerUpdate: `Linked reversal ${revId} approved by ${actor.name} (${actor.id}); original ${orig.id} preserved.` }
              : e));
          }
        }
      }

      if (decision === 'approved' && approval.type === 'reschedule') {
        const borrower = byId(approval.borrowerId, state);
        if (borrower) {
          const currentSched = activeSchedule(state, borrower);
          const nextVer = currentSched.version + 1;
          nextSchedules = {
            ...state.schedules,
            [borrower.id]: [
              ...currentSched.versions.map((v) => ({ ...v, status: 'superseded' })),
              { version: nextVer, status: 'active', weekly: approval.proposed.weekly, startDue: approval.proposed.dueDate, note: approval.reason, approvedBy: `${actor.name} (${actor.id})` },
            ],
          };
        }
      }

      return {
        ...state,
        transactions: nextTransactions,
        issues: nextIssues,
        exceptions: nextExceptions,
        schedules: nextSchedules,
        approvals: state.approvals.map((a) => (a.id === approval.id ? { ...a, status: decision, linkedRef, decisions: [...(a.decisions ?? []), decisionRecord] } : a)),
        audit: appendAudit(state, {
          category: approval.type === 'reschedule' ? 'schedule' : 'approval',
          branchId: approval.branchId,
          actorId: actor.id,
          actorName: actor.name,
          target: linkedRef,
          reason: note,
          prevVal: approval.original.label,
          newVal: decision === 'approved' ? `${approval.proposed.label} (${linkedRef})` : 'Rejected',
          summary: `${decision === 'approved' ? 'Approved' : 'Rejected'} ${approval.type} ${approval.id} → ${linkedRef}.`,
        }),
      };
    }

    case 'updateBranchRules': {
      const branchId = action.branchId ?? 'central';
      const org = state.ngoRules;
      const prev = effectiveRules(state, branchId);
      const nextOv = { ...(state.branchRuleOverrides?.[branchId] ?? {}) };
      if (org.allowOverrideReminder && action.reminderDaysBefore !== undefined) nextOv.reminderDaysBefore = Math.max(0, Math.min(7, Number(action.reminderDaysBefore) || 0));
      if (org.allowOverrideOverdue && action.overdueThresholdDays !== undefined) nextOv.overdueThresholdDays = Math.max(1, Math.min(30, Number(action.overdueThresholdDays) || 7));
      if (org.allowOverrideEscalation && action.callbackEscalationDays !== undefined) nextOv.callbackEscalationDays = Math.max(1, Math.min(14, Number(action.callbackEscalationDays) || 2));

      return {
        ...state,
        branchRuleOverrides: { ...state.branchRuleOverrides, [branchId]: nextOv },
        audit: appendAudit(state, {
          category: 'rules',
          branchId,
          ...actorMeta(action.actorId ?? 'BM-101', state),
          target: `RULES-${branchId.toUpperCase()}`,
          reason: 'Branch manager adjusted permitted local follow-up overrides.',
          prevVal: `Rem ${prev.reminderDaysBefore}d · Overdue ${prev.overdueThresholdDays}d · Esc ${prev.callbackEscalationDays}d`,
          newVal: `Rem ${nextOv.reminderDaysBefore ?? org.reminderDaysBefore}d · Overdue ${nextOv.overdueThresholdDays ?? org.overdueThresholdDays}d · Esc ${nextOv.callbackEscalationDays ?? org.callbackEscalationDays}d`,
          summary: `Updated branch follow-up rules for ${branchById(branchId, state).name}.`,
        }),
      };
    }

    case 'togglePermission': {
      const { roleKey, permKey } = action;
      if (!state.permissions?.[roleKey] || typeof state.permissions[roleKey][permKey] !== 'boolean') return state;
      const nextVal = !state.permissions[roleKey][permKey];
      return {
        ...state,
        permissions: { ...state.permissions, [roleKey]: { ...state.permissions[roleKey], [permKey]: nextVal } },
        audit: appendAudit(state, {
          category: 'staff',
          branchId: 'all',
          ...actorMeta(action.actorId ?? 'BM-101', state),
          target: `${roleKey.toUpperCase()}:${permKey}`,
          reason: 'Role permission toggled.',
          prevVal: nextVal ? 'Restricted' : 'Allowed',
          newVal: nextVal ? 'Allowed' : 'Restricted',
          summary: `${nextVal ? 'Allowed' : 'Restricted'} ${permKey} for ${roleKey}.`,
        }),
      };
    }

    case 'importBorrowers': {
      const branchId = action.branchId ?? 'central';
      const existingCodes = allBorrowers(state).map((b) => b.code);
      const validated = validateImportRows(action.rows ?? SAMPLE_IMPORT_ROWS, existingCodes);
      const validRows = validated.filter((r) => r.valid);
      const skipped = validated.length - validRows.length;

      const added = validRows.map((r) => ({
        id: r.code.toLowerCase(),
        name: r.name,
        bnName: r.name,
        initials: r.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase(),
        code: r.code,
        branchId,
        shomitiId: branchId === 'river' ? 'river-ghat-shomiti' : r.shomiti.includes('Station') ? 'station-road-shomiti' : 'central-market-shomiti',
        area: branchId === 'river' ? 'River Ghat Shomiti' : r.shomiti,
        officerId: branchId === 'river' ? 'FO-202' : 'FO-201',
        tone: 'blue',
        phone: r.phone || '01700-000000',
        weekly: Number(r.weekly),
        principalTotal: Number(r.principal),
        principalRemaining: Number(r.principal),
        due: DEMO_DATE,
        oldestUnpaidDue: DEMO_DATE,
        installmentNo: 1,
        loanCycle: 1,
        isFirstTime: true,
        priorFacts: 'Imported first-time borrower (Cycle 1).',
        bracAdvisory: { eligible: false, flag: 'No AI Estimate', tone: 'info', reason: 'Insufficient prior loan history for an AI risk estimate.' },
        preferredWindow: '10:00 AM – 12:00 PM',
        preferredWindowBn: 'সকাল ১০:০০ – দুপুর ১২:০০',
        baseSchedule: buildSchedule(DEMO_DATE, Number(r.weekly), 1, 0),
      }));

      const logEntry = { id: opaqueRef('IMP', `${state.importHistory.length}:${added.length}`), at: `${DEMO_DATE} 13:05 BDT`, branchId, file: action.filename ?? 'central_branch_borrowers_nov2026.xlsx', imported: added.length, skipped, actorName: actorMeta(action.actorId ?? 'BM-101', state).actorName };
      return {
        ...state,
        importedBorrowers: [...(state.importedBorrowers ?? []), ...added],
        importHistory: [logEntry, ...(state.importHistory ?? [])],
        audit: appendAudit(state, {
          category: 'import',
          branchId,
          ...actorMeta(action.actorId ?? 'BM-101', state),
          target: logEntry.id,
          reason: `Workbook validation import (${logEntry.file}).`,
          prevVal: `${existingCodes.length} borrowers`,
          newVal: `${existingCodes.length + added.length} borrowers (${skipped} skipped)`,
          summary: added.length ? `Imported ${added.length} valid borrowers (${skipped} duplicates/invalid skipped).` : `Repeat import blocked: 0 new rows (${skipped} skipped).`,
        }),
      };
    }

    case 'logExport': {
      const actor = accountById(action.actorId ?? 'NGO-001', state);
      if (!hasPermission(state, actor, 'exportData')) return state;
      const entry = { id: opaqueRef('EXP', `${state.exportHistory.length}:${action.filename}`), at: `${DEMO_DATE} 13:15 BDT`, branchId: action.branchId ?? 'all', format: action.format, filename: action.filename, branch: action.branchLabel, dateRange: action.dateRange, rows: action.rowCount, actorName: actor.name };
      return {
        ...state,
        exportHistory: [entry, ...(state.exportHistory ?? [])],
        audit: appendAudit(state, {
          category: 'import',
          branchId: action.branchId ?? 'all',
          actorId: actor.id,
          actorName: actor.name,
          target: entry.id,
          reason: `Authorized ${entry.format} report export.`,
          prevVal: '—',
          newVal: `${entry.filename} (${entry.rows} rows)`,
          summary: `Exported ${entry.rows} records as ${entry.format} (${entry.filename}) for ${entry.branch}.`,
        }),
      };
    }

    case 'readNotice':
      return !state.noticeRead ? { ...state, noticeRead: true } : state;

    default:
      return state;
  }
}

function readStored() {
  if (EMBED) return null;
  try {
    const stored = JSON.parse(localStorage.getItem(KEY));
    return stored?.version === 4 ? stored : null;
  } catch {
    return null;
  }
}

let snapshot = readStored() ?? newDemo('before-repayment');
const listeners = new Set();
const publish = (next) => {
  snapshot = next;
  listeners.forEach((l) => l());
};

function readSession() {
  if (EMBED) return null;
  try {
    const stored = localStorage.getItem(SESSION_KEY);
    return stored ? accountById(stored, snapshot) : null;
  } catch {
    return null;
  }
}

let sessionSnapshot = readSession();
const sessionListeners = new Set();
const publishSession = (next) => {
  sessionSnapshot = next;
  sessionListeners.forEach((l) => l());
};

if (typeof window !== 'undefined' && !EMBED) {
  window.addEventListener('storage', (event) => {
    if (event.key === KEY || event.key === null) {
      publish(readStored() ?? newDemo('before-repayment'));
      publishSession(readSession());
    }
    if (event.key === SESSION_KEY || event.key === null) publishSession(readSession());
  });
}

export const getDemo = () => snapshot;
export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

let cachedSessionRef = null;
let cachedSessionSource = null;
let cachedSessionState = null;

export const getSession = () => {
  // Dynamically resolve branch assignment & status from live store while keeping a stable cached snapshot reference for React 19 useSyncExternalStore
  if (!sessionSnapshot) return null;
  if (cachedSessionSource === sessionSnapshot && cachedSessionState === snapshot && cachedSessionRef) {
    return cachedSessionRef;
  }
  cachedSessionSource = sessionSnapshot;
  cachedSessionState = snapshot;
  cachedSessionRef = accountById(sessionSnapshot.id, snapshot) ?? sessionSnapshot;
  return cachedSessionRef;
};
export function subscribeSession(listener) {
  sessionListeners.add(listener);
  return () => sessionListeners.delete(listener);
}

export function signInAccount(account) {
  if (!account) return null;
  const resolved = accountById(account.id, snapshot) ?? account;
  if (resolved.status === 'inactive') return null;
  if (!EMBED) try { localStorage.setItem(SESSION_KEY, resolved.id); } catch { /* Session active in memory. */ }
  publishSession(resolved);
  return resolved;
}

export function signOutAccount() {
  if (!EMBED) try { localStorage.removeItem(SESSION_KEY); } catch { /* Session cleared. */ }
  publishSession(null);
}

/** Build a demo state by replaying actions on a fresh scenario. An action may be a function of the current state. */
export function buildState(scenario, actions = []) {
  return actions.reduce((state, action) => update(state, typeof action === 'function' ? action(state) : action), newDemo(scenario));
}

/** Replace the whole ledger (story frames, or "open this moment in the full app"). */
export function replaceDemo(next) {
  if (!EMBED) try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* In-memory demo active. */ }
  publish(next);
}

export function isModified(state) {
  return Boolean(
    state.cutoffPassed ||
    state.offline ||
    state.handovers.length > 1 ||
    state.outbox?.length ||
    state.importedBorrowers?.length ||
    state.branches.length > 2 ||
    state.staff.length > 3 ||
    state.transactions.length > 6 ||
    state.closings.length > 2 ||
    state.approvals.length > 1,
  );
}

export async function dispatch(action) {
  function commit() {
    const current = readStored() ?? snapshot;
    const next = update(current, action);
    if (next === current) return false;
    if (!EMBED) try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* In-memory demo active. */ }
    publish(next);
    // Refresh session snapshot so manager branch reassignment takes effect live!
    if (sessionSnapshot) {
      const updatedAcc = accountById(sessionSnapshot.id, next);
      if (updatedAcc?.status === 'inactive') {
        if (!EMBED) try { localStorage.removeItem(SESSION_KEY); } catch {}
        publishSession(null);
      } else if (updatedAcc) {
        publishSession(updatedAcc);
      }
    }
    return true;
  }

  return navigator.locks && !EMBED ? navigator.locks.request(KEY, commit) : commit();
}
