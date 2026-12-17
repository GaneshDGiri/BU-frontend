export interface WorkbookMappingRow {
  workbook: string;
  worksheet: string;
  workbookConcepts: string;
  frontendModule: string;
  provenance: 'Workbook-Core Model' | 'Proposed Cockpit Workflow';
  notes: string;
}

export const EXCEL_TO_DASHBOARD_MAPPING: WorkbookMappingRow[] = [
  {
    workbook: 'VCK_BU_Profitability_Model_V2.0_SYNTHETIC.xlsx',
    worksheet: 'Executive / BU Summary',
    workbookConcepts: 'Total Revenue, Direct Cost, Gross Margin, SGM %, Cost Ceiling, Q1–Q4 & YTD Rollup',
    frontendModule: 'BU Head Dashboard, Delivery Head Dashboard, Executive Summary',
    provenance: 'Workbook-Core Model',
    notes: 'Aggregated dynamically from Profit Centre project-quarter records using BRD formulas.',
  },
  {
    workbook: 'VCK_BU_Profitability_Model_V2.0_SYNTHETIC.xlsx',
    worksheet: 'Account & SBU Scorecards',
    workbookConcepts: 'Account Revenue, SGM Deviation, Health Score (6 Levers), RAG Band, Weakest Lever',
    frontendModule: 'Account Scorecard, SBU Scorecard, KAM Dashboard',
    provenance: 'Workbook-Core Model',
    notes: 'Applies 40/15/13/12/12/8 weights and Margin Gate cap.',
  },
  {
    workbook: 'VCK_Profitability_Template__SBU_V2.0_SYNTHETIC.xlsx',
    worksheet: 'Project Staffing & Cost Build-Up',
    workbookConcepts: 'Billed vs Buffer/Investment FTE across C, SM, M, A3, A2, A1, A0, X · 520 hrs/qtr basis',
    frontendModule: 'Staffing Plan, Cadre-wise Cost Build-up, What-If Simulation',
    provenance: 'Workbook-Core Model',
    notes: 'Editable quarterly grid for Project Manager; simulation-only for KAM.',
  },
  {
    workbook: 'VCK_BU_Profitability_Model_V2.0_SYNTHETIC.xlsx',
    worksheet: 'Rate Card & Cost Baseline',
    workbookConcepts: 'Monthly Bill Rate, Derived Hourly Rate, Cost Baseline/hr, Actual & Adjusted Cost/hr, BMI Weights',
    frontendModule: 'Rate Card Management, Cost Baseline Management',
    provenance: 'Workbook-Core Model',
    notes: 'Confidential cost baselines restricted to Finance Analyst, Finance Approver, and System Admin.',
  },
  {
    workbook: 'Proposed Cockpit Enhancement (BRD)',
    worksheet: 'Maker-Checker Workflow',
    workbookConcepts: 'Pending/Approved/Rejected Queue, Self-Approval Block, Rejection Reason, Audit Trail',
    frontendModule: 'Approval Queue, Approval Details, Audit Log',
    provenance: 'Proposed Cockpit Workflow',
    notes: 'Not stored in Excel workbooks; demonstrated via stateful browser workflow.',
  },
  {
    workbook: 'Proposed Cockpit Enhancement (BRD)',
    worksheet: 'PMO Governance & RBAC',
    workbookConcepts: 'Currency Masking for PMO, SOW Expiry Alerts, Action Tracker, User & Role Matrix',
    frontendModule: 'PMO Dashboard, Action Tracker, User & Role Management',
    provenance: 'Proposed Cockpit Workflow',
    notes: 'PMO views operational ratios, completeness, and RAG scores with all currency hidden.',
  },
];

export const PENDING_BACKEND_DEPENDENCIES = [
  {
    area: 'Authentication & SSO',
    dependency: 'Enterprise IdP (Azure AD / OIDC) + JWT session validation & server-side RBAC enforcement',
    priority: 'P0',
  },
  {
    area: 'Relational / Financial Persistence',
    dependency: 'PostgreSQL / FastAPI REST endpoints for projects, quarterly staffing, rate cards, and versioned KPI policy',
    priority: 'P0',
  },
  {
    area: 'Maker-Checker Engine',
    dependency: 'Transactional approval state machine preventing self-approval and publishing approved revenue to dashboards',
    priority: 'P0',
  },
  {
    area: 'Excel Ingestion Pipeline',
    dependency: 'Server-side parser & schema validator for VCK_BU_Profitability_Model & SBU Template workbooks',
    priority: 'P1',
  },
  {
    area: 'Immutable Audit Store',
    dependency: 'Append-only audit log table capturing before/after JSON diffs, effective dates, and user identities',
    priority: 'P1',
  },
  {
    area: 'Notification & SOW Alerts',
    dependency: 'Scheduled job for SOW expiry reminders, stale staffing plan alerts, and missing revenue nudges',
    priority: 'P2',
  },
];

export const REQUIRED_SCREENS_CHECKLIST = [
  '1. Login Page',
  '2. Role Selection / Demo Login',
  '3. BU Head Dashboard',
  '4. Delivery Head Dashboard',
  '5. Program Manager Dashboard',
  '6. Project Manager Dashboard',
  '7. Finance Analyst Dashboard',
  '8. Finance Approver Dashboard',
  '9. PMO Dashboard',
  '10. KAM Dashboard',
  '11. Admin Dashboard',
  '12. Account Scorecard',
  '13. SBU Scorecard',
  '14. Executive Summary',
  '15. Quarterly Trend',
  '16. Project Details',
  '17. Project and SOW Registration',
  '18. Staffing Plan',
  '19. Cadre-wise Cost Build-up',
  '20. Revenue Upload',
  '21. Revenue Validation',
  '22. Approval Queue',
  '23. Approval Details',
  '24. Rate Card Management',
  '25. Cost Baseline Management',
  '26. What-if Simulation',
  '27. Rotation Tracker',
  '28. Action Tracker',
  '29. User Management',
  '30. Role and Permission Matrix',
  '31. Master Data Management',
  '32. KPI and Policy Settings',
  '33. Calendar Settings',
  '34. Audit Log',
  '35. Reports and Export',
];
