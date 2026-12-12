# আশ্বাস (Ashshash) · Aethermind Round 1 Hackathon Mockup

**Team:** JnU Noobs · **Track:** 2.4 FinTech & Financial Inclusion · **UN SDG target:** 8.10

An interactive, frontend-only Round 1 mockup of **আশ্বাস (Ashshash)** — a unified Bangladeshi microloan repayment, digital passbook, branch closing, and NGO administration platform. All four roles sign in through one shared landing page (`#/`) and operate on a single resettable, browser-persisted ledger (`localStorage`) using Bangladeshi Taka (`৳`) and Bangladesh Time (BDT).

**Live mockup:** https://aethermind-hackathon-ashshash.vercel.app

**Pitch video:** [YouTube](https://youtu.be/ZqFxM4jRYGo) · [MP4 in this repo](pitch/ashshash-pitch-video.mp4) · **Pitch deck:** [PDF](pitch/ashshash-pitch-deck.pdf)

> **Project status:** Submitted to Aethermind 2026 Round 1 (Track 2.4). The team was not selected for the finals, so this repository is now a finished Round 1 archive.

---

## Contents

- [Pitch Materials](#pitch-materials)
- [Run Locally](#run-locally)
- [Demo Accounts (One Sign-In, Four Roles)](#demo-accounts-one-sign-in-four-roles)
- [Starting Scenarios & Demo Walkthrough](#starting-scenarios--demo-walkthrough)
  - [End-to-End 5-Step Two-Branch Walkthrough](#end-to-end-5-step-two-branch-walkthrough)
  - [Additional Demonstrations](#additional-demonstrations)
- [Project Features & Problems Solved](#project-features--problems-solved)
  - [1. Borrower Payments & Receipts](#1-borrower-payments--receipts)
  - [2. Field Collections & Follow-Up](#2-field-collections--follow-up)
  - [3. Branch Controls & Risk Review](#3-branch-controls--risk-review)
  - [4. NGO Administrator Workspace](#4-ngo-administrator-workspace)
  - [5. Pilot Tools](#5-pilot-tools)
- [What Is Simulated vs. Finalist Build Plan](#what-is-simulated-vs-finalist-build-plan)
- [Dataset for the BRAC Dabi AI Risk Model (Planned)](#dataset-for-the-brac-dabi-ai-risk-model-planned)
- [Tools & Assets Used](#tools--assets-used)
- [AI Tools Used](#ai-tools-used)
- [License](#license)

---

## Pitch Materials

All Round 1 pitch files are in the [`pitch/`](pitch/) folder:

| File | What it is |
|---|---|
| [`ashshash-pitch-video.mp4`](pitch/ashshash-pitch-video.mp4) | English pitch video (3:14, 1080p). Also on [YouTube](https://youtu.be/ZqFxM4jRYGo). |
| [`ashshash-pitch-deck.pdf`](pitch/ashshash-pitch-deck.pdf) | 7-page pitch deck |
| [`ashshash-youtube-thumbnail.jpg`](pitch/ashshash-youtube-thumbnail.jpg) | YouTube thumbnail |

---

## Run Locally

Open PowerShell in this project directory:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open **http://127.0.0.1:5174/** in your browser.

To build and preview the production bundle:

```powershell
npm.cmd run build
npm.cmd run preview
```

Production assets output to `dist/` and preview serves on `http://127.0.0.1:4174/`.

---

## Demo Accounts (One Sign-In, Four Roles)

Every route, detail drawer, search dialog, and report export is strictly scoped to the signed-in account. Switching accounts preserves the shared demo ledger.

| Role | Name | User ID | Passcode | Scope & Starting Route |
|---|---|---|---|---|
| **NGO Admin** | Dr. Sabina Yasmin | `NGO-001` | `ngo001` | All branches in Ashshash Microfinance NGO (`#/ngo-admin`) |
| **Branch Manager** | Farhana Rahman | `BM-101` | `branch101` | Central Branch `BR-01` (`#/manager`) |
| **Ops Checker (2nd Approver)** | Rafiqul Islam | `BM-102` | `checker102` | Central Branch `BR-01` independent approver (`#/manager/approvals`) |
| **Branch Manager** | Mahmudul Hasan | `BM-201` | `river201` | River Branch `BR-02` (`#/manager`) |
| **Field Officer** | Jamal Hossain | `FO-201` | `officer201` | Central Market & Station Road Shomitis (`#/officer`) |
| **Borrower** | Amina Akter | `MF-1042` | `amina1042` | ৳500 weekly installment (`#/borrower`) |
| **Borrower** | Salma Begum | `MF-1048` | `salma1048` | Paid in full before cutoff — *No collection needed* (`#/borrower`) |
| **Borrower** | Rina Das | `MF-1055` | `rina1055` | ৳150 disputed wallet entry for independent reversal (`#/borrower`) |
| **Borrower** | Nasima Begum | `MF-1061` | `nasima1061` | ৳400 overdue, missed promise & private callback (`#/borrower`) |

---

## Starting Scenarios & Demo Walkthrough

The landing page and **Reset Demo** modal offer two starting scenarios:

- **Before repayment:** Amina (`MF-1042`) owes `৳500`. River Branch (`BR-02`) already has `৳700` in confirmed wallet payments and `৳400` in posted & counted cash (closed & matched).
- **At cash handover:** Amina has already completed `৳300` wallet (`W-J6MT`) + `৳200` borrower-confirmed cash (`C-K7Q4`), placing you directly at Central Branch (`BM-101`) with `৳200` expected cash to count.

### End-to-End 5-Step Two-Branch Walkthrough

1. **Borrower Wallet Payment (`MF-1042`):** Start from **Before repayment**. Amina owes `৳500`. Open **Pay Digitally (Simulated)**, optionally preview a failed attempt (balance stays `৳500`), then confirm `৳300`. Opaque wallet receipt **`W-J6MT`** appears and remaining balance drops to **`৳200`**.
2. **Officer Cash Confirmation (`FO-201`):** Switch to Jamal Hossain (`#/officer`). Salma (`MF-1048`) shows **No collection needed** and Karima (`MF-1049`) holds an independent `৳250` pending draft. Enter **`200`** in Amina's blank Actual Cash field and click **Confirm Cash**. Test a wrong code (`1111` — stays pending), then confirm the valid simulated Bangla SMS code (`4829`). Exactly one cash receipt (**`C-K7Q4`**) posts, Amina's balance becomes **`৳0`**, and clicking **Test Retry** returns that same receipt.
3. **Central Branch Shortage (`BM-101`):** Switch to Farhana Rahman (`#/manager/handover`). Record **`180`** against expected **`৳200`**. A **`৳20` shortage** opens a staff review while Amina's **`C-K7Q4`** receipt stays valid and paid.
4. **NGO Head Office Oversight (`NGO-001`):** Switch to **`NGO-001`** (`#/ngo-admin`). Both branches appear on one shared ledger: Central (`৳300` wallet, `৳200` cash, `৳180` counted, `-৳20` short) and River (`৳700` wallet, `৳400` posted & counted cash, closed). NGO totals display **`৳1,600` confirmed repayments** and **`৳580` counted cash**. Open **Exceptions** (`#/ngo-admin/exceptions`) and click **Assign & Request Update** on Central's `৳20` shortage.
5. **Follow-Up Count, Day Close & Re-Verify (`BM-101` → `NGO-001`):** Switch back to **`BM-101`**, see the Head Office request banner, record the remaining **`৳20`** as a second count (`HO-02`), and click **Close Branch Day & Save Snapshot**. Return to **`NGO-001`**: counted cash is now **`৳600`**, both branches match and are closed, confirmed repayments remain **`৳1,600`**, and Head Office can click **Acknowledge Resolution**.

### Additional Demonstrations

- **Independent Maker-Checker Reversal & Rescheduling (`#/manager/approvals`):** Propose a linked reversal on Rina's `৳150` disputed entry (`W-R4PL`) as `BM-101`, verify self-approval is blocked, switch to `BM-102` (Rafiqul Islam) to approve, and inspect the preserved original + linked reversal in **Audit History**.
- **BRAC Dabi AI Loan-Review Preview (`#/manager` → Loan-Review Drawer):** Compare an eligible repeat borrower (**Nasima Begum · `MF-1061`**) showing a simulated BRAC Dabi advisory flag based on fictional prior repayment facts against a first-time borrower (**Karima Khatun · `MF-1049`**) showing *"Insufficient prior loan history for an AI risk estimate."*
- **Offline Outbox (`#/officer/outbox`):** Toggle Offline mode, queue drafts under stable references, and test duplicate sync safety plus wallet-settled conflict routing to branch review.
- **NGO Admin Governance (`#/ngo-admin/*`):** Add/edit/archive branches with duplicate-code validation, send simulated work-email manager invitations, reassign managers (immediately scoping their branch view while preserving original closing signers), lock/unlock follow-up rule overrides, inspect combined NGO **PAR30**, export real `.xlsx` / `.csv` files, and filter read-only **Audit History**.

---

## Project Features & Problems Solved

Full specification and visual breakdown are in [PROJECT_DOCUMENTATION.pdf](./PROJECT_DOCUMENTATION.pdf) and [FEATURES_AND_PROBLEMS.pdf](./FEATURES_AND_PROBLEMS.pdf).

### 1. Borrower Payments & Receipts

| Feature | How It Works | Problem It Solves |
|---|---|---|
| **One sign-in, four roles** | Borrowers, field officers, branch managers, and NGO administrators sign in through one page and open their role-scoped workspace. | Each person needs the right records and actions for their account or assigned branch. |
| **Installment dashboard** | Shows scheduled amount, due date, confirmed payments, remaining balance, and next action. | Borrowers can lose track of what is due after making a partial payment. |
| **Mobile wallet payments** | A full or partial wallet payment starts as pending; confirmation credits the installment and updates its receipt and balance. | A wallet payment can be missed or applied to the wrong balance when cash and digital records are separate. |
| **Shared repayment ledger** | Cash and wallet payments update the same schedule; verified payments apply to the oldest unpaid installment first. | Different balances across the field sheet, passbook, and branch register lead to repeated collection. |
| **Digital passbook & receipts** | Shows weekly schedules and dated receipts with a payment reference; borrowers can retrieve posted receipts after a loan closes. | Paper receipts can be lost, so borrowers need a way to prove what they paid. |
| **Bangla interface & SMS** | Provides Bangla labels in all four workspaces and consent-based SMS for confirmations, reminders, and receipt references. | English-only screens and app-only notices make payments harder to verify. |
| **Payment disputes & private callbacks** | Borrowers report a missing or wrong payment or request a private call; staff track the case and place disputed items into verification. | An incorrect balance can trigger repeat collection; borrowers need a private way to ask for help. |

### 2. Field Collections & Follow-Up

| Feature | How It Works | Problem It Solves |
|---|---|---|
| **Shomiti collection sheet** | Prefills the borrower group, installments, and payment status; the officer enters actual cash received and can keep separate drafts open. | Copying the same details onto a weekly paper sheet takes time and causes errors. |
| **Member code or QR lookup** | Opens the borrower's account from their member code or QR code to check the installment before collecting cash. | Similar names can lead to collecting against the wrong member or loan. |
| **Exact cash confirmation** | Borrower confirms the exact amount in-app or via a one-time Bangla SMS code, with branch assistance for people without a private phone. | Officer and borrower may otherwise have different records of how much cash changed hands. |
| **Offline drafts & duplicate prevention** | Saves each cash draft with a stable reference; sync rechecks balance, returns the original receipt on retry, and routes conflicts to branch review. | A network outage or retry can lose a collection or credit it twice. |
| **Repayment reminders & early alerts** | Uses verified balances, late installments, repeated partial payments, or help requests to prompt a private check-in. | A branch can miss signs of difficulty when repayment records are scattered across sheets. |
| **Explainable visit priority** | Shows the reason for each priority (days overdue, balance due, missed promise); fully paid accounts leave the collection queue. | Officers can spend time visiting people who already paid while urgent cases wait. |
| **Promise-to-pay tracking** | Records what the borrower agrees to pay and when; verified payments determine whether a promise is open, partly met, kept, or missed. | Verbal promises are easy to lose or confuse with a formal change to the schedule. |
| **Preferred contact time** | Records when the borrower is available for a callback or visit (used during pilot outreach). | Visits and calls are wasted when borrowers are unavailable. |

### 3. Branch Controls & Risk Review

| Feature | How It Works | Problem It Solves |
|---|---|---|
| **Branch overview & officer cash shift** | Officer sees posted cash vs. cash awaiting verification; manager reconciles each handover against a physical count. | Staff need to distinguish money recorded in the ledger from physical cash delivered to the branch. |
| **Discrepancy monitoring** | Flags shortages, excess cash, conflicting references, and disputed amounts; staff open the evidence and record the outcome. | Missing cash or incorrect entries can stay hidden until someone compares the records. |
| **End-of-day branch closing** | Checks expected cash, counted cash, wallet totals, and open differences; saves a dated close and links any later adjustment to it. | End-of-day cash position is hard to reconstruct if records change later. |
| **Transaction reversal & correction** | Posts an approved correction linked to the original payment and updates the affected balance and receipt status. | Deleting or overwriting a wrong entry removes the evidence needed to explain a correction. |
| **Separate request & approval** | One authorized staff member requests a sensitive change; a different authorized person approves or rejects it. | A single staff member could otherwise change a financial record without review. |
| **Financial audit log** | Records who acted, when, which record changed, and why across payments, handovers, closes, and corrections. | A branch needs a traceable record when a borrower or supervisor questions a change. |
| **BRAC Dabi risk review** | Planned AI model estimates loan-cycle default risk for eligible repeat borrowers with verified history; staff see an advisory flag or an insufficient-history message. | Staff reviewing new loans need a way to flag repeat applications that warrant a closer look. |

### 4. NGO Administrator Workspace

| Feature | How It Works | Problem It Solves |
|---|---|---|
| **Cross-branch overview** | Filter by business date and branch to compare wallet payments, confirmed cash, cash awaiting verification, counted cash, shortages, and close status. | Head office otherwise has to combine branch spreadsheets to see which branch closed or needs attention. |
| **Branch directory** | Search, add, or update a branch, check its manager and latest close, or archive it after open cases resolve while keeping earlier reports. | Branch codes and assignments become outdated or inconsistent as an NGO grows. |
| **Staff & configurable permissions** | Invite or assign a manager, change assignments on an effective date, and manage access to collections, closing, reports, and approvals. | Staff changes can leave access active at the wrong branch or make past decisions hard to trace. |
| **Configurable follow-up rules** | Set organization defaults for reminder timing, overdue thresholds, and escalation; preview affected accounts and delegate selected overrides to branches. | Branches handle similar overdue cases differently when rules are tracked informally. |
| **Exception assignment & tracking** | Open a branch discrepancy, assign it to the responsible manager, request an update, and acknowledge the recorded resolution. | An unresolved shortage or dispute can get lost between the branch and head office. |
| **Head-office reports** | Filter collection, closing, and PAR30 reports by date and branch using the same ledger and permissions as branch views. | Leadership needs consistent branch comparisons and totals that trace back to actual records. |
| **Administrative audit history** | Search changes by branch, staff member, date, or action to see who changed a rule or assignment and what changed. | Without history, staff cannot identify when an access or policy change took effect. |

### 5. Pilot Tools

| Feature | How It Works | Problem It Solves |
|---|---|---|
| **Portfolio at Risk (PAR30)** | Shows the share of outstanding principal in loans >30 days overdue; head office combines principal balances across branches. | Counting late borrowers alone hides how much of the outstanding loan portfolio is exposed. |
| **Excel & CSV report export** | Authorized staff export a report for selected dates and branches; the system logs who exported it and the scope. | Staff repeatedly rebuild collection and closing spreadsheets for review. |
| **Borrower Excel import** | Previews borrower records, checks missing fields and duplicate member IDs, and saves only the validated batch after confirmation. | Manually retyping borrower lists delays onboarding and introduces mistakes. |
| **Loan rescheduling request** | Borrower or officer submits a reason and proposed dates; independent approval creates a new schedule while retaining the earlier one. | An informal promise can be mistaken for an approved change to the loan terms. |
| **Loan application & review** *(later origination workflow)* | Borrower submits amount and purpose; officer verifies details and manager reviews affordability and sets the schedule. | Application details and approval decisions can get separated when staff use paper forms. |

---

## What Is Simulated vs. Finalist Build Plan

- **Simulated in this Round 1 frontend mockup:** Sign-in, browser `localStorage` shared ledger, mobile wallet payments, basic-phone Bangla SMS confirmation codes, offline connectivity toggle, branch manager work-email invitations, fictional borrower workbook import, and the BRAC Dabi AI advisory preview states.
- **Planned for the Finalist Build:** Production backend API & relational ledger, payment gateway & SMS delivery integration, real authentication & role enforcement, and training/evaluating the BRAC Dabi loan-cycle default risk model for eligible repeat borrowers (supporting human review; weekly reminders, visit priorities, and contact windows remain rule- and preference-driven).

## Dataset for the BRAC Dabi AI Risk Model (Planned)

"BRAC Dabi" is BRAC's group microloan programme for women in Bangladesh. The planned risk model is based on the BRAC loan data used in this study:

> Battaglia, M., Gulesci, S. & Madestam, A. (2024). *Repayment Flexibility and Risk Taking: Experimental Evidence from Credit Contracts.* The Review of Economic Studies, 91(5), 2635–2675. Study summary: [J-PAL evaluation page](https://povertyactionlab.org/evaluation/repayment-flexibility-and-risk-taking-experimental-evidence-credit-contracts-bangladesh) · Working paper: [CEPR DP13329](https://repec.cepr.org/repec/cpr/ceprdp/DP13329.pdf)

In that field experiment, BRAC borrowers (Dabi and Progoti) took 12-month loans repaid monthly. The study used BRAC's administrative repayment records together with household surveys.

- **Dataset:** The authors' replication package is public on Zenodo: [*Replication package for: Repayment Flexibility and Risk Taking*](https://zenodo.org/records/8319584) (DOI [10.5281/zenodo.8319584](https://doi.org/10.5281/zenodo.8319584)), a 4.5 MB ZIP that downloads without an account. The BRAC loan default data is in `Replication package/Data/BRAC_default_data.dta` (Stata format).
- **Licence & credit:** Zenodo lists the package under **CC BY 4.0**. Any use credits Battaglia, Gulesci & Madestam (2024) as cited above.
- **Status:** No model has been trained yet. The Round 1 mockup shows a **simulated** flag built from fictional borrowers. Training and validation (PR-AUC, calibration) are planned for the finalist build.
- **Local fit:** The study's loans are 12-month BRAC contracts repaid monthly. Before any pilot use, we will check the model against the partner NGO's own repayment records (with consent and anonymisation).
- **Use:** Advisory only, for eligible repeat borrowers. Branch staff make every loan decision.

---

## Tools & Assets Used

- **React 19** and **Vite 8** (MIT licensed), **GSAP 3** (free under GreenSock’s standard no-charge license)
- **Noto Sans Bengali** and **Urbanist** web fonts, stored locally in `public/fonts/` (SIL Open Font License; licence files included)
- Pure browser Office Open XML (`.xlsx`) and UTF-8 `.csv` exporter (`src/export.js`), written for this project
- Round 1 pitch deck: written as an HTML page and exported to PDF with headless Chromium, with help from Claude Code (see AI Tools Used)
- No outside APIs are called. The mobile wallet, Bangla SMS, staff invitations and the BRAC Dabi AI flag are simulated in the browser for Round 1.

## AI Tools Used

As required by the Aethermind rulebook (section 7.2), these AI tools helped write code and text for this repository:

| Tool | What it was used for |
|---|---|
| **OpenAI Codex** | Helped build the original Round 1 frontend mockup (the four role workspaces, demo ledger and dialogs). |
| **Claude Code (Anthropic)** | Helped build the scroll-driven role stories (`src/story/`), the redesigned home page, fixes to the phone layout, and the Bangla and English story captions. Also helped write the pitch video's animation code, subtitles and sound timing. |
| **Kokoro TTS** (open-source, Apache-2.0) | Generated the English voiceover in the pitch video. |
| **Azure AI Speech (speech-to-text)** | Used only to check that the generated narration matched the script. |

## License

Released under the [MIT License](./LICENSE).
