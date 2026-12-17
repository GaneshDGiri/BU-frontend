export type RoleId =
  | 'BU_HEAD'
  | 'DELIVERY_HEAD'
  | 'PROGRAM_MANAGER'
  | 'PROJECT_MANAGER'
  | 'FINANCE_ANALYST'
  | 'FINANCE_APPROVER'
  | 'PMO'
  | 'KAM'
  | 'ADMIN';

export type ProfitabilityBucket = 'C' | 'SM' | 'M' | 'A3' | 'A2' | 'A1' | 'A0' | 'X';

export type QuarterId = 'Q1' | 'Q2' | 'Q3' | 'Q4';
export type PeriodFilter = QuarterId | 'YTD';

export type RAGStatus = 'On Track' | 'Watch' | 'At Risk' | 'Critical';

export type ScreenId =
  | 'login'
  | 'role-select'
  | 'dashboard-bu-head'
  | 'dashboard-delivery-head'
  | 'dashboard-program-manager'
  | 'dashboard-project-manager'
  | 'dashboard-finance-analyst'
  | 'dashboard-finance-approver'
  | 'dashboard-pmo'
  | 'dashboard-kam'
  | 'dashboard-admin'
  | 'accounts'
  | 'sbu-scorecards'
  | 'executive-summary'
  | 'quarterly-trend'
  | 'project-details'
  | 'projects'
  | 'staffing-plan'
  | 'cost-buildup'
  | 'revenue-upload'
  | 'revenue-validation'
  | 'approvals'
  | 'approval-details'
  | 'rate-cards'
  | 'cost-baselines'
  | 'what-if'
  | 'rotation-tracker'
  | 'action-tracker'
  | 'user-management'
  | 'role-permissions'
  | 'master-data'
  | 'kpi-settings'
  | 'calendar-settings'
  | 'audit-log'
  | 'reports';

export interface RoleMeta {
  id: RoleId;
  label: string;
  shortLabel: string;
  defaultScreen: ScreenId;
  personaName: string;
  personaTitle: string;
  scopeDescription: string;
  hideFinancialAmounts: boolean;
  hideConfidentialCostBaseline: boolean;
  readOnlySimulationOnly: boolean;
}

export interface CadreRateCard {
  bucket: ProfitabilityBucket;
  bucketLabel: string;
  band: string;
  cadre: string;
  roleMapping: string;
  gradeCode: string;
  experienceRange: string;
  monthlyBillRate: number;
  derivedHourlyRate: number;
  costBaselinePerHr: number;
  actualCostPerHr: number;
  adjustedCostPerHr: number;
  bmiWeight: number;
  effectiveDate: string;
  version: string;
}

export interface BucketFTE {
  billed: number;
  buffer: number;
  longTenure: number;
}

export type StaffingByBucket = Record<ProfitabilityBucket, BucketFTE>;

export interface QuarterStaffing {
  quarter: QuarterId;
  fy: string;
  buckets: StaffingByBucket;
  lastUpdated: string;
  updatedBy: string;
  isSavedPlan: boolean;
}

export type RevenueStatus = 'Approved' | 'Pending Approval' | 'Rejected' | 'Missing';

export interface QuarterRevenueRecord {
  id: string;
  projectId: string;
  fy: string;
  quarter: QuarterId;
  amount: number;
  status: RevenueStatus;
  submittedBy: string;
  submittedAt: string;
  validationNotes?: string;
}

export interface AccountRecord {
  id: string;
  name: string;
  customerGroup: string;
  region: string;
  sbuId: string;
  kam: string;
  targetSgmPct: number;
}

export interface ProgramRecord {
  id: string;
  name: string;
  accountId: string;
  sbuId: string;
  programManager: string;
}

export interface SBURecord {
  id: string;
  name: string;
  head: string;
  targetSgmPct: number;
}

export interface ProjectRecord {
  id: string;
  code: string;
  name: string;
  accountId: string;
  programId: string;
  sbuId: string;
  customerGroup: string;
  region: string;
  kam: string;
  programManager: string;
  projectManager: string;
  engagementType: 'T&M' | 'Fixed Price' | 'Managed Capacity';
  scopeType: 'Profit Centre';
  sowId: string;
  sowStartDate: string;
  sowExpiryDate: string;
  targetSgmPct: number;
  currency: 'USD';
  fxRate: number;
  staffing: Record<QuarterId, QuarterStaffing>;
}

