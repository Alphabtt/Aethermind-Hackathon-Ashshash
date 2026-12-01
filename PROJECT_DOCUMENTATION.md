# Ashwas (আশ্বাস) — Master Project Documentation

**Project Name:** Ashwas (আশ্বাস — *Assurance*)  
**Event:** Aethermind 2026 National Innovation Challenge (BRAC University Computer Club — BUCC)  
**Track:** Section 2.4 — FinTech & Financial Inclusion (Problem Statement 2: *Paper-Based Micro-Loan Collection and High Default Risk*)  
**SDG Alignment:** UN Sustainable Development Goal 8, **Target 8.10** *(Strengthen the capacity of domestic financial institutions to encourage and expand access to banking, insurance, and financial services for all)*  
**Primary Customer:** Local NGO microfinance branches in Bangladesh *(expandable later to Somobay Shomitis and community cooperatives)*  

---

## 1. About the Project

**Ashwas (আশ্বাস)** is a unified, role-based web platform that allows a local Bangladeshi NGO microfinance branch to manage weekly microloan applications, digital and physical cash repayments, borrower passbooks, branch cash handovers, and early default-risk triage in one connected ledger.

Borrowers can pay digitally (via mobile wallet / MFS) or hand physical cash to their assigned field officer. Both payment paths update the **exact same installment schedule and digital passbook** in real time, issue duplicate-proof verified receipts with Bangla confirmation alerts, clear the field officer's collection queue automatically, and allow the branch manager to reconcile expected vs. remitted cash without putting the borrower's paid status at risk. For repeat borrowers with prior loan history, an advisory **AI default-risk model** (trained on real Bangladeshi BRAC Dabi loan data during the build phase) flags high-risk loans early for human branch review.

---

## 2. Local NGO Architecture (Domain Context in Bangladesh)

To solve the problem realistically, the software mirrors how grassroots Bangladeshi microfinance branches actually operate:

```mermaid
flowchart TD
    NGO["Local NGO / MFI (MRA-Regulated)"] --> Branch["Branch Office (e.g. North Market Branch)"]
    Branch --> BM["Branch Manager (Farhana Rahman)"]
    BM --> FO["Field Officer / Credit Officer (Jamal Hossain)"]
    FO --> S1["Shomiti / Center: North Market"]
    FO --> S2["Shomiti / Center: Station Road"]
    S1 --> B1["Borrower: Amina Akter (MF-1042)"]
    S1 --> B2["Borrower: Salma Begum (MF-1048)"]
    S2 --> B3["Borrower: Rina Das (MF-1055)"]
    S2 --> B4["Borrower: Nasima Begum (MF-1061)"]
```

### How Real-World Branch Operations Work
1. **NGO / MFI & Branch Office:** The lending institution operates local branches led by a **Branch Manager**, who oversees loan approvals, field officer assignments, arrears follow-up, and daily branch cash reconciliation.
2. **Field Officers (Credit Officers):** Salaried branch staff assigned to specific geographic centers (**Shomitis / Village Organizations**). Each week, officers visit assigned Shomitis to collect installments, verify new loan applicants, and follow up on overdue dues.
3. **Shomiti (সমিতি / Center):** A neighborhood group of 15–30 low-income borrowers who meet weekly at a fixed schedule. Shomitis replace formal collateral with local social trust and allow batch collection.
4. **End-of-Shift Cash Handover:** After field collections, the Field Officer returns to the branch office and remits collected physical cash to the Branch Manager, who compares it against the collection sheet and borrower passbooks.

> **Scope Decision — Local NGO Branch vs. *Somobay Shomiti*:**  
> While independent community cooperatives (*Somobay Shomitis*, registered under the Department of Cooperatives) share the same weekly collection pain point, they involve share-deposit dividends and committee voting. For the hackathon, we intentionally build strictly for a **local NGO branch**—keeping the schema clean and 100% aligned with the **BRAC Dabi** NGO dataset—while positioning *Somobay Shomitis* as a natural future expansion market.

---

## 3. What Is the Problem

Small and mid-sized NGO branches in Bangladesh still run weekly microloan collection on **paper passbooks, handwritten field collection sheets, and disconnected mobile wallet transfers**. This causes five recurring failures:

