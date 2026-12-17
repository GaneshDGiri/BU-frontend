import { RoleId, ScreenId } from '../types';
import {
  LayoutDashboard,
  FolderKanban,
  Building2,
  Layers,
  Users,
  DollarSign,
  CheckSquare,
  FileBarChart,
  Sliders,
  ShieldCheck,
  Settings,
  ScrollText,
  TrendingUp,
  Briefcase,
  Upload,
  FileCheck2,
  CreditCard,
  Lock,
  RefreshCw,
  ListChecks,
  UserCog,
  KeyRound,
  Database,
  Calendar,
  FileSpreadsheet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  id: ScreenId;
  label: string;
  group:
    | 'Overview'
    | 'Delivery & Staffing'
    | 'Finance & Approvals'
    | 'Governance'
    | 'Administration';
  icon: LucideIcon;
  allowedRoles: RoleId[];
}

export const NAV_ITEMS: NavItem[] = [
  // Role Dashboards
  { id: 'dashboard-bu-head', label: 'BU Head Dashboard', group: 'Overview', icon: LayoutDashboard, allowedRoles: ['BU_HEAD'] },
  { id: 'dashboard-delivery-head', label: 'Delivery Dashboard', group: 'Overview', icon: LayoutDashboard, allowedRoles: ['DELIVERY_HEAD'] },
  { id: 'dashboard-program-manager', label: 'Program Dashboard', group: 'Overview', icon: LayoutDashboard, allowedRoles: ['PROGRAM_MANAGER'] },
  { id: 'dashboard-project-manager', label: 'Project Dashboard', group: 'Overview', icon: LayoutDashboard, allowedRoles: ['PROJECT_MANAGER'] },
  { id: 'dashboard-finance-analyst', label: 'Finance Dashboard', group: 'Overview', icon: LayoutDashboard, allowedRoles: ['FINANCE_ANALYST'] },
  { id: 'dashboard-finance-approver', label: 'Approver Dashboard', group: 'Overview', icon: LayoutDashboard, allowedRoles: ['FINANCE_APPROVER'] },
  { id: 'dashboard-pmo', label: 'PMO Dashboard', group: 'Overview', icon: LayoutDashboard, allowedRoles: ['PMO'] },
  { id: 'dashboard-kam', label: 'KAM Dashboard', group: 'Overview', icon: LayoutDashboard, allowedRoles: ['KAM'] },
  { id: 'dashboard-admin', label: 'Admin Dashboard', group: 'Overview', icon: LayoutDashboard, allowedRoles: ['ADMIN'] },

  // Shared Executive & Drill-Down Views
  {
    id: 'executive-summary',
    label: 'Executive Summary',
    group: 'Overview',
    icon: Briefcase,
    allowedRoles: ['BU_HEAD', 'DELIVERY_HEAD', 'FINANCE_ANALYST', 'FINANCE_APPROVER'],
  },
  {
    id: 'quarterly-trend',
    label: 'Quarterly Trend',
    group: 'Overview',
    icon: TrendingUp,
    allowedRoles: ['BU_HEAD', 'DELIVERY_HEAD', 'PROGRAM_MANAGER', 'FINANCE_ANALYST', 'KAM'],
  },
  {
    id: 'sbu-scorecards',
    label: 'SBU Scorecards',
    group: 'Overview',
    icon: Layers,
    allowedRoles: ['BU_HEAD', 'DELIVERY_HEAD', 'FINANCE_ANALYST', 'FINANCE_APPROVER'],
  },
  {
    id: 'accounts',
    label: 'Account Scorecard',
    group: 'Overview',
    icon: Building2,
    allowedRoles: ['BU_HEAD', 'DELIVERY_HEAD', 'PROGRAM_MANAGER', 'FINANCE_ANALYST', 'KAM'],
  },

  // Delivery & Staffing
  {
    id: 'projects',
    label: 'Projects & SOWs',
    group: 'Delivery & Staffing',
    icon: FolderKanban,
    allowedRoles: ['BU_HEAD', 'DELIVERY_HEAD', 'PROGRAM_MANAGER', 'PROJECT_MANAGER', 'FINANCE_ANALYST', 'FINANCE_APPROVER', 'PMO', 'KAM', 'ADMIN'],
  },
  {
    id: 'project-details',
    label: 'Project Details',
    group: 'Delivery & Staffing',
    icon: FileSpreadsheet,
    allowedRoles: ['BU_HEAD', 'DELIVERY_HEAD', 'PROGRAM_MANAGER', 'PROJECT_MANAGER', 'FINANCE_ANALYST', 'PMO', 'KAM'],
  },
  {
    id: 'staffing-plan',
    label: 'Staffing Plans',
    group: 'Delivery & Staffing',
    icon: Users,
    allowedRoles: ['BU_HEAD', 'DELIVERY_HEAD', 'PROGRAM_MANAGER', 'PROJECT_MANAGER', 'PMO', 'KAM'],
  },
  {
    id: 'cost-buildup',
    label: 'Cadre Cost Build-up',
    group: 'Delivery & Staffing',
    icon: DollarSign,
    allowedRoles: ['BU_HEAD', 'DELIVERY_HEAD', 'PROGRAM_MANAGER', 'PROJECT_MANAGER', 'FINANCE_ANALYST', 'FINANCE_APPROVER'],
  },
  {
    id: 'what-if',
    label: 'What-if Simulation',
    group: 'Delivery & Staffing',
    icon: Sliders,
    allowedRoles: ['BU_HEAD', 'DELIVERY_HEAD', 'PROGRAM_MANAGER', 'PROJECT_MANAGER', 'KAM'],
  },

  // Finance & Approvals
  {
    id: 'revenue-upload',
    label: 'Revenue Upload',
    group: 'Finance & Approvals',
    icon: Upload,
    allowedRoles: ['FINANCE_ANALYST'],
  },
  {
    id: 'revenue-validation',
    label: 'Revenue Validation',
    group: 'Finance & Approvals',
    icon: FileCheck2,
    allowedRoles: ['FINANCE_ANALYST', 'FINANCE_APPROVER'],
  },
  {
    id: 'rate-cards',
    label: 'Rate Card Mgmt',
    group: 'Finance & Approvals',
    icon: CreditCard,
    allowedRoles: ['BU_HEAD', 'FINANCE_ANALYST', 'FINANCE_APPROVER', 'KAM', 'ADMIN'],
  },
  {
    id: 'cost-baselines',
    label: 'Cost Baselines',
    group: 'Finance & Approvals',
    icon: Lock,
    allowedRoles: ['FINANCE_ANALYST', 'FINANCE_APPROVER', 'ADMIN'],
  },
  {
    id: 'approvals',
    label: 'Approval Queue',
    group: 'Finance & Approvals',
    icon: CheckSquare,
    allowedRoles: ['BU_HEAD', 'DELIVERY_HEAD', 'FINANCE_ANALYST', 'FINANCE_APPROVER', 'ADMIN'],
  },
  {
    id: 'approval-details',
    label: 'Approval Details',
    group: 'Finance & Approvals',
    icon: FileCheck2,
    allowedRoles: ['BU_HEAD', 'DELIVERY_HEAD', 'FINANCE_APPROVER'],
  },

  // Governance
  {
    id: 'rotation-tracker',
    label: 'Rotation Tracker',
    group: 'Governance',
    icon: RefreshCw,
    allowedRoles: ['BU_HEAD', 'DELIVERY_HEAD', 'PROGRAM_MANAGER', 'PROJECT_MANAGER', 'PMO'],
  },
  {
    id: 'action-tracker',
    label: 'Action Tracker',
    group: 'Governance',
    icon: ListChecks,
    allowedRoles: ['BU_HEAD', 'DELIVERY_HEAD', 'PROGRAM_MANAGER', 'PROJECT_MANAGER', 'PMO', 'KAM'],
  },
  {
    id: 'reports',
    label: 'Reports & Mapping',
    group: 'Governance',
    icon: FileBarChart,
    allowedRoles: ['BU_HEAD', 'DELIVERY_HEAD', 'PROGRAM_MANAGER', 'PROJECT_MANAGER', 'FINANCE_ANALYST', 'FINANCE_APPROVER', 'PMO', 'KAM', 'ADMIN'],
  },

  // Administration
  {
    id: 'user-management',
    label: 'User Management',
    group: 'Administration',
    icon: UserCog,
    allowedRoles: ['ADMIN'],
  },
  {
    id: 'role-permissions',
    label: 'Role Permissions',
    group: 'Administration',
    icon: KeyRound,
    allowedRoles: ['ADMIN', 'BU_HEAD'],
  },
  {
    id: 'master-data',
    label: 'Master Data',
    group: 'Administration',
    icon: Database,
    allowedRoles: ['ADMIN'],
  },
  {
    id: 'kpi-settings',
    label: 'KPI & Policy',
    group: 'Administration',
    icon: Settings,
    allowedRoles: ['ADMIN', 'BU_HEAD'],
  },
  {
    id: 'calendar-settings',
    label: 'Calendar & Hours',
    group: 'Administration',
    icon: Calendar,
    allowedRoles: ['ADMIN'],
  },
  {
    id: 'audit-log',
    label: 'Audit Log',
    group: 'Administration',
    icon: ScrollText,
    allowedRoles: ['ADMIN', 'BU_HEAD', 'FINANCE_APPROVER'],
  },
];

