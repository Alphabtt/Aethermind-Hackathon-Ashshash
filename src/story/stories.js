// The four guided stories. Each step describes:
//   account / route  – who is signed in and which screen is shown (no account = login page)
//   pre              – ledger actions applied only for this step
//   commit           – ledger actions that happened in this step and carry into later steps
//   overlay / ops    – drawer to open and scripted UI actions (type / click) to play
//   highlight        – element to spotlight;  detail – the "what / why / next" note
// Text is always { bn, en }.

const amina = 'amina';
const confirmAminaCash = (state) => ({ type: 'confirmCashDraft', borrowerId: amina, code: state.cashDrafts?.[amina]?.code, channel: 'sms', actorId: 'FO-201' });
const walletPaid = { type: 'walletAttempt', borrowerId: amina, amount: 300, outcome: 'confirmed' };
const cashDraft = { type: 'saveCashDraft', borrowerId: amina, amount: 200, actorId: 'FO-201' };

const loginStep = (role, portal, id, password, who) => ({
  account: null,
  route: `signin/${portal}`,
  ops: [
    { do: 'type', target: { sel: 'form.auth-form input[autocomplete="username"]' }, value: id },
    { do: 'type', target: { sel: 'form.auth-form input[autocomplete="current-password"]' }, value: password },
  ],
  highlight: { sel: '.auth-submit' },
  title: { bn: 'লগইন', en: 'Signing in' },
  body: {
    bn: `${who.bn} আইডি ${id} আর পাসকোড দিয়ে ঢোকেন। পাতা সবার জন্য একটাই, তবে ঢোকার পর যে যার নিজের কাজের জায়গাটাই দেখেন।`,
    en: `${who.en} signs in with ID ${id}. It’s the same page everyone uses, but each person lands in their own workspace.`,
  },
  detail: {
    why: { bn: 'কে কোন শাখার, কোন রেকর্ড দেখতে পারবেন, সেটা লগইন থেকেই ঠিক হয়।', en: 'Who you are decides which branch and which records you can see.' },
  },
});