1. **Manual Copying & Overhead:** Field officers collect cash on paper sheets and copy entries into branch registers or spreadsheets at the end of the day, consuming hours of staff time and introducing clerical mistakes.
2. **Split-Channel Fragmentation (Cash + MFS):** A borrower may pay `৳300` via mobile wallet before the deadline and hand `৳200` in cash to a field officer. When wallet receipts and field sheets do not share one live ledger, staff lose track of what is still owed, trigger duplicate collection attempts, and delay passbook updates.
3. **Missing Entries & Borrower Distrust:** If a cash collection is mis-entered, duplicated, or forgotten during manual entry, the borrower has little recourse beyond a handwritten booklet.
4. **Branch Cash Handover Friction:** When a field officer remits less physical cash than expected at the branch, manual reconciliation struggles to separate *staff remittance variance* from *whether the borrower actually paid*.
5. **Missed Early Warnings of Financial Distress:** Traditional Shomiti meetings expose struggling borrowers to public social pressure, causing them to avoid meetings instead of asking for help early. Branches typically notice default risk only *after* multiple missed cutoffs.

---

## 4. What Problem We Are Solving (Focused Scope)

We focus tightly on **the weekly loan repayment, cash/digital reconciliation, borrower trust, and early default-risk loop**—without bloating the hackathon build into an enterprise accounting ERP.

### In Scope
- **Unified Cash + Digital Repayment Ledger:** Mobile wallet payments and field QR cash collections both allocate against the same oldest-due installment first and update one digital passbook.
- **Borrower-Confirmed Cash & Idempotent Receipts:** Field cash requires borrower confirmation (via QR scan or member code fallback) and generates one unique receipt ID per payment reference—preventing double posting.
- **Decoupled Branch Cash Reconciliation:** Branch Managers compare expected physical cash vs. remitted cash per officer. Shortages (e.g. `৳20 short`) open an independent staff discrepancy review while **preserving the borrower's valid receipt and paid balance**.
- **Borrower Protection & Private Distress Signaling:** Borrowers can report missing/incorrect entries directly to the branch (`Under review`) and privately request a callback/reschedule date without public Shomiti embarrassment.
- **Human-in-the-Loop AI Early Risk Flag:** Advisory default-risk screening for repeat borrowers at loan origination/review, paired with an honest *"Insufficient prior history"* fallback for first-time borrowers.

### Explicitly Out of Scope (Why We Don't Clone All of Microfin360)
- Full back-office general ledger accounting (vouchers, chart of accounts, balance sheets, P&L).
- Savings/DPS/FDR products, micro-insurance, HR/payroll, and automated PKSF/MRA regulatory exports.
- Live production payment gateways and live telecom SMS billing (simulated cleanly in the hackathon build).

---

## 5. Why We Are Unique Compared to Others

We acknowledge existing Bangladeshi platforms honestly and target the exact operational gaps they leave open for local NGO branches:

| Capability | Paper / Excel Branches | **bKash Microfinance** | **Microfin360 (DataSoft)** | **Ashwas (আশ্বাস)** |
|---|---|---|---|---|
| **Target Segment** | Small local NGOs | Large partnered MFIs (BRAC, BURO, etc.) | Medium-to-large enterprise MFIs | **Small & mid-sized local NGO branches** |
| **Digital Payments & Receipts** | None / ad-hoc screenshots | Strong digital MFS payment & receipt | Digital passbook companion + MFS | Unified simulated MFS + instant receipt |
| **Hybrid Partial Cash + Digital** | Error-prone manual matching | Covers digital channel only | Back-office MIS balancing | **One live ledger:** partial wallet + QR cash clear the same due item instantly |
| **Cash Confirmation & Shortage Isolation** | Handwritten passbook; disputes hard to prove | N/A (digital only) | Post-hoc passbook balancing reports | **Borrower-confirmed QR cash + isolated handover variance** (borrower receipt stays protected) |
| **Private Distress / Rescheduling** | Public Shomiti pressure | Not built in | Standard arrears tracking | **Private borrower callback & formal manager reschedule approval** |
| **AI Early Default-Risk Triage** | None | None | Historical arrears/PAR reporting | **BRAC Dabi-trained repeat-borrower early risk flag** with new-borrower fallback |
| **Onboarding Weight** | Zero software | Requires enterprise MFI integration | Heavy enterprise ERP setup & training | Lightweight single-URL web app (desktop + mobile PWA) |