export const SCREEN_TITLES: Record<ScreenId, { title: string; breadcrumb: string }> = {
  login: { title: 'Sign In', breadcrumb: 'Authentication' },
  'role-select': { title: 'Demo Role Switcher', breadcrumb: 'Authentication / Role Selection' },
  'dashboard-bu-head': { title: 'BU Head Dashboard', breadcrumb: 'Cockpit / Executive' },
  'dashboard-delivery-head': { title: 'Delivery Head Dashboard', breadcrumb: 'Cockpit / Delivery' },
  'dashboard-program-manager': { title: 'Program Manager Dashboard', breadcrumb: 'Cockpit / Programs' },
  'dashboard-project-manager': { title: 'Project Manager Dashboard', breadcrumb: 'Cockpit / Projects' },
  'dashboard-finance-analyst': { title: 'Finance Analyst Dashboard', breadcrumb: 'Cockpit / Finance Maker' },
  'dashboard-finance-approver': { title: 'Finance Approver Dashboard', breadcrumb: 'Cockpit / Finance Checker' },
  'dashboard-pmo': { title: 'PMO Governance Dashboard', breadcrumb: 'Cockpit / PMO (Currency Masked)' },
  'dashboard-kam': { title: 'KAM Account Dashboard', breadcrumb: 'Cockpit / Key Accounts' },
  'dashboard-admin': { title: 'System Administration Dashboard', breadcrumb: 'Cockpit / Administration' },
  accounts: { title: 'Account Scorecard', breadcrumb: 'Scorecards / Accounts' },
  'sbu-scorecards': { title: 'SBU Scorecards', breadcrumb: 'Scorecards / SBUs' },
  'executive-summary': { title: 'Executive Summary', breadcrumb: 'Overview / Executive Summary' },
  'quarterly-trend': { title: 'Quarterly Profitability Trend', breadcrumb: 'Overview / Quarterly Trend' },
  'project-details': { title: 'Project Profitability Details', breadcrumb: 'Projects / Details' },
  projects: { title: 'Projects & SOW Registry', breadcrumb: 'Delivery / Projects & SOWs' },
  'staffing-plan': { title: 'Quarterly Staffing Plan', breadcrumb: 'Delivery / Staffing Plan' },
  'cost-buildup': { title: 'Cadre-wise Cost Build-up', breadcrumb: 'Delivery / Cost Build-up' },
  'revenue-upload': { title: 'Revenue Upload & Workbook Import', breadcrumb: 'Finance / Revenue Upload' },
  'revenue-validation': { title: 'Revenue Data Validation', breadcrumb: 'Finance / Validation' },
  approvals: { title: 'Maker-Checker Approval Queue', breadcrumb: 'Governance / Approvals' },
  'approval-details': { title: 'Approval Request Details', breadcrumb: 'Governance / Approval Review' },
  'rate-cards': { title: 'Rate Card Management', breadcrumb: 'Finance / Rate Cards' },
  'cost-baselines': { title: 'Confidential Cost Baseline Management', breadcrumb: 'Finance / Cost Baselines' },
  'what-if': { title: 'What-if Staffing & Margin Simulation', breadcrumb: 'Delivery / What-if Simulation' },
  'rotation-tracker': { title: 'Bucket-Level Rotation & SOW Tracker', breadcrumb: 'Governance / Rotation & SOWs' },
  'action-tracker': { title: 'Corrective Action Tracker', breadcrumb: 'Governance / Action Tracker' },
  'user-management': { title: 'User Management', breadcrumb: 'Administration / Users' },
  'role-permissions': { title: 'Role & Permission Matrix', breadcrumb: 'Administration / RBAC Matrix' },
  'master-data': { title: 'Master Data Management', breadcrumb: 'Administration / Master Data' },
  'kpi-settings': { title: 'KPI, Target Mix & Policy Configuration', breadcrumb: 'Administration / KPI Policy' },
  'calendar-settings': { title: 'Working Hours & Holiday Calendar', breadcrumb: 'Administration / Calendar' },
  'audit-log': { title: 'System Audit Log', breadcrumb: 'Administration / Audit Log' },
  reports: { title: 'Reports, Exports & Excel Mapping', breadcrumb: 'Governance / Reports & Mapping' },
};