export const STORIES = [
  {
    id: 'borrower',
    role: 'borrower',
    accountId: 'MF-1042',
    homeRoute: 'borrower',
    device: 'phone',
    scenario: 'before-repayment',
    base: [],
    initials: 'AA',
    tone: 'blue',
    name: { bn: 'আমিনা আক্তার', en: 'Amina Akter' },
    roleLabel: { bn: 'ঋণগ্রহীতা', en: 'Borrower' },
    summary: {
      bn: 'এ সপ্তাহে ৫০০ টাকা কিস্তি। ৩০০ দেন মোবাইল ওয়ালেটে, ২০০ নগদে। দুটোর রসিদই ফোনে আসে।',
      en: '৳500 due this week. She pays ৳300 by mobile wallet and ৳200 in cash, and gets both receipts on her phone.',
    },
    steps: [
      {
        account: null,
        route: 'signin/borrower',
        ops: [
          { do: 'type', target: { sel: 'form.auth-form input[autocomplete="username"]' }, value: 'MF-1042' },
          { do: 'type', target: { sel: 'form.auth-form input[autocomplete="current-password"]' }, value: 'amina1042' },
        ],
        highlight: { sel: '.auth-submit' },
        title: { bn: 'লগইন', en: 'Signing in' },
        body: {
          bn: 'আমিনা ফোনে আশ্বাস খোলেন। সদস্য নম্বর MF-1042 আর পাসকোড দিলেই নিজের হিসাবে ঢুকে যান।',
          en: 'Amina opens Ashshash on her phone, types her member number MF-1042 and her passcode, and she’s in.',
        },
        detail: {
          why: {
            bn: 'জামাল, ম্যানেজার, হেড অফিস সবাই এই পাতা দিয়েই ঢোকেন। তবে আমিনা শুধু নিজের হিসাবটাই দেখেন।',
            en: 'Jamal, the manager and head office use this same page, but Amina only ever sees her own account.',
          },
        },
      },
      {
        account: 'MF-1042', route: 'borrower',
        highlight: { sel: '.balance-split' },
        title: { bn: 'এ সপ্তাহের কিস্তি ৫০০ টাকা', en: '৳500 due this week' },
        body: {
          bn: 'প্রথম পাতাতেই লেখা, এ সপ্তাহে ৫০০ টাকা দিতে হবে। এখনো এক টাকাও জমা পড়েনি। আগে এটুকু জানতে পাসবই নিয়ে বসতে হতো।',
          en: 'The first screen says it plainly: ৳500 due this week, nothing paid yet. She used to sit down with her passbook to work that out.',
        },
        detail: {
          why: {
            bn: 'কিছু টাকা দেওয়ার পর কত বাকি থাকল, গোলমালটা সাধারণত সেখান থেকেই শুরু হয়।',
            en: 'Working out what’s left after a part payment is where most mix-ups start.',
          },
        },
      },
      {
        account: 'MF-1042', route: 'borrower',
        overlay: { type: 'walletPay', id: amina },
        highlight: { sel: '.preset-row', inDialog: true },
        title: { bn: 'আজ ৩০০ টাকা দিয়ে রাখা', en: 'Paying ৳300 today' },
        body: {
          bn: 'আজ হাতে ৩০০ টাকা আছে। শুক্রবারের জন্য বসে না থেকে আমিনা ওটুকু এখনই মোবাইল ওয়ালেট থেকে দিয়ে দেন।',
          en: 'She has ৳300 today. Rather than wait for Friday, she pays it now from her mobile wallet.',
        },
        detail: {
          why: {
            bn: 'যখন যা হাতে আসে, তখনই দিয়ে রাখা যায়। ডেমোতে ওয়ালেটটা আসল নয়।',
            en: 'She can pay whatever she has, whenever she has it. The wallet isn’t real in this demo.',
          },
        },
      },
      {
        branch: true,
        account: 'MF-1042', route: 'borrower',
        pre: [{ type: 'walletAttempt', borrowerId: amina, amount: 300, outcome: 'failed' }],
        highlight: { sel: 'section.card--warn' },
        title: { bn: 'পেমেন্ট আটকে গেলে', en: 'If the payment fails' },
        body: {
          bn: 'মাঝে মাঝে নেটওয়ার্কের জন্য পেমেন্ট আটকে যায়। তখন বাকি ৫০০-ই থাকে, ভুল করে কিছু জমা দেখায় না। আমিনা পরে আবার চেষ্টা করেন।',
          en: 'Now and then the network drops and a payment fails. Her balance stays at ৳500, nothing is marked paid by mistake, and she tries again later.',
        },
        detail: {
          why: {
            bn: 'যে টাকা আসেনি, সেটা হিসাবে ঢোকে না।',
            en: 'Money that never arrived never shows up as paid.',
          },
        },
      },
      {
        account: 'MF-1042', route: 'borrower',
        commit: [walletPaid],
        highlight: { sel: '.balance-split' },
        title: { bn: 'বাকি রইল ২০০', en: '৳200 left' },
        body: {
          bn: 'এবার টাকা চলে যায়। সঙ্গে সঙ্গে রসিদ আসে (W-J6MT), বাকি দেখায় ২০০। জামালের ফোনেও এখন একই হিসাব।',
          en: 'This time it goes through. A receipt comes straight back (W-J6MT) and the balance reads ৳200. Jamal’s phone shows the same.',
        },
        detail: {
          why: {
            bn: 'জামাল জানেন তাঁকে ২০০ টাকা নিতে হবে, পুরো ৫০০ নয়।',
            en: 'Jamal knows to collect ৳200, not the full ৳500.',
          },
        },
      },
      {
        branch: true,
        account: 'MF-1042', route: 'borrower/help',
        highlight: { sel: 'main .help-actions button', text: 'Private callback' },
        title: { bn: 'বাকিটা দিতে না পারলে', en: 'If she can’t pay the rest' },
        body: {
          bn: 'কোনো সপ্তাহে টাকা না জুটলে আমিনা সেটা সমিতির সবার সামনে বলতে চান না। এখান থেকে চুপচাপ একটা কলব্যাক চাইতে পারেন, শাখা থেকে ফোন আসবে।',
          en: 'If she’s short one week, Amina doesn’t want to say so in front of the whole Shomiti. She can quietly ask for a callback here, and the branch phones her.',
        },
        detail: {
          why: {
            bn: 'অসুবিধার কথা আগে জানা গেলে খেলাপি হওয়ার আগেই একটা ব্যবস্থা করা যায়। আসল শেষ তারিখ বদলায় না।',
            en: 'Hearing about trouble early means something can be worked out before she falls behind. Her original due date doesn’t change.',
          },
        },
      },
      {
        account: 'MF-1042', route: 'borrower',
        pre: [cashDraft],
        highlight: { sel: '.notice-banner--terra' },
        title: { bn: 'সমিতির দিন নগদ ২০০', en: '৳200 cash at the meeting' },
        body: {
          bn: 'সমিতির দিন আমিনা জামালের হাতে ২০০ টাকা দেন। জামাল নিজের ফোনে অঙ্কটা লেখেন। তখনই আমিনার ফোনে প্রশ্ন আসে, সত্যিই কি ২০০ দিয়েছেন?',
          en: 'At the Shomiti meeting Amina hands Jamal ৳200. He types the amount into his phone, and Amina’s phone asks: did you really pay ৳200?',
        },
        who: [
          { person: 'amina', bn: 'আমিনা টাকা দেন', en: 'Amina pays' },
          { person: 'jamal', bn: 'জামাল অঙ্ক লেখেন', en: 'Jamal enters it' },
        ],
        detail: {
          why: {
            bn: 'আমিনা হ্যাঁ না বললে টাকাটা জমা হয় না।',
            en: 'Nothing is recorded until Amina says yes.',
          },
        },
      },
      {
        account: 'MF-1042', route: 'borrower',
        pre: [cashDraft],
        overlay: { type: 'cashConfirm', id: amina },
        highlight: { sel: '.sms-phone', inDialog: true },
        badge: { bn: 'আমিনার ফোনে', en: 'On Amina’s phone' },
        title: { bn: 'কোডটা জামালকে বলা', en: 'Reading the code to Jamal' },
        body: {
          bn: 'আমিনার ফোনে বাংলায় SMS আসে, তাতে টাকার অঙ্ক আর চার অঙ্কের একটা কোড। বাটন ফোনেও আসে। অঙ্ক মিললে আমিনা কোডটা মুখে বলেন, জামাল তাঁর ফোনে লেখেন।',
          en: 'A Bangla SMS arrives with the amount and a four-digit code. It works on a button phone too. If the amount is right, Amina reads the code out and Jamal types it in.',
        },
        who: [
          { person: 'amina', bn: 'আমিনা কোড বলেন', en: 'Amina reads the code' },
          { person: 'jamal', bn: 'জামাল লেখেন', en: 'Jamal types it' },
        ],
        detail: {
          why: {
            bn: 'অঙ্ক ভুল হলে আমিনা কোড দেবেন না, টাকাও জমা হবে না।',
            en: 'If the amount is wrong, she simply doesn’t give the code.',
          },
        },
      },
      {
        account: 'MF-1042', route: 'borrower',
        commit: [cashDraft, confirmAminaCash],
        highlight: { sel: 'section.notice-banner' },
        title: { bn: 'কিস্তি শোধ', en: 'Paid for the week' },
        body: {
          bn: 'কোড মিলে যায়। ২০০ টাকা জমা হয়, রসিদ C-K7Q4। এ সপ্তাহের কিস্তি শেষ, ফোনে বাংলায় রসিদের খবরও চলে আসে।',
          en: 'The code matches. ৳200 goes in as receipt C-K7Q4, this week is paid off, and a Bangla receipt message lands on her phone.',
        },
        detail: {
          why: {
            bn: 'রসিদ ফোনেই থাকে। হাতে লেখা খাতার মতো হারানোর ভয় নেই।',
            en: 'The receipt lives on her phone, so it can’t go missing like a handwritten slip.',
          },
        },
      },
      {
        account: 'MF-1042', route: 'borrower',
        overlay: { type: 'noticeReceipt', receiptId: 'C-K7Q4' },
        highlight: { sel: 'dialog[open] .receipt-detail' },
        title: { bn: 'রসিদটা খুলে দেখা', en: 'Opening the receipt' },
        body: {
          bn: 'রসিদে টাকার অঙ্ক, তারিখ, নগদ না ওয়ালেট, কে নিয়েছেন, সব লেখা। ঋণ শোধ হয়ে গেলেও রসিদ মুছে যায় না।',
          en: 'The receipt has the amount, the date, cash or wallet, and who took it. It’s still there after the loan is paid off.',
        },
        detail: {
          why: {
            bn: 'পরে কেউ প্রশ্ন তুললে আমিনা এটাই দেখাবেন।',
            en: 'If anyone questions it later, this is what Amina shows them.',
          },
        },
      },
      {
        account: 'MF-1042', route: 'borrower/passbook',
        highlight: { sel: 'main section.card' },
        title: { bn: 'পুরো পাসবই ফোনে', en: 'The whole passbook on her phone' },
        body: {
          bn: 'সব সপ্তাহের কিস্তি আর রসিদ তারিখ ধরে সাজানো। কাগজের পাসবই বৃষ্টিতে ভিজে গেলেও হিসাবটা থেকে যায়।',
          en: 'Every week’s installment and receipt, in date order. If the paper passbook gets soaked in the rain, the record survives.',
        },
        detail: {
          why: {
            bn: 'আগের মাসের কোনো রসিদ খুঁজতে হলেও এখানেই পাওয়া যায়।',
            en: 'Even a receipt from months ago is easy to find.',
          },
        },
      },
      {
        account: 'MF-1042', route: 'borrower/help',
        highlight: { sel: 'main .help-actions button', text: 'Report dispute' },
        title: { bn: 'কিছু ভুল চোখে পড়লে', en: 'If something looks wrong' },
        body: {
          bn: 'কোনো এন্ট্রি ভুল মনে হলে আমিনা এখান থেকেই শাখাকে জানান। যাচাই শেষ না হওয়া পর্যন্ত ওই টাকার জন্য কেউ তাঁর দরজায় আসবে না।',
          en: 'If an entry looks wrong, Amina reports it from here. Until the branch has checked it, nobody turns up at her door asking for that money.',
        },
        detail: {
          why: {
            bn: 'হাতে লেখা খাতায় ভুল হলে আগে প্রমাণ করার কোনো উপায় ছিল না।',
            en: 'With a handwritten booklet, there was no way to prove a mistake.',
          },
        },
      },
    ],
  },

  {
    id: 'officer',
    role: 'officer',
    accountId: 'FO-201',
    homeRoute: 'officer',
    device: 'laptop',
    scenario: 'before-repayment',
    base: [walletPaid],
    initials: 'JH',
    tone: 'terra',
    name: { bn: 'জামাল হোসেন', en: 'Jamal Hossain' },
    roleLabel: { bn: 'মাঠকর্মী', en: 'Field officer' },
    summary: {
      bn: 'সমিতিতে গিয়ে নগদ নেন। টাকা খাতায় ওঠে তখনই, যখন ঋণগ্রহীতা নিজে SMS-এর কোড দেন।',
      en: 'Collects cash at the Shomiti. It only goes on record once the borrower gives the SMS code.',
    },
    steps: [
      loginStep('officer', 'officer', 'FO-201', 'officer201', { bn: 'জামাল', en: 'Jamal' }),
      {
        account: 'FO-201', route: 'officer',
        highlight: { sel: '.kpi-grid' },
        title: { bn: 'আজ কার কাছে যেতে হবে', en: 'Who to visit today' },
        body: {
          bn: 'সকালে বেরোনোর আগে জামাল দেখে নেন কতজনের কিস্তি বাকি, কতজন আগেই দিয়ে দিয়েছেন, আর কারা কিছুটা দিয়েছেন।',
          en: 'Before heading out, Jamal checks how many people still owe, who has already paid, and who has paid part.',
        },
        detail: {
          why: {
            bn: 'কেউ ওয়ালেটে টাকা দিলে সেটা সঙ্গে সঙ্গে এখানে ধরা পড়ে।',
            en: 'A wallet payment shows up here the moment it’s made.',
          },
        },
      },
      {
        account: 'FO-201', route: 'officer',
        highlight: { sel: 'tr', text: 'MF-1048' },
        title: { bn: 'সালমার কাছে যেতে হবে না', en: 'No need to visit Salma' },
        body: {
          bn: 'সালমা আগেই পুরো কিস্তি দিয়ে দিয়েছেন। তাঁর ঘরে লেখা “আদায়ের প্রয়োজন নেই”, তাই জামাল তাঁর কাছে আর টাকা চাইবেন না।',
          en: 'Salma has already paid in full. Her row says “No collection needed”, so Jamal won’t ask her for money again.',
        },
        detail: {
          why: {
            bn: 'যে টাকা আগেই দেওয়া, সেটা আবার চাইলে মানুষ সবচেয়ে বেশি কষ্ট পান।',
            en: 'Being asked again for money you’ve already paid is what upsets borrowers most.',
          },
        },
      },
      {
        account: 'FO-201', route: 'officer',
        highlight: { sel: 'tr', text: 'MF-1042' },
        title: { bn: 'আমিনার কাছে শুধু ২০০', en: 'Only ৳200 from Amina' },
        body: {
          bn: 'আমিনা সকালেই ৩০০ টাকা ওয়ালেটে দিয়েছেন, রসিদ W-J6MT এই সারিতেই দেখা যাচ্ছে। জামাল জানেন, তাঁকে নিতে হবে বাকি ২০০।',
          en: 'Amina paid ৳300 by wallet this morning, and receipt W-J6MT is right there in her row. Jamal knows he only needs the other ৳200.',
        },
        detail: {
          why: {
            bn: 'নগদ আর ওয়ালেট আলাদা খাতায় থাকলে ঠিক এই হিসাবটাই গুলিয়ে যেত।',
            en: 'If cash and wallet lived in separate books, this is exactly what would get mixed up.',
          },
        },
      },
      {
        account: 'FO-201', route: 'officer',
        ops: [{ do: 'type', target: { sel: 'input[aria-label^="Actual cash for Amina"]' }, value: '200' }],
        highlight: { sel: 'input[aria-label^="Actual cash for Amina"]' },
        badge: { bn: 'জামাল লিখছেন', en: 'Jamal types' },
        title: { bn: 'হাতে পাওয়া টাকাটা লেখা', en: 'Typing in the cash' },
        body: {
          bn: 'ঘরটা ইচ্ছে করেই ফাঁকা রাখা। আমিনা যা দিলেন, জামাল গুনে ঠিক সেটাই লেখেন, ২০০।',
          en: 'The box is left empty on purpose. Jamal counts what Amina gave him and types exactly that: 200.',
        },
        who: [
          { person: 'amina', bn: 'আমিনা টাকা দেন', en: 'Amina hands over cash' },
          { person: 'jamal', bn: 'জামাল গুনে লেখেন', en: 'Jamal counts and types' },
        ],
        detail: {
          why: {
            bn: 'অঙ্ক আগে থেকে বসানো থাকলে না দেখেই ঠিক বলে দেওয়া সহজ হয়ে যায়।',
            en: 'A pre-filled amount is too easy to accept without checking.',
          },
        },
      },
      {
        account: 'FO-201', route: 'officer',
        commit: [cashDraft],
        overlay: { type: 'cashConfirm', id: amina },
        highlight: { sel: '.sms-phone', inDialog: true },
        badge: { bn: 'যায় আমিনার ফোনে', en: 'Goes to Amina’s phone' },
        title: { bn: 'কোড যায় আমিনার ফোনে', en: 'The code goes to Amina' },
        body: {
          bn: 'জামাল নিশ্চিত করতে চাইলেই আমিনার ফোনে একটা SMS যায়, তাতে ২০০ টাকা আর একটা কোড। কোডটা জামাল পান না। ডেমোতে বোঝানোর জন্য SMS-টা এখানে দেখানো হচ্ছে।',
          en: 'When Jamal asks to confirm, Amina gets an SMS with ৳200 and a code. Jamal doesn’t get the code. The SMS is shown here only so you can see it.',
        },
        who: [
          { person: 'jamal', bn: 'জামাল নিশ্চিত করতে চান', en: 'Jamal asks to confirm' },
          { person: 'amina', bn: 'কোড পান আমিনা', en: 'Amina gets the code' },
        ],
        detail: {
          why: {
            bn: 'কোড আমিনার হাতে থাকে, তাই তাঁর সম্মতি ছাড়া কিছু জমা হয় না।',
            en: 'The code is in Amina’s hands, so nothing goes in without her say-so.',
          },
        },
      },
      {
        account: 'FO-201', route: 'officer',
        overlay: { type: 'cashConfirm', id: amina },
        ops: [
          { do: 'type', target: { sel: 'dialog[open] input[placeholder^="e.g."]' }, value: '1111' },
          { do: 'click', target: { sel: 'dialog[open] .form-actions button', text: 'Verify' }, pause: 400 },
        ],
        highlight: { sel: 'dialog[open] [role="status"]' },
        badge: { bn: 'জামাল লিখলেন ১১১১', en: 'Jamal typed 1111' },
        title: { bn: 'ভুল কোড দিলে', en: 'With the wrong code' },
        body: {
          bn: 'ধরা যাক জামাল ভুল শুনলেন, লিখলেন ১১১১। অ্যাপ টাকা জমা নেয় না, যেমন ছিল তেমনই অপেক্ষায় থাকে।',
          en: 'Say Jamal mishears and types 1111. The app won’t take the money; it just keeps waiting.',
        },
        who: [
          { person: 'amina', bn: 'আমিনা কোড বলেন', en: 'Amina reads the code' },
          { person: 'jamal', bn: 'জামাল ভুল লেখেন', en: 'Jamal mistypes it' },
        ],
        detail: {
          why: {
            bn: 'আমিনার কোড ছাড়া জামাল নিজে থেকে কোনো নগদ জমা দেখাতে পারেন না।',
            en: 'Without Amina’s code, Jamal can’t record any cash on his own.',
          },
        },
      },
      {
        account: 'FO-201', route: 'officer',
        overlay: { type: 'cashConfirm', id: amina },
        ops: [
          { do: 'type', target: { sel: 'dialog[open] input[placeholder^="e.g."]' }, value: (state) => state.cashDrafts?.[amina]?.code ?? '' },
          { do: 'click', target: { sel: 'dialog[open] .form-actions button', text: 'Verify' }, pause: 500 },
        ],
        commit: [confirmAminaCash],
        highlight: { sel: 'dialog[open] .detail-flag--good' },
        badge: { bn: 'জামাল ঠিক কোড লিখলেন', en: 'Jamal typed the right code' },
        title: { bn: 'ঠিক কোডে টাকা জমা', en: 'The right code records it' },
        body: {
          bn: 'আমিনা আবার কোডটা বলেন। এবার জামাল ঠিক লেখেন, ২০০ টাকা জমা হয়, রসিদ C-K7Q4। আমিনার এ সপ্তাহে আর কিছু বাকি নেই।',
          en: 'Amina reads the code again. This time Jamal gets it right, ৳200 is recorded as receipt C-K7Q4, and Amina owes nothing more this week.',
        },
        who: [
          { person: 'amina', bn: 'আমিনা কোড বলেন', en: 'Amina reads the code' },
          { person: 'jamal', bn: 'জামাল ঠিক লেখেন', en: 'Jamal types it right' },
        ],
        detail: {
          why: {
            bn: 'কিস্তি, বাকি আর রসিদ একসাথে বদলায়, একটা হয়ে আরেকটা আটকে থাকে না।',
            en: 'The installment, balance and receipt change together, never one without the others.',
          },
        },
      },
      {
        account: 'FO-201', route: 'officer',
        overlay: { type: 'cashConfirm', id: amina },
        ops: [{ do: 'click', target: { sel: 'dialog[open] button', text: 'Test retry' } }],
        highlight: { sel: 'dialog[open] [role="status"]' },
        title: { bn: 'আবার চাপলে কী হয়', en: 'If he taps again' },
        body: {
          bn: 'নেট খারাপ থাকলে জামাল হয়তো বোতামটা আবার চাপবেন। তাতে নতুন করে টাকা জমা হয় না, আগের রসিদ C-K7Q4-ই ফিরে আসে।',
          en: 'On a bad connection Jamal might tap the button again. Nothing is added twice; the same receipt, C-K7Q4, comes back.',
        },
        detail: {
          why: {
            bn: 'একই টাকা দুবার জমা দেখালে পরে শাখার হিসাব মেলে না।',
            en: 'Counting the same cash twice would throw the branch’s books off later.',
          },
        },
      },
      {
        account: 'FO-201', route: 'officer',
        highlight: { sel: 'tr', text: 'MF-1042' },
        title: { bn: 'আমিনার ঘরে “পোস্ট”', en: 'Amina’s row: done' },
        body: {
          bn: 'আমিনার সারিতে এখন লেখা “পোস্ট · C-K7Q4”। আজকের তালিকা থেকে তাঁর নাম সরে গেছে।',
          en: 'Amina’s row now reads “Posted · C-K7Q4”, and she’s off today’s list.',
        },
        detail: {
          why: {
            bn: 'পরের বাড়িতে যাওয়ার সময় তালিকায় শুধু তাঁরাই থাকেন, যাঁদের সত্যিই বাকি।',
            en: 'The list for the next house only has people who really still owe.',
          },
        },
      },
      {
        account: 'FO-201', route: 'officer/shift',
        highlight: { sel: 'main section.card' },
        title: { bn: 'শাখায় জমা দেওয়ার টাকা', en: 'Cash to take back to the branch' },
        body: {
          bn: 'দিনের শেষে জামালের শিফটে দেখা যায় হাতে ২০০ টাকা নগদ। শাখায় ফিরে এই টাকা তিনি ফারহানার হাতে দেবেন।',
          en: 'At the end of the day Jamal’s shift shows ৳200 in cash. Back at the branch, he hands it to Farhana.',
        },
        detail: {
          why: {
            bn: 'অ্যাপের হিসাব আর হাতের নগদ আলাদা দেখা যায়, তাই শাখায় গুনে মেলানো সহজ।',
            en: 'The app’s figure and the cash in hand are kept apart, so the branch can check one against the other.',
          },
        },
      },
    ],
  },

  {
    id: 'manager',
    role: 'manager',
    accountId: 'BM-101',
    homeRoute: 'manager/handover',
    device: 'laptop',
    scenario: 'at-handover',
    base: [],
    initials: 'FR',
    tone: 'blue',
    name: { bn: 'ফারহানা রহমান', en: 'Farhana Rahman' },
    roleLabel: { bn: 'শাখা ব্যবস্থাপক', en: 'Branch manager' },
    summary: {
      bn: 'গুনে দেখেন ২০ টাকা কম। আমিনার রসিদে হাত না দিয়েই ব্যাপারটা মিটিয়ে দিন বন্ধ করেন।',
      en: 'Finds the cash ৳20 short, sorts it out without touching Amina’s receipt, and closes the day.',
    },
    steps: [
      loginStep('manager', 'manager', 'BM-101', 'branch101', { bn: 'ফারহানা', en: 'Farhana' }),
      {
        account: 'BM-101', route: 'manager',
        highlight: { sel: '.kpi-grid' },
        title: { bn: 'কেন্দ্রীয় শাখার আজকের হিসাব', en: 'Central Branch today' },
        body: {
          bn: 'ফারহানা শুধু নিজের শাখাটাই দেখেন: আজ কত আদায় হলো, কত নগদ আসার কথা, কোন কেস খোলা পড়ে আছে।',
          en: 'Farhana only sees her own branch: what came in today, how much cash should arrive, and which cases are still open.',
        },
        detail: {
          why: {
            bn: 'অন্য শাখার কাগজ তাঁর পর্দায় আসে না।',
            en: 'Other branches’ records never reach her screen.',
          },
        },
      },
      {
        account: 'BM-101', route: 'manager/handover',
        highlight: { sel: 'section.card', text: 'Branch cash reconciliation' },
        title: { bn: 'আসার কথা ২০০ টাকা', en: '৳200 should come in' },
        body: {
          bn: 'আমিনা নিজে ২০০ টাকা নিশ্চিত করেছেন, তাই অ্যাপ জানে জামালের কাছ থেকে ২০০ টাকা নগদ আসার কথা। ওয়ালেটের ৩০০ আলাদা ধরা আছে।',
          en: 'Amina confirmed her ৳200 herself, so the app knows ৳200 in cash should come from Jamal. The ৳300 wallet payment is counted separately.',
        },
        detail: {
          why: {
            bn: 'কত আসার কথা, সেটা বের করতে কাউকে শিট যোগ করতে বসতে হয় না।',
            en: 'Nobody has to sit and add up sheets to know what to expect.',
          },
        },
      },
      {
        account: 'BM-101', route: 'manager/handover',
        overlay: { type: 'handover', branchId: 'central' },
        ops: [{ do: 'type', target: { sel: 'dialog[open] input[type="number"]' }, value: '180' }],
        highlight: { sel: 'dialog[open] input[type="number"]' },
        title: { bn: 'গুনে পাওয়া গেল ১৮০', en: 'She counts ৳180' },
        body: {
          bn: 'জামালের দেওয়া টাকা গুনে ফারহানা পান ১৮০। যা পেলেন, সেটাই লেখেন।',
          en: 'Farhana counts the cash Jamal handed in. It comes to ৳180, and that’s what she enters.',
        },
        who: [
          { person: 'jamal', bn: 'জামাল টাকা দেন', en: 'Jamal hands in cash' },
          { person: 'farhana', bn: 'ফারহানা গুনে লেখেন', en: 'Farhana counts and enters it' },
        ],
        badge: { bn: 'ফারহানা লিখছেন', en: 'Farhana types' },
        detail: {
          why: {
            bn: 'গোনা টাকা আর খাতার টাকা আলাদা লেখা থাকে, একটা দিয়ে আরেকটা ঢাকা যায় না।',
            en: 'Counted cash and ledger cash are recorded separately, so one can’t cover for the other.',
          },
        },
      },
      {
        account: 'BM-101', route: 'manager/handover',
        commit: [{ type: 'addHandover', branchId: 'central', amount: 180, actorId: 'BM-101' }],
        highlight: { sel: '.detail-flag', text: 'receipt protected' },
        title: { bn: '২০ টাকা কম, আমিনার রসিদ ঠিক আছে', en: '৳20 short, Amina’s receipt still good' },
        body: {
          bn: '২০ টাকা কম পড়েছে। এটা কর্মীদের মধ্যে খুঁজে বের করার বিষয়। আমিনার রসিদ C-K7Q4 যেমন ছিল তেমনই থাকে, তাঁর কাছে কেউ আবার টাকা চাইতে যাবে না।',
          en: 'It’s ৳20 short. That’s for the staff to sort out. Amina’s receipt C-K7Q4 stays as it is, and nobody goes back to her for the money.',
        },
        detail: {
          why: {
            bn: 'কাগজে বোঝা যেত না টাকাটা কার দিক থেকে কম পড়ল।',
            en: 'On paper, nobody could tell whose side the money went missing on.',
          },
        },
      },
      {
        account: 'BM-101', route: 'manager/handover',
        commit: [{ type: 'assignException', exceptionId: 'EXC-HO-CENTRAL', actorId: 'NGO-001' }],
        highlight: { sel: '.notice-banner--terra' },
        title: { bn: 'হেড অফিস থেকে বার্তা', en: 'A note from head office' },
        body: {
          bn: 'হেড অফিস ঘাটতিটা দেখেছে। ফারহানাকে আবার গুনে দেখতে বলেছে, অনুরোধটা এখানেই এসেছে।',
          en: 'Head office has seen the shortage and asked Farhana to count again. The request shows up right here.',
        },
        who: [
          { person: 'office', bn: 'হেড অফিস পাঠায়', en: 'Head office sends it' },
          { person: 'farhana', bn: 'ফারহানা দেখেন', en: 'Farhana sees it' },
        ],
        detail: {
          why: {
            bn: 'ঘাটতির খবর শাখা আর হেড অফিসের মাঝখানে হারিয়ে যায় না।',
            en: 'News of a shortage doesn’t get lost between the branch and head office.',
          },
        },
      },
      {
        account: 'BM-101', route: 'manager/handover',
        commit: [{ type: 'addHandover', branchId: 'central', amount: 20, actorId: 'BM-101' }],
        highlight: { sel: 'section.card', text: 'Physical count log' },
        title: { bn: 'বাকি ২০ টাকা পাওয়া গেল', en: 'The missing ৳20 turns up' },
        body: {
          bn: 'জামাল বাকি ২০ টাকা দিয়ে যান। ফারহানা সেটা দ্বিতীয় গণনা হিসেবে লেখেন। প্রথমবারের ১৮০ মুছে যায় না, দুটোই থেকে যায়।',
          en: 'Jamal hands over the missing ৳20, and Farhana logs it as a second count. The first ৳180 isn’t erased; both stay on record.',
        },
        who: [
          { person: 'jamal', bn: 'জামাল ২০ টাকা দেন', en: 'Jamal hands over ৳20' },
          { person: 'farhana', bn: 'ফারহানা আবার লেখেন', en: 'Farhana logs it' },
        ],
        detail: {
          why: {
            bn: 'পরে কেউ জানতে চাইলে পুরো ঘটনাটা দেখা যায়।',
            en: 'If anyone asks later, the whole sequence is there.',
          },
        },
      },
      {
        account: 'BM-101', route: 'manager/handover',
        commit: [{ type: 'closeBusinessDay', branchId: 'central', actorId: 'BM-101' }],
        highlight: { sel: '.detail-flag--good', text: 'Branch day closed' },
        title: { bn: 'দিন বন্ধ', en: 'Closing the day' },
        body: {
          bn: 'সব মিলে গেলে ফারহানা দিন বন্ধ করেন। কে বন্ধ করলেন আর কখন, সেটা থেকে যায়।',
          en: 'With everything matching, Farhana closes the day. Who closed it and when is kept.',
        },
        detail: {
          why: {
            bn: 'পরে কিছু বদলাতে হলে আলাদা এন্ট্রি হয়, আজকের বন্ধ হিসাবটা বদলায় না।',
            en: 'Any later change goes in as a separate entry; today’s closed figures stay as they were.',
          },
        },
      },
      {
        account: 'BM-101', route: 'manager/approvals',
        pre: [{ type: 'proposeReversal', receiptId: 'W-R4PL', actorId: 'BM-101', reason: 'Borrower Rina Das reported ৳150 as a duplicate wallet entry.' }],
        ops: [{ do: 'click', target: { sel: 'button', text: 'Approve (BM-101)' } }],
        highlight: { sel: '[role="alert"]', text: 'Blocked' },
        title: { bn: 'নিজের প্রস্তাব নিজে পাস করা যায় না', en: 'You can’t approve your own change' },
        body: {
          bn: 'রিনা দাস বলেছেন, তাঁর ১৫০ টাকার একটা এন্ট্রি দুবার উঠেছে। ফারহানা সেটা ঠিক করার প্রস্তাব দেন, কিন্তু নিজেই অনুমোদন দিতে গেলে অ্যাপ আটকে দেয়।',
          en: 'Rina Das says a ৳150 entry of hers went in twice. Farhana proposes the fix, but when she tries to approve it herself, the app stops her.',
        },
        badge: { bn: 'ফারহানা নিজে অনুমোদন দিতে চাইলেন', en: 'Farhana tries to approve her own' },
        detail: {
          why: {
            bn: 'টাকার রেকর্ড একজন একা বদলাতে পারেন না।',
            en: 'No one person can change a money record alone.',
          },
        },
      },
      {
        account: 'BM-101', route: 'manager/approvals',
        pre: [
          { type: 'proposeReversal', receiptId: 'W-R4PL', actorId: 'BM-101', reason: 'Borrower Rina Das reported ৳150 as a duplicate wallet entry.' },
          (state) => ({ type: 'decideApproval', approvalId: state.approvals.find((a) => a.receiptId === 'W-R4PL' && a.status === 'pending')?.id, actorId: 'BM-102', decision: 'approved' }),
        ],
        highlight: { sel: '.version-history' },
        title: { bn: 'রফিকুল অনুমোদন দেন', en: 'Rafiqul approves it' },
        body: {
          bn: 'শাখার আরেকজন, রফিকুল ইসলাম, কাগজপত্র দেখে অনুমোদন দেন। ভুল এন্ট্রিটা মুছে ফেলা হয় না, তার পাশে একটা সংশোধনী যোগ হয়।',
          en: 'Rafiqul Islam, another officer at the branch, checks the papers and approves. The wrong entry isn’t deleted; a correction is added next to it.',
        },
        who: [
          { person: 'farhana', bn: 'ফারহানা প্রস্তাব দেন', en: 'Farhana proposes' },
          { person: 'rafiqul', bn: 'রফিকুল অনুমোদন দেন', en: 'Rafiqul approves' },
        ],
        detail: {
          why: {
            bn: 'পরে অডিটে দেখা যায় কে চেয়েছিলেন আর কে অনুমোদন দিয়েছিলেন।',
            en: 'An audit later shows who asked for it and who signed it off.',
          },
        },
      },
      {
        account: 'BM-101', route: 'manager',
        overlay: { type: 'followUpCase', id: 'nasima' },
        highlight: { sel: 'dialog[open] .brac-box' },
        title: { bn: 'নাসিমার নতুন ঋণে AI কী বলে', en: 'What the AI says about Nasima’s new loan' },
        body: {
          bn: 'নাসিমা আগেও ঋণ নিয়েছেন। তাঁর পুরোনো হিসাব দেখে মডেল নতুন ঋণে ঝুঁকির একটা সংকেত দেয়। এটা শুধু পরামর্শ, ঋণ দেবেন কি না ঠিক করেন ফারহানা।',
          en: 'Nasima has borrowed before, so the model looks at her history and gives a risk flag for the new loan. It’s only advice; Farhana decides.',
        },
        detail: {
          why: {
            bn: 'BRAC Dabi গবেষণার তথ্যে শেখানো লজিস্টিক রিগ্রেশন মডেল ঝুঁকির আবেদনগুলো আগেভাগে চোখে আনে। ডেমোতে সংকেতটা সিমুলেটেড।',
            en: 'A logistic regression model trained on BRAC Dabi research data brings risky repeat applications to attention early. The flag is simulated in this demo.',
          },
        },
      },
      {
        account: 'BM-101', route: 'manager',
        overlay: { type: 'followUpCase', id: 'karima' },
        highlight: { sel: 'dialog[open] .brac-box' },
        title: { bn: 'করিমার প্রথম ঋণ', en: 'Karima’s first loan' },
        body: {
          bn: 'করিমা এই প্রথম ঋণ নিচ্ছেন। পুরোনো হিসাব নেই, তাই মডেল আন্দাজে কিছু বলে না। লেখা থাকে “পর্যাপ্ত পূর্ব ঋণ ইতিহাস নেই”, বাকি যাচাই আগের মতোই চলে।',
          en: 'This is Karima’s first loan. With no history to go on, the model doesn’t guess. It says there isn’t enough loan history, and the usual checks carry on.',
        },
        detail: {
          why: {
            bn: 'তথ্য ছাড়া আন্দাজ করলে নতুন কাউকে অকারণে ঝুঁকিপূর্ণ বলে দাগানো হতে পারে।',
            en: 'Guessing without data could unfairly mark a newcomer as risky.',
          },
        },
      },
    ],
  },

  {
    id: 'ngo',
    role: 'ngo_admin',
    accountId: 'NGO-001',
    homeRoute: 'ngo-admin',
    device: 'laptop',
    scenario: 'at-handover',
    base: [{ type: 'addHandover', branchId: 'central', amount: 180, actorId: 'BM-101' }],
    initials: 'SY',
    tone: 'terra',
    name: { bn: 'হেড অফিস (ড. সাবিনা ইয়াসমিন)', en: 'Head office (Dr. Sabina Yasmin)' },
    roleLabel: { bn: 'এনজিও অ্যাডমিন', en: 'NGO admin' },
    summary: {
      bn: 'সব শাখার টাকা এক পাতায় দেখেন। ঘাটতি চোখে পড়লে শাখাকে দেন, মিটে গেলে কেস বন্ধ করেন।',
      en: 'Sees every branch on one page, hands a shortage to the branch, and closes the case once it’s fixed.',
    },
    steps: [
      loginStep('ngo', 'ngo_admin', 'NGO-001', 'ngo001', { bn: 'হেড অফিসের সাবিনা ইয়াসমিন', en: 'Sabina Yasmin at head office' }),
      {
        account: 'NGO-001', route: 'ngo-admin',
        highlight: { sel: '.kpi-grid' },
        title: { bn: 'সব শাখা মিলিয়ে', en: 'All branches together' },
        body: {
          bn: 'হেড অফিসে বসে সাবিনা দেখেন, আজ দুই শাখা মিলে আদায় ১,৬০০ টাকা। নগদ আসার কথা ৬০০, কিন্তু গোনা হয়েছে ৫৮০। কোথাও ২০ টাকা কম।',
          en: 'From head office, Sabina sees ৳1,600 collected across both branches today. ৳600 in cash should have come in, but only ৳580 has been counted. ৳20 is missing somewhere.',
        },
        detail: {
          why: {
            bn: 'প্রতিটা শাখার স্প্রেডশিট জোড়া লাগিয়ে এই সংখ্যা বের করতে হয় না।',
            en: 'Nobody has to stitch branch spreadsheets together to get this number.',
          },
        },
      },
      {
        account: 'NGO-001', route: 'ngo-admin',
        highlight: { sel: 'section.card', text: 'Branch breakdown' },
        title: { bn: 'কোন শাখায় গোলমাল', en: 'Which branch is out' },
        body: {
          bn: 'নদী শাখার হিসাব মিলে গেছে, দিনও বন্ধ। কেন্দ্রীয় শাখা এখনো খোলা, সেখানে ২০ টাকা কম।',
          en: 'River Branch has matched and closed for the day. Central is still open and ৳20 short.',
        },
        detail: {
          why: {
            bn: 'কোথায় নজর দিতে হবে, এক দেখাতেই বোঝা যায়।',
            en: 'One look tells her where to pay attention.',
          },
        },
      },
      {
        account: 'NGO-001', route: 'ngo-admin',
        overlay: { type: 'ngoBranchDetail', id: 'central', date: '2026-11-30' },
        highlight: { sel: 'dialog[open] .layer__body' },
        title: { bn: 'সংখ্যার পেছনের রেকর্ড', en: 'The records behind the number' },
        body: {
          bn: 'কেন্দ্রীয় শাখায় চাপলে আসল লেনদেন আর গণনাগুলো খুলে যায়। সংখ্যাটা কোথা থেকে এল, মিলিয়ে দেখা যায়।',
          en: 'Clicking Central opens the actual payments and counts, so she can see exactly where the number comes from.',
        },
        detail: {
          why: {
            bn: 'রিপোর্টের সংখ্যায় ভরসা করতে হলে তার পেছনের রেকর্ড দেখতে পারা দরকার।',
            en: 'To trust a report, you need to be able to see the records behind it.',
          },
        },
      },
      {
        account: 'NGO-001', route: 'ngo-admin/exceptions',
        overlay: { type: 'ngoExceptionDetail', id: 'EXC-HO-CENTRAL' },
        highlight: { sel: 'dialog[open] .help-actions' },
        title: { bn: 'ফারহানাকে দায়িত্ব দেওয়া', en: 'Handing it to Farhana' },
        body: {
          bn: 'সাবিনা কেসটা খোলেন, প্রমাণ দেখেন, তারপর ফারহানাকে আবার গুনে দেখতে বলে কেসটা তাঁর নামে দেন।',
          en: 'Sabina opens the case, looks at the evidence, and assigns it to Farhana with a request to count again.',
        },
        who: [
          { person: 'office', bn: 'সাবিনা দায়িত্ব দেন', en: 'Sabina assigns it' },
          { person: 'farhana', bn: 'ফারহানা পান', en: 'Farhana receives it' },
        ],
        detail: {
          why: {
            bn: 'কেসটা কার হাতে আছে, সেটা সবসময় পরিষ্কার থাকে।',
            en: 'It’s always clear whose hands the case is in.',
          },
        },
      },
      {
        account: 'NGO-001', route: 'ngo-admin',
        commit: [
          { type: 'assignException', exceptionId: 'EXC-HO-CENTRAL', actorId: 'NGO-001' },
          { type: 'addHandover', branchId: 'central', amount: 20, actorId: 'BM-101' },
          { type: 'closeBusinessDay', branchId: 'central', actorId: 'BM-101' },
        ],
        highlight: { sel: '.kpi-grid' },
        title: { bn: 'শাখা মিলিয়ে দিল', en: 'The branch sorts it out' },
        body: {
          bn: 'ফারহানা বাকি ২০ টাকা গুনে দিন বন্ধ করেছেন। এখন গোনা নগদ ৬০০, দুই শাখাই বন্ধ। মোট আদায় ১,৬০০-ই আছে।',
          en: 'Farhana has counted the missing ৳20 and closed the day. Counted cash is now ৳600, both branches are closed, and total collections are still ৳1,600.',
        },
        detail: {
          why: {
            bn: 'শাখার কাজ সঙ্গে সঙ্গে হেড অফিসের পর্দায় ওঠে, ফোন করে জানতে হয় না।',
            en: 'The branch’s work shows up at head office straight away; nobody has to phone to find out.',
          },
        },
      },
      {
        account: 'NGO-001', route: 'ngo-admin/exceptions',
        overlay: { type: 'ngoExceptionDetail', id: 'EXC-HO-CENTRAL' },
        commit: [{ type: 'acknowledgeException', exceptionId: 'EXC-HO-CENTRAL', actorId: 'NGO-001' }],
        highlight: { sel: 'dialog[open] .detail-flag--good' },
        title: { bn: 'কেস বন্ধ', en: 'Case closed' },
        body: {
          bn: 'ফারহানার নোট পড়ে সাবিনা কেসটা বন্ধ করেন। পুরো সময়টা আমিনার রসিদ পরিশোধিতই ছিল।',
          en: 'Sabina reads Farhana’s note and closes the case. Amina’s receipt showed paid the whole time.',
        },
        detail: {
          why: {
            bn: 'কেস খোলা থেকে বন্ধ হওয়া পর্যন্ত কী কী হলো, সব লেখা থাকে।',
            en: 'Everything from opening the case to closing it is written down.',
          },
        },
      },
      {
        account: 'NGO-001', route: 'ngo-admin/reports',
        highlight: { sel: 'section.card', text: 'Portfolio at risk' },
        title: { bn: 'কত টাকা ঝুঁকিতে (PAR30)', en: 'How much is at risk (PAR30)' },
        body: {
          bn: '৩০ দিনের বেশি বকেয়া ঋণে কত আসল আটকে আছে, মোটের কত ভাগ, সেটা এখানে। দরকার হলে Excel বা CSV-তে নামিয়ে নেওয়া যায়।',
          en: 'How much principal is tied up in loans more than 30 days overdue, as a share of the total. It can be downloaded as Excel or CSV.',
        },
        detail: {
          why: {
            bn: 'শুধু বকেয়া মানুষ গুনলে বোঝা যায় না কত টাকা ঝুঁকিতে।',
            en: 'Counting late borrowers alone doesn’t tell you how much money is at risk.',
          },
        },
      },
      {
        account: 'NGO-001', route: 'ngo-admin/audit',
        highlight: { sel: 'main section.card:last-of-type' },
        title: { bn: 'কে কখন কী বদলালেন', en: 'Who changed what, and when' },
        body: {
          bn: 'প্রতিটা পরিবর্তন এখানে লেখা থাকে: কে করলেন, কখন, কেন, আগে কী ছিল আর পরে কী হলো। আজকের ২০ টাকার পুরো ঘটনাও এখানে আছে।',
          en: 'Every change is written down here: who made it, when, why, and what it was before and after. Today’s ৳20 is all here too.',
        },
        detail: {
          why: {
            bn: 'কেউ প্রশ্ন তুললে প্রমাণ দিয়ে উত্তর দেওয়া যায়।',
            en: 'Any question can be answered with proof.',
          },
        },
      },
    ],
  },
];

export const storyById = (id) => STORIES.find((story) => story.id === id) ?? null;

/** Ledger actions needed to show step `index` of a story. */
export function stepActions(story, index, finished = false) {
  const carried = story.steps.slice(0, index).flatMap((step) => step.commit ?? []);
  const step = story.steps[index];
  // A step whose UI actions perform its own commit (e.g. clicking "Verify") must start before that commit;
  // `finished` returns the ledger after the step is complete.
  const own = !finished && step.ops?.some((op) => op.do === 'click') && step.commit ? [] : step.commit ?? [];
  return [...story.base, ...carried, ...(step.pre ?? []), ...own];
}