---

## 6. How It Will Help & Contribute

### Direct Impact by Stakeholder
- **For Borrowers (Financial Inclusion & Dignity):** Instant digital proof of payment in Bangla, protection against staff clerical/cash errors, zero duplicate collection pressure, and a private way to ask for breathing room before falling into default.
- **For Field Officers (Time & Accuracy):** Always-current mobile collection queue (already-paid borrowers auto-marked *No collection needed*), fast QR cash confirmation, and transparent shift cash totals.
- **For Branch Managers / NGOs (Portfolio Health & Efficiency):** Faster end-of-day cash reconciliation, traceable reversal/correction logs, centralized dispute handling, and earlier intervention on high-risk repeat loans.

### UN SDG Target 8.10 Contribution
By lowering the digital operating cost and default risk for grassroots NGO branches serving unbanked low-income households, the platform strengthens domestic financial institution capacity and expands safe, transparent access to microcredit (**SDG Target 8.10**).

### Pilot & Business Model
- **Pilot Plan:** Run a controlled pilot with **one local NGO branch**, tracking two primary KPIs:
  1. Time from field collection to verified borrower receipt.
  2. Staff time required to reconcile a daily shift's cash handover.
- **Business Model Hypothesis:** Affordable **per-branch monthly SaaS subscription** paid by the NGO, validated during the branch pilot—with future expansion to *Somobay Shomitis* and community cooperatives.

---

## 7. The Software System

The platform is designed as **one responsive web application** (desktop-first for Branch Managers, mobile-first for Field Officers and Borrowers) with **single credential-based sign-in**.

### Core Design Principles
1. **Single Source of Truth:** All balances, overdue flags, and receipts derive from confirmed payment allocations stored on the backend (and in browser `localStorage` with `navigator.locks` in the Round 1 static prototype).
2. **Strict Role & Branch Isolation:** A borrower only ever views their own loans, passbook, notifications, and help requests; a field officer only views assigned borrowers and their own shift; a branch manager oversees branch applications, arrears, cases, and cash handovers.
3. **Bangladesh Context First:** BDT (`৳`) formatting (`en-BD`), Bangladesh Standard Time (`UTC+6`) deadline cutoffs, concise English/Bangla labels, and Bangla payment/reminder alerts (`Noto Sans Bengali`).
4. **Idempotency & Auditability:** Every payment confirmation carries a unique payment reference so retried clicks or duplicate callbacks never credit a loan twice; mistaken entries require an authorized reversal/correction log rather than silent overwrites.
5. **Honest Demo Disclosure:** All Round 1 records, identities, wallet transactions, and Bangla notifications are clearly labeled as fictional/simulated.

---

## 8. The System Architecture

### Target Full-Stack Architecture (Build Phase: Dec 11–20)

```mermaid
flowchart LR
    subgraph Clients["Responsive Web App (Next.js + TypeScript + GSAP)"]
        LP["Landing & Sign-In"]
        BP["Borrower Portal (Mobile-First)"]
        FP["Field Officer Portal (Mobile-First)"]
        MP["Branch Manager Dashboard (Desktop)"]
    end

    subgraph Backend["Application API & Auth"]
        Auth["Supabase Auth + Role/Branch Guard"]
        API["Next.js Route Handlers / Server Actions"]
        PaySim["Demo Wallet & QR Token Verifier"]
    end

    subgraph Data["Transactional Ledger (PostgreSQL)"]
        DB[("PostgreSQL (Supabase)\nAtomic Payment Allocation\n& Receipt Transactions")]
    end

    subgraph AI["AI Risk Service (Python)"]
        ML["FastAPI / Python + scikit-learn\nBRAC Dabi Default-Risk Model"]
    end

    Clients --> Auth
    Clients --> API
    API --> PaySim
    API --> DB
    API --> ML
    ML --> DB
```

### Core Data Schema (Minimum Relational Records)

```mermaid
erDiagram
    BRANCH ||--o{ USER_PROFILE : has
    BRANCH ||--o{ SHOMITI : contains
    SHOMITI ||--o{ LOAN_APPLICATION : groups
    USER_PROFILE ||--o{ LOAN_APPLICATION : "applies / verifies / reviews"
    LOAN_APPLICATION ||--o| LOAN : becomes
    LOAN ||--o{ INSTALLMENT : schedules
    LOAN ||--o{ RISK_ASSESSMENT : evaluates
    LOAN ||--o{ PAYMENT : receives
    PAYMENT ||--o{ PAYMENT_ALLOCATION : allocates
    INSTALLMENT ||--o{ PAYMENT_ALLOCATION : settles
    USER_PROFILE ||--o{ CASH_HANDOVER : remits
    LOAN ||--o{ FOLLOW_UP_CASE : tracks
```

