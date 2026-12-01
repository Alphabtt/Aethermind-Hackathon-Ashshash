# আশ্বাস (Ashshash) · Aethermind Round 1 Hackathon Mockup

An interactive, frontend-only Round 1 mockup of **আশ্বাস (Ashshash)** — a unified Bangladeshi microloan repayment, digital passbook, branch closing, and NGO administration platform. All four roles sign in through one shared landing page (`#/`) and operate on a single resettable, browser-persisted ledger (`localStorage`) using Bangladeshi Taka (`৳`) and Bangladesh Time (BDT).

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

## What Is Simulated vs. Finalist Build Plan

- **Simulated in this Round 1 frontend mockup:** Sign-in, browser `localStorage` shared ledger, mobile wallet payments, basic-phone Bangla SMS confirmation codes, offline connectivity toggle, branch manager work-email invitations, fictional borrower workbook import, and the BRAC Dabi AI advisory preview states.
- **Planned for the Finalist Build:** Production backend API & relational ledger, payment gateway & SMS delivery integration, real authentication & role enforcement, and training/evaluating the BRAC Dabi loan-cycle default risk model for eligible repeat borrowers (supporting human review; weekly reminders, visit priorities, and contact windows remain rule- and preference-driven).

---

## Tools & Assets Used

- **React 19**, **Vite 8**, **GSAP 3**
- **Noto Sans Bengali** and **Urbanist** web fonts (stored locally in `public/fonts/`)
- Pure browser Office Open XML (`.xlsx`) and UTF-8 `.csv` exporter (`src/export.js`)