export interface LeverScore {
  key: 'sgm' | 'hcUtil' | 'bmi' | 'rateRealization' | 'pyramid' | 'fresherDensity';
  label: string;
  weight: number;
  actualDisplay: string;
  targetDisplay: string;
  actualValue: number;
  targetValue: number;
  score: number; // 0-100
  weightedContribution: number;
  responsibleOwner: string;
}

export interface ComputedMetrics {
  revenue: number;
  directCost: number;
  grossMargin: number;
  sgmPct: number;
  sgmDeviation: number;
  costCeiling: number;
  bmi: number;
  pyramidRatio: number;
  fresherDensityPct: number;
  hcUtilizationPct: number;
  rateRealizationPct: number;
  revenuePerFte: number;
  gmPerFte: number;
  billedFte: number;
  bufferFte: number;
  totalFte: number;
  longTenureFte: number;
  rateCardPotentialRevenue: number;
  healthScore: number;
  rawHealthScore: number;
  marginGateApplied: boolean;
  ragStatus: RAGStatus;
  weakestLever: LeverScore;
  levers: LeverScore[];
  bucketBreakdown: Array<{
    bucket: ProfitabilityBucket;
    billedFte: number;
    bufferFte: number;
    totalFte: number;
    longTenureFte: number;
    hourlyCost: number;
    hourlyRate: number;
    directCost: number;
    rateCardPotential: number;
  }>;
}

export interface ApprovalRequest {
  id: string;
  requestType:
    | 'Revenue Submission'
    | 'Cost Baseline Change'
    | 'Rate Card Change'
    | 'SOW & FX Change'
    | 'Admin Config Change';
  submittedBy: string;
  submittedByRole: RoleId;
  projectId?: string;
  accountId?: string;
  projectOrAccountLabel: string;
  quarter: PeriodFilter;
  fy: string;
  previousValue: string;
  proposedValue: string;
  reason: string;
  supportingInfo: string;
  submittedAt: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Clarification Requested';
  requiresApproverRole: 'FINANCE_APPROVER' | 'BU_HEAD';
  reviewerNote?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  payload?: {
    revenueRecordId?: string;
    proposedRevenueAmount?: number;
  };
}

export interface ActionItem {
  id: string;
  title: string;
  projectId: string;
  accountId: string;
  lever: string;
  owner: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Completed' | 'Overdue';
  notes: string;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: RoleId;
  scopeLabel: string;
  scopedAccountIds?: string[];
  scopedProgramIds?: string[];
  scopedProjectIds?: string[];
  active: boolean;
  lastLogin: string;
}

export interface AuditLogEntry {
  id: string;
  user: string;
  role: string;
  action: string;
  module: string;
  previousValue: string;
  updatedValue: string;
  timestamp: string;
  effectiveDate: string;
  version: string;
}

export interface HolidayItem {
  id: string;
  date: string;
  name: string;
  region: string;
}

export interface KPIPolicyConfig {
  targetSgmPct: number;
  targetHcUtilizationPct: number;
  targetRateRealizationPct: number;
  targetBmi: number;
  targetPyramidRatio: number;
  targetFresherDensityPct: number;
  marginGateFloorPct: number;
  healthWeights: {
    sgm: number;
    hcUtil: number;
    bmi: number;
    rateRealization: number;
    pyramid: number;
    fresherDensity: number;
  };
  ragThresholds: {
    onTrack: number;
    watch: number;
    atRisk: number;
  };
  targetTeamMix: Record<ProfitabilityBucket, number>;
  workingDaysPerMonth: number;
  hoursPerDay: number;
  hoursPerFteQuarter: number;
  fiscalYear: string;
  effectiveDate: string;
  version: string;
  holidays: HolidayItem[];
}

export interface GlobalFilters {
  customerGroup: string;
  region: string;
  sbuId: string;
  accountId: string;
  kam: string;
  programId: string;
  projectId: string;
  fy: string;
  period: PeriodFilter;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
  targetScreen?: ScreenId;
}