| Table / Record | Key Fields |
|---|---|
| `users_and_assignments` | `user_id`, `role` (`borrower` / `officer` / `manager`), `branch_id`, `member_code`, `assigned_officer_id`, `shomiti_id` |
| `applications_and_loans` | `loan_id`, `borrower_id`, `requested_amount`, `purpose`, `verification_notes` (income, stability, expenses, debt), `decision`, `approved_amount`, `start_date`, `status` |
| `installments` | `installment_id`, `loan_id`, `sequence_no`, `due_date`, `scheduled_amount`, `official_rescheduled_date`, `reschedule_audit` |
| `payments_and_allocations` | `payment_id`, `unique_reference` (idempotency key), `amount`, `channel` (`wallet` / `cash`), `status` (`pending` / `confirmed` / `reversed`), `collector_id`, `borrower_confirmed_at`, `receipt_code`, `allocated_installment_id`, `allocated_amount` |
| `cash_handovers` | `handover_id`, `officer_id`, `branch_id`, `shift_date`, `expected_cash`, `remitted_cash`, `variance`, `reviewed_by`, `reviewed_at` |
| `follow_up_and_cases` | `case_id`, `loan_id`, `type` (`dispute` / `callback` / `visit_log`), `disputed_amount`, `reason`, `borrower_note`, `promised_date`, `status` (`reported` / `under_review` / `approved` / `resolved`), `reviewer_id` |
| `risk_assessments` | `assessment_id`, `loan_id`, `model_version`, `scored_at`, `prior_history_available`, `risk_tier`, `supporting_facts_json` |

### Transactional Consistency Rules
- **Server-side Role & Branch Check:** Every mutation checks user role, branch ownership, and active officer-to-borrower assignment before resolving a QR token or recording cash.
- **Single Database Transaction:** Confirming a payment, allocating it to the oldest unpaid installment first, updating the remaining balance, and issuing the receipt run inside one atomic PostgreSQL transaction.
- **Idempotent Payment Reference:** A unique constraint on `unique_reference` guarantees that retried clicks or duplicate wallet callbacks never double-credit an installment.

---

## 9. Features & Core Workflows

### A. End-to-End Loan Lifecycle
1. **Apply:** Borrower submits loan amount + loan purpose using their member code.
2. **Field Verification:** Assigned Field Officer verifies household income, stability, necessary expenses, and existing debt, adding structured verification notes.
3. **AI Risk Check & Branch Approval:** Branch Manager reviews affordability alongside the repeat-borrower AI risk flag (or *"Insufficient prior history"* for first-time borrowers), approves loan terms, and generates the dated weekly installment schedule.
4. **Weekly Repayment & Reminders:**
   - Pre-deadline reminder fires (e.g., Thursday before Friday cutoff) only while balance > `৳0`.
   - **Digital Path:** Borrower enters amount in demo wallet → pending state visible to staff → confirmed credit updates passbook & issues receipt.
   - **Cash Path:** Borrower displays QR code (or member code fallback) → Field Officer scans/looks up loan, enters cash received, shows confirmation prompt to borrower → single verified receipt issued, overdue queue clears, Bangla alert delivered, expected shift cash increments.
5. **Disputes, Rescheduling & Closure:**
   - Borrower reports missing/incorrect payment → Manager marks `Under review` → Officer sees `Under review`.
   - Struggling borrower requests private callback with suggested date (original due date stays visible) → Manager approves reschedule to set a logged new official due date.
   - Mistaken staff amount → Manager logs an authorized reversal/correction with full trace.
   - Once all installments reach `৳0`, Manager closes the loan while the borrower retains their permanent digital repayment history.

### B. Partial Payment Walkthrough (`৳500` Weekly Installment)

