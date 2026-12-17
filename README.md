# VCreaTek BU Profitability Cockpit (Frontend UI/UX Prototype)

## Overview
This application is an interactive, role-based enterprise frontend prototype for the **VCreaTek Internal BU Profitability Cockpit**, replacing manual Excel workbook tracking with centralized executive, delivery, staffing, finance, governance, and administration workflows.

> **Important Prototype Notice:**
> - Because the reference workbooks (`VCK_BU_Profitability_Model_V2.0_SYNTHETIC.xlsx` and `VCK_Profitability_Template__SBU_V2.0_SYNTHETIC.xlsx`) were not included in the project workspace, all preloaded figures are clearly marked **Sample / Demonstration Data**.
> - A live client-side `.xlsx` / `.csv` parser (`xlsx`) is built into **Revenue Upload** and **Reports & Mapping → Live Excel Workbook Inspector** so you can upload and inspect every worksheet of those workbooks directly in the browser.
> - No real backend APIs, database persistence, or SSO authentication are active; state changes persist in browser session memory.

## Architecture & Tech Stack
- **Runtime:** React 19 + TypeScript + Vite + Tailwind CSS v4
- **Charts:** Chart.js (`src/components/ChartCanvas.tsx`)
- **Excel Parsing:** SheetJS (`xlsx`)
- **Note on BRD Stack:** While the BRD specifies FastAPI + Jinja2 for the target production stack, this live preview prototype runs on React + TypeScript + Vite in the AI Studio web runtime while preserving all BRD KPI definitions, role permissions, Maker-Checker controls, and PMO currency masking rules.

## Project Structure
- `src/types.ts` — Domain models for roles, profitability buckets (`C..X`), staffing, revenue, rate cards, approvals, actions, audit log, and KPI policy
- `src/sampleData/` — Synthetic demonstration datasets (`cadreRates.ts`, `masterData.ts`, `projects.ts`, `governance.ts`, `workbookMapping.ts`)
- `src/utils/kpiEngine.ts` — BRD KPI calculations, 6-lever Health Score (40/15/13/12/12/8), Margin Gate cap, and portfolio aggregation
- `src/context/CockpitContext.tsx` — Role switching, scope filtering, Maker-Checker enforcement, staffing edits, and audit logging
- `src/pages/dashboards/` — 9 distinct role dashboards (`BU Head`, `Delivery Head`, `Program Manager`, `Project Manager`, `Finance Analyst`, `Finance Approver`, `PMO`, `KAM`, `System Administrator`)
- `src/pages/` — All 35 required screens across Scorecards, Projects & Staffing, What-If Simulation, Finance & Maker-Checker Approvals, Governance, Administration, and Reports/Mapping

## Running Locally
```bash
npm install
npm run dev
```
Build for production:
```bash
npm run build
```
