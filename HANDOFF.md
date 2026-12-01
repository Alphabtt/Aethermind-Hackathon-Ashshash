# Aethermind Round 1 handoff

Open `E:\Projects\hall-dining-app\aethermind-microfinance-mockup` as the project. This is a working, editable React, Vite, and GSAP frontend for a fintech challenge about replacing paper-based microloan collection and repayment follow-up.

- App URL `http://localhost:5174/#/manager`. Install with `npm.cmd ci`, restart with `npm.cmd run dev`, and build with `npm.cmd run build` from the project folder.
- The user owns the Brisko design. The compiled visual reference is in the sibling `brisko-local` folder and runs at `http://localhost:5173/brisko/#/overview`. Keep it intact. Aethermind recreates the UI in editable components and CSS. Match browser zoom and viewport before comparing control sizes.
- `src/demo.js` owns fictional, browser-persisted state. `src/App.jsx` contains the shell and role navigation. `src/overview.jsx`, `src/roles.jsx`, and `src/dialogs.jsx` cover the manager dashboard, borrower and officer views, and forms and drawers. `README.md` contains the judge walkthrough, credits, and Codex disclosure. `verification/` has desktop and phone comparisons in both themes and chart drawer captures.

## Verified walkthrough

1. Amina Akter owes a ৳500 weekly installment. Her confirmed ৳300 wallet payment leaves ৳200 due. Salma Begum is already paid and marked **No collection needed**.
2. The officer confirms ৳200 cash. A repeated confirmation issues only one cash receipt, `AM-1042-C01`. The balance reaches ৳0, the collection task clears, and a simulated Bangla notification links to the full receipt.
3. The manager shift shows ৳300 confirmed wallet and ৳200 expected physical cash. Saving ৳180 shows **৳20 short** with a review action. Amina's paid balance, valid receipt and cleared task are preserved. Editing to ৳200 shows **Handover matched**.
4. Rina Das has a separate fictional ৳150 missing-entry case. The manager can review it and the officer sees **Under review**. Nasima Begum can request a private callback with a suggested payment date while the current due date remains visible. Refresh persistence and Reset Demo passed.

The production build and Chrome desktop and emulated-phone walkthrough passed. The desktop shell and chart drawer matched measured Brisko dimensions. The phone chart starts about 2 px higher. Other differences come from the role switcher, repayment copy and chart data, shorter lists, and the original template purchase badge. Round 1 uses browser simulation. The real database, payment integration, SMS delivery and AI are reserved for the build phase. This handoff records the current state for future direction.