```mermaid
sequenceDiagram
    participant B as Borrower (Amina)
    participant S as Shared Ledger
    participant O as Field Officer (Jamal)
    participant M as Branch Manager (Farhana)

    S-->>B: Thursday pre-deadline reminder (৳500 due Friday)
    B->>S: Simulated digital wallet payment (৳300)
    S-->>B: Receipt AM-1042-W01 issued · Remaining ৳200 due
    Note over S,O: Friday cutoff passes (BST) -> ৳200 flagged Overdue
    B->>O: Shows QR code & hands ৳200 cash
    O->>S: Scans QR, logs ৳200 cash (borrower confirms)
    S-->>B: Single receipt AM-1042-C01 + Bangla alert · Balance ৳0
    S-->>O: Collection queue item cleared · Expected cash = ৳200
    O->>M: Remits ৳180 cash at branch
    M->>S: Saves ৳180 handover -> Flags "৳20 short" for review
    Note over B,M: Amina's receipt AM-1042-C01 stays VALID & PAID
    O->>M: Resolves missing ৳20 -> Manager updates handover to ৳200
    S-->>M: Status updates to "Handover matched"
```

---

## 10. UI Architecture (Pages, Accounts & Visual System)

### Visual Design & Motion Language (Brisko System)
- **Palette:** Light theme warm sage canvas (`#e7ebe3`), ivory surfaces (`#f5f7f2`), obsidian dark highlight cards (`#141513`) with radial lime glow, and electric lime accents (`#e2f47b`). Full dark theme (`#0e100d` canvas) toggled via circular clip-path View Transitions.
- **Typography:** `Urbanist` (UI & tabular numerals) + `Noto Sans Bengali` (Bangla alerts & `৳` taka symbol).
- **GSAP Motion:** Kinetic hero word reveals (`power4.out`) & inline chip pops (`back.out`), magnetic button hover pull, staggered `[data-reveal]` card entrances, smooth sliding sidebar active pill (`.rail-marker`), clip-path sidebar expand/collapse, animated capsule repayment charts, and spring drawer/modal transitions.
- **Responsive Layout:** Collapsible left navigation rail on desktop (`>= 761px`) switching cleanly to a floating bottom pill dock (`.tabbar`) and full-width stacked sheets on mobile (`<= 760px`).

### Accounts & Role Routing Table

| Role | Account Name | User ID | Password | Portal Home Route |
|---|---|---|---|---|
| **Branch Manager** | Farhana Rahman | `BM-101` | `branch101` | `#/manager` |
| **Field Officer** | Jamal Hossain | `FO-201` | `officer201` | `#/officer` |
| **Borrower (Primary Repeat)** | Amina Akter | `MF-1042` | `amina1042` | `#/borrower` |
| **Borrower (Paid in Full)** | Salma Begum | `MF-1048` | `salma1048` | `#/borrower` |
| **Borrower (Dispute Case)** | Rina Das | `MF-1055` | `rina1055` | `#/borrower` |
| **Borrower (Callback / New)** | Nasima Begum | `MF-1061` | `nasima1061` | `#/borrower` |

### Complete Page Map (Zero Duplicate Pages)

1. **Public Landing & Sign-In (`#/` and `#/signin/{borrower|officer|manager}`)**
   - Platform overview hero, 3 interactive role-value pillar cards, a 3-way portal selector (**Borrower** | **Field Officer** | **Branch Manager**), credential Sign-In form (`User ID` + `Password` + visibility toggle + error feedback), and a role-filtered **Registered Accounts** panel to auto-fill credentials quickly during demos.
2. **Branch Manager Portal (`BM-101`)**
   - **Overview (`#/manager`):** Dynamic shift hero, interactive 7-day/30-day/Quarter Repayment Activity capsule chart (North Market & Station Road breakdown drawer), Recent Payments feed, Borrower Status list, Mobile Wallet & Expected Cash meters, Cash Handover card, Needs Review queue, and Installment Ledger.
   - **Cash Handover (`#/manager/handover`):** Full reconciliation card (wallet vs. expected cash vs. officer recorded vs. remitted cash), borrower-receipt protection banner, discrepancy review drawer, and shift receipts.
   - **Review Cases (`#/manager/cases`):** Filterable (`All`, `Handover`, `Disputes`, `Callbacks`) branch exception queue with dispute review (`Mark under review`), rescheduling approval, and handover variance actions.
   - **Borrowers & Risk (`#/manager/borrowers`):** Center-filterable directory (`All areas`, `North Market`, `Station Road`) with installment progress, verified receipts, loan application review, and AI repeat-borrower risk estimate drawer.
3. **Field Officer Portal (`FO-201`)**
   - **Collection Queue (`#/officer`):** Summary stats (`Open this shift`, `Installments paid`, `Cash recorded`), filterable borrower queue (`All borrowers`, `To collect`, `Paid`, `Under review`), QR scan / member-code lookup, borrower-confirmed cash payment drawer, and visit/follow-up notes.
   - **Cash Shift (`#/officer/shift`):** Live shift reconciliation tracker synced with branch handover status and issued cash receipts (`AM-1042-C01`).
4. **Borrower Portal (`MF-1042`, `MF-1048`, `MF-1055`, `MF-1061`)**
   - **My Installment (`#/borrower`):** Remaining balance dark banner, progress bar, weekly installment metrics, pre-deadline reminder / Bangla receipt alert card, digital payment & QR cash code actions, and recent receipts preview.
   - **Digital Passbook (`#/borrower/passbook`):** Complete dated weekly installment schedule + chronological verified receipts ledger (current cycle & previous installments), each opening a full verified receipt drawer.
   - **Payment Help & Applications (`#/borrower/help`):** Active dispute/callback status cards, **Report a payment issue** modal, **I need more time** private callback modal (displaying original due date and suggested date separately), and **Apply for a loan** form.
5. **Global Role-Scoped Overlays:** Command Search (`Ctrl K` / `⌘K`), Role-Scoped Notifications Drawer, Account & Settings Drawer (theme toggle, Reset Demo, Sign Out).

---

## 11. The Help of AI / ML

### Objective
Provide an **explainable early-review flag** for the Branch Manager estimating the risk that a repeat **Dabi** microloan borrower's new loan will end in recorded default—helping staff schedule proactive check-ins before repayment breaks down.

### Dataset & Research Grounding
- **Primary Training Source:** Open **BRAC Study Replication Package** (Battaglia, Gulesci, and Madestam — Zenodo, CC BY 4.0, 4.5 MB ZIP covering 50 Bangladeshi branches):
  - `BRAC_default_data.dta` — **149,358 rows** (**123,689 Dabi rows** matching small NGO microloans), containing loan product, recorded default status, branch, and prior-loan fields.
  - `BRAC_arrears_data.dta` — **135,511 rows** with loan status, disbursement date, last collection date, and outstanding balance.
- **External Comparison Notes:**
  - *Kolkata (Village Financial Services, Field et al., 845 clients):* Useful only as an external comparison if transaction-level files are verified; never mixed blindly into Bangladesh training because schedules and default definitions differ.
  - *Future Weekly Shortfall Prediction:* Requires transaction-level scheduled vs. actual payment timestamps (as documented in the RDRS Bangladesh study); in this hackathon, weekly overdue signals come deterministically from the ledger while ML handles loan-cycle default risk for repeat borrowers.

### Modeling & Anti-Leakage Discipline
1. **Sample Filtering:** Restrict to **Dabi** loans with a verified genuine prior loan and complete outcome follow-up. Exclude unresolved loans and uncertain timelines.
2. **Leakage-Free Features:** Use only fields known **at the loan decision date** (prior-loan status, prior-default indicator, verified prior balance date). Strictly exclude current-loan arrears, closure status, and final outstanding balances.
3. **Training & Validation:**
   - Start with calibrated **Logistic Regression** benchmarked against a simple prior-default rule.
   - Keep the **same borrower strictly separated** between train and test splits, plus time-period or held-out-branch validation where supported.
   - Tune threshold on validation data; report final metrics strictly on the untouched test set: **eligible loan count, default rate, Precision, Recall, PR-AUC, and calibration check**.
4. **Honest Fallback Policy:**
   - If a borrower has **no eligible prior loan history** (new borrower), display: *"Insufficient prior loan history for an AI risk estimate — continue standard affordability review."*
   - If feature timing or calibration is weak on any subgroup, display verified historical repayment facts instead of uncalibrated percentages.

---

## 12. Entire Software Building Workflow (Step-by-Step Build Sequence)

### Round 1 Submission Milestones (Pre-Build Window)
- **Dec 4:** Free team registration on Aethermind portal (team name, track 2.4, SDG 8.10, 2–4 undergrad members incl. ≥1 STEM).
- **Dec 5:** Submit 4 preliminary links:
  1. Pitch deck / Lean Canvas (Google Drive PDF, max 7 slides, public link)
  2. Video pitch (YouTube, public/unlisted, max 3 minutes)
  3. Public GitHub repository (created on/after Nov 25, 2026; open-source `LICENSE` + AI/tool disclosure in `README.md`)
  4. Publicly hosted static frontend mockup
- **Dec 9–11:** Top 50 announcement (Dec 9); first 40 shortlisted teams complete paid confirmation.

### Finalist Build Phase Sequence (Dec 11, 12:00 PM → Dec 20, 11:59 PM BST)
> **Rulebook Compliance:** Commit to GitHub on at least **8 of the 10 days**; every coding teammate commits from their own GitHub account.

```mermaid
flowchart LR
    P1["Days 1–2\nFoundation, Auth\n& Loan Schema"] --> P2["Days 3–5\nPassbook, Payments,\nQR Cash & Handover"]
    P2 --> P3["Days 6–8\nBRAC AI Pipeline,\nEval & Integration"]
    P3 --> P4["Days 9–10\nEnd-to-End Tests,\nPolish & Rehearsal"]
    P4 --> DD["Dec 21\nDemo Day &\n2:00 PM Freeze"]
```

| Phase | Days | Exact Build Order & Deliverables |
|---|---|---|
| **Phase 1: Core Foundation & Loan Engine** | **Days 1–2** | 1. Initialize Next.js + TypeScript repo + Supabase PostgreSQL project + CI/lint.<br>2. Create relational schema (`branches`, `shomitis`, `users`, `loan_applications`, `loans`, `installments`, `payments`, `allocations`, `handovers`, `cases`, `risk_assessments`) + Row-Level Security / server role guards.<br>3. Implement single Sign-In auth & role routing (`manager`, `officer`, `borrower`).<br>4. Build loan application form, field verification notes, manager approval, and automated weekly dated installment schedule generator. |
| **Phase 2: Repayment, QR Cash & Branch Reconciliation** | **Days 3–5** | 5. Build Borrower Digital Passbook (schedule + receipts + live balance) and simulated digital wallet payment with pending → confirmed atomic transaction & unique reference idempotency.<br>6. Build Borrower QR code token + Field Officer QR scanner / member-code lookup + borrower cash confirmation flow issuing a single receipt + Bangla notification.<br>7. Implement BST Friday cutoff overdue engine & pre-deadline reminders (only while balance > 0).<br>8. Build Branch Manager Cash Handover reconciliation (expected vs. remitted, isolated shortage review), missing-entry dispute workflow, rescheduling approval (logged new official due date), and authorized payment reversal/correction log. |
| **Phase 3: BRAC AI Model & Dashboard Integration** | **Days 6–8** | 9. Download Zenodo BRAC package (`BRAC_default_data.dta`), verify Dabi flag & outcome definitions, enforce strict timeline ordering and anti-leakage checks.<br>10. Train Logistic Regression vs. prior-default baseline with borrower-disjoint + branch/time splits; log eligible N, default rate, Precision, Recall, PR-AUC, and calibration.<br>11. Package inference behind a lightweight Python/FastAPI service.<br>12. Connect Manager Loan Review screen to live inference endpoint—showing repeat-borrower risk flag + supporting history, and the *"Insufficient prior history"* fallback for new borrowers. |
| **Phase 4: Hardening & Demo Day Prep** | **Days 9–10** | 13. Run automated & manual verification of all 5 required Demo Checks (full payment before cutoff, `৳300`/`৳200` partial + overdue, QR cash settlement, duplicate callback idempotency, unavailable prior history).<br>14. Test desktop & mobile responsive views, dark/light themes, edge cases, and seed clean fictional demo fixtures.<br>15. Finalize `README.md` (metrics strictly from real test set, AI/tool disclosure, open-source license), deploy production URL, and rehearse live demo for **Dec 21 (2:00 PM code freeze)**. |

---

## 13. Plan for the Round 1 Mockup Site (`aethermind-microfinance-mockup`)

### What Is Already Built & Verified
- Single Landing & Sign-In page (`#/`) with Brisko styling, GSAP animations, dark/light circular transitions, wrong-password validation, and 6 clickable test accounts (`BM-101`, `FO-201`, `MF-1042`, `MF-1048`, `MF-1055`, `MF-1061`).
- Strict role-based route guards & automatic URL hash enforcement.
- Distinct, clean microfinance pages per role with zero duplicate pages and zero leftover template copy:
  - Manager: `Overview`, `Cash handover`, `Review cases`, `Borrowers`.
  - Officer: `Collection queue`, `Cash shift`.
  - Borrower: `My installment`, `Digital passbook`, `Payment help`.
- Verified end-to-end persistence & Reset Demo across desktop (`1440×1000`) and mobile (`390×844`): Amina's `৳500` / `৳300` wallet / `৳200` cash confirmation (`AM-1042-C01`) + Bangla alert, Farhana's `৳180` short → `৳200` matched handover, Rina's `৳150` dispute (`Under review`), and Nasima's private callback.

### Planned Round 1 Mockup Upgrades (To Match 100% of This Document Before Dec 5)
All items below stay strictly **frontend-simulated** (per Round 1 rules) while showcasing every planned workflow clearly to judges:

| Priority | Upgrade | Where It Lives in the Mockup |
|---|---|---|
| **P1** | **Simulated Digital Payment + Pending State** | Borrower `My installment`: add **Pay digitally** button (lets borrower simulate paying `৳300` or custom amount via demo wallet with instant receipt & live remaining update; optional starting reset presets). |
| **P1** | **Borrower QR Code & Officer Scan / Member-Code Lookup** | Borrower `My installment`: add **Show cash QR** drawer displaying a clean SVG QR + member code (`MF-1042`). Field Officer `Collection queue`: add **Scan QR / Member Code** button that opens the borrower's cash confirmation prompt before issuing `AM-1042-C01`. |
| **P1** | **Loan Application & Repeat vs. New Borrower Risk Preview** | Borrower `Payment help` (or `Apply`): short **Loan application** modal (amount + purpose). Manager `Borrowers` / `Review cases`: add **Loan & Risk Review** drawer showing (a) repeat borrower prior-loan history + simulated advisory risk badge (clearly labeled *Build-phase BRAC Dabi model preview*) and (b) new borrower explicit **"Insufficient prior loan history — continue normal affordability review"** notice. |
| **P2** | **Dated Multi-Week Schedule, Pre-Deadline Reminder & Overdue Badge** | Borrower `Digital passbook`: show full 4–6 week dated installment schedule (`Paid`, `Due`, `Upcoming`) + Thursday pre-deadline reminder card when balance > `৳0`. Officer `Collection queue`: show `Overdue` badge on post-cutoff balance. |
| **P2** | **Manager Reschedule Approval & Authorized Correction Log** | Manager `Review cases`: add **Approve reschedule** button on Nasima's callback request (sets & logs new official due date visible to borrower) + **Record correction / reversal** audit action on a payment drawer. |
| **P1 (Required)** | **Round 1 Submission Compliance** | Add subtle **Fictional demo data · SDG Target 8.10** label in landing/footer, add an open-source `LICENSE` (MIT) file to the repo, and restore explicit **AI & external tool disclosure** in `README.md` before deploying the public link and GitHub repo. |

### Pre-Submission Verification Checklist (Round 1)
1. **Full payment before cutoff:** Salma (`MF-1048`) shows `Paid in full` and `No collection needed` on Officer queue.
2. **Partial digital payment + overdue:** Amina (`MF-1042`) pays `৳300` against `৳500` → `৳200` remaining surfaces on Officer queue.
3. **QR cash settlement & duplicate protection:** Officer confirms `৳200` cash once → issues single receipt `AM-1042-C01`, clears queue, updates passbook to `৳0`, triggers Bangla alert, increments expected branch cash to `৳200`.
4. **Handover variance isolation:** Manager records `৳180` → `৳20 short` review opens while Amina's receipt stays valid; updating to `৳200` shows `Handover matched`.
5. **Dispute, callback & prior-history fallback:** Rina's `৳150` dispute moves to `Under review`; Nasima's callback keeps original due date visible; new-borrower review clearly shows insufficient prior history for risk estimation.
6. **Build & deploy check:** `npm.cmd run build` passes with zero errors, desktop (`1440×1000`) & mobile (`390×844`) layouts pass in light & dark themes, and public hosted URL + GitHub repo links open cleanly in an incognito browser.
