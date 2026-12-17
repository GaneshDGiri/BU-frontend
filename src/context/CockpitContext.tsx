import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AccountRecord,
  ActionItem,
  ApprovalRequest,
  AuditLogEntry,
  CadreRateCard,
  GlobalFilters,
  KPIPolicyConfig,
  NotificationItem,
  ProfitabilityBucket,
  ProgramRecord,
  ProjectRecord,
  QuarterId,
  QuarterRevenueRecord,
  RoleId,
  SBURecord,
  ScreenId,
  StaffingByBucket,
  UserRecord,
} from '../types';
import { INITIAL_CADRE_RATE_CARDS, INITIAL_KPI_POLICY } from '../sampleData/cadreRates';
import { INITIAL_ACCOUNTS, INITIAL_PROGRAMS, INITIAL_SBUS, ROLE_METADATA } from '../sampleData/masterData';
import { INITIAL_PROJECTS, INITIAL_REVENUE_RECORDS } from '../sampleData/projects';
import {
  INITIAL_ACTIONS,
  INITIAL_APPROVAL_REQUESTS,
  INITIAL_AUDIT_LOG,
  INITIAL_NOTIFICATIONS,
  INITIAL_USERS,
} from '../sampleData/governance';

interface CockpitContextValue {
  isAuthenticated: boolean;
  loginAsRole: (role: RoleId, screen?: ScreenId) => void;
  logout: () => void;
  activeRole: RoleId;
  switchRole: (role: RoleId) => void;
  currentScreen: ScreenId;
  navigate: (screen: ScreenId, opts?: { projectId?: string; accountId?: string; sbuId?: string; approvalId?: string }) => void;

  selectedProjectId: string;
  setSelectedProjectId: (id: string) => void;
  selectedAccountId: string;
  setSelectedAccountId: (id: string) => void;
  selectedSbuId: string;
  setSelectedSbuId: (id: string) => void;
  selectedApprovalId: string;
  setSelectedApprovalId: (id: string) => void;

  theme: 'light' | 'dark';
  toggleTheme: () => void;

  filters: GlobalFilters;
  setFilters: React.Dispatch<React.SetStateAction<GlobalFilters>>;
  clearFilters: () => void;

  sbus: SBURecord[];
  setSbus: React.Dispatch<React.SetStateAction<SBURecord[]>>;
  accounts: AccountRecord[];
  setAccounts: React.Dispatch<React.SetStateAction<AccountRecord[]>>;
  programs: ProgramRecord[];
  setPrograms: React.Dispatch<React.SetStateAction<ProgramRecord[]>>;
  projects: ProjectRecord[];
  scopedProjects: ProjectRecord[];
  filteredProjects: ProjectRecord[];
  scopedAccounts: AccountRecord[];
  revenueRecords: QuarterRevenueRecord[];
  rateCards: CadreRateCard[];
  policy: KPIPolicyConfig;
  approvals: ApprovalRequest[];
  actions: ActionItem[];
  users: UserRecord[];
  auditLog: AuditLogEntry[];
  notifications: NotificationItem[];

  toast: { type: 'success' | 'error' | 'info'; message: string } | null;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: () => void;

  // Domain actions
  updateProjectStaffing: (projectId: string, quarter: QuarterId, buckets: StaffingByBucket) => void;
  addProject: (project: ProjectRecord) => void;
  submitRevenueRecords: (entries: Array<{ projectId: string; fy: string; quarter: QuarterId; amount: number; reason: string }>) => void;
  processApproval: (id: string, decision: 'Approved' | 'Rejected' | 'Clarification Requested', note: string) => boolean;
  submitRateCardChange: (bucket: ProfitabilityBucket, updates: Partial<CadreRateCard>, reason: string) => void;
  updatePolicy: (nextPolicy: KPIPolicyConfig) => void;
  addActionItem: (item: Omit<ActionItem, 'id'>) => void;
  updateActionStatus: (id: string, status: ActionItem['status']) => void;
  addUser: (user: Omit<UserRecord, 'id' | 'lastLogin'>) => void;
  toggleUserActive: (id: string) => void;
  updateUserRole: (id: string, role: RoleId, scopeLabel: string) => void;
  markAllNotificationsRead: () => void;
  appendAuditLog: (action: string, module: string, previousValue: string, updatedValue: string) => void;
}

const DEFAULT_FILTERS: GlobalFilters = {
  customerGroup: 'ALL',
  region: 'ALL',
  sbuId: 'ALL',
  accountId: 'ALL',
  kam: 'ALL',
  programId: 'ALL',
  projectId: 'ALL',
  fy: 'FY2025-26',
  period: 'YTD',
};

const CockpitContext = createContext<CockpitContextValue | null>(null);

export const CockpitProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [activeRole, setActiveRole] = useState<RoleId>('BU_HEAD');
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('dashboard-bu-head');

  const [selectedProjectId, setSelectedProjectId] = useState('PRJ-101');
  const [selectedAccountId, setSelectedAccountId] = useState('ACC-NEX');
  const [selectedSbuId, setSelectedSbuId] = useState('SBU-DE');
  const [selectedApprovalId, setSelectedApprovalId] = useState('APR-2026-041');

  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [filters, setFilters] = useState<GlobalFilters>(DEFAULT_FILTERS);

  const [sbus, setSbus] = useState<SBURecord[]>(INITIAL_SBUS);
  const [accounts, setAccounts] = useState<AccountRecord[]>(INITIAL_ACCOUNTS);
  const [programs, setPrograms] = useState<ProgramRecord[]>(INITIAL_PROGRAMS);
  const [projects, setProjects] = useState<ProjectRecord[]>(INITIAL_PROJECTS);
  const [revenueRecords, setRevenueRecords] = useState<QuarterRevenueRecord[]>(INITIAL_REVENUE_RECORDS);
  const [rateCards, setRateCards] = useState<CadreRateCard[]>(INITIAL_CADRE_RATE_CARDS);
  const [policy, setPolicy] = useState<KPIPolicyConfig>(INITIAL_KPI_POLICY);
  const [approvals, setApprovals] = useState<ApprovalRequest[]>(INITIAL_APPROVAL_REQUESTS);
  const [actions, setActions] = useState<ActionItem[]>(INITIAL_ACTIONS);
  const [users, setUsers] = useState<UserRecord[]>(INITIAL_USERS);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOG);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
  };

  const dismissToast = () => setToast(null);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const appendAuditLog = (
    action: string,
    module: string,
    previousValue: string,
    updatedValue: string
  ) => {
    const meta = ROLE_METADATA[activeRole];
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const entry: AuditLogEntry = {
      id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
      user: meta.personaName,
      role: meta.label,
      action,
      module,
      previousValue,
      updatedValue,
      timestamp: now,
      effectiveDate: policy.effectiveDate,
      version: policy.version,
    };
    setAuditLog((prev) => [entry, ...prev]);
  };

  const loginAsRole = (role: RoleId, screen?: ScreenId) => {
    setActiveRole(role);
    setIsAuthenticated(true);
    setCurrentScreen(screen ?? ROLE_METADATA[role].defaultScreen);
    setFilters(DEFAULT_FILTERS);
    showToast(`Signed in as ${ROLE_METADATA[role].personaName} (${ROLE_METADATA[role].label})`, 'success');
  };

  const logout = () => {
    setIsAuthenticated(false);
    setCurrentScreen('login');
  };

  const switchRole = (role: RoleId) => {
    setActiveRole(role);
    setCurrentScreen(ROLE_METADATA[role].defaultScreen);
    setFilters(DEFAULT_FILTERS);
    showToast(`Switched demo view to ${ROLE_METADATA[role].label}`, 'info');
  };

  const navigate = (
    screen: ScreenId,
    opts?: { projectId?: string; accountId?: string; sbuId?: string; approvalId?: string }
  ) => {
    if (opts?.projectId) setSelectedProjectId(opts.projectId);
    if (opts?.accountId) setSelectedAccountId(opts.accountId);
    if (opts?.sbuId) setSelectedSbuId(opts.sbuId);
    if (opts?.approvalId) setSelectedApprovalId(opts.approvalId);
    setCurrentScreen(screen);
  };

  const clearFilters = () => setFilters(DEFAULT_FILTERS);

  // Role-based scope restriction
  const scopedProjects = useMemo(() => {
    if (activeRole === 'PROGRAM_MANAGER') {
      return projects.filter((p) => p.programManager === 'Rohan Deshmukh');
    }
    if (activeRole === 'PROJECT_MANAGER') {
      return projects.filter((p) => p.projectManager === 'Sneha Kulkarni');
    }
    if (activeRole === 'KAM') {
      return projects.filter((p) => p.kam === 'Ananya Chatterjee');
    }
    return projects;
  }, [projects, activeRole]);

  const scopedAccounts = useMemo(() => {
    const allowedAccountIds = new Set(scopedProjects.map((p) => p.accountId));
    if (activeRole === 'KAM' || activeRole === 'PROGRAM_MANAGER' || activeRole === 'PROJECT_MANAGER') {
      return accounts.filter((a) => allowedAccountIds.has(a.id));
    }
    return accounts;
  }, [accounts, scopedProjects, activeRole]);

  const filteredProjects = useMemo(() => {
    return scopedProjects.filter((p) => {
      if (filters.customerGroup !== 'ALL' && p.customerGroup !== filters.customerGroup) return false;
      if (filters.region !== 'ALL' && p.region !== filters.region) return false;
      if (filters.sbuId !== 'ALL' && p.sbuId !== filters.sbuId) return false;
      if (filters.accountId !== 'ALL' && p.accountId !== filters.accountId) return false;
      if (filters.kam !== 'ALL' && p.kam !== filters.kam) return false;
      if (filters.programId !== 'ALL' && p.programId !== filters.programId) return false;
      if (filters.projectId !== 'ALL' && p.id !== filters.projectId) return false;
      return true;
    });
  }, [scopedProjects, filters]);

  const updateProjectStaffing = (
    projectId: string,
    quarter: QuarterId,
    buckets: StaffingByBucket
  ) => {
    const persona = ROLE_METADATA[activeRole].personaName;
    const today = new Date().toISOString().slice(0, 10);
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          staffing: {
            ...p.staffing,
            [quarter]: {
              ...p.staffing[quarter],
              buckets,
              lastUpdated: today,
              updatedBy: persona,
              isSavedPlan: true,
            },
          },
        };
      })
    );
    appendAuditLog(
      `Saved ${quarter} Staffing Plan`,
      `Staffing Plan (${projectId})`,
      'Prior baseline staffing mix',
      `Updated by ${persona} on ${today}`
    );
    showToast(`Saved ${quarter} staffing plan for ${projectId} (Demo State)`, 'success');
  };

  const addProject = (project: ProjectRecord) => {
    setProjects((prev) => [project, ...prev]);
    appendAuditLog(
      'Registered Profit Centre Project & SOW',
      'Project Registry',
      'New record',
      `${project.code} · ${project.name} (SOW ${project.sowId})`
    );
    showToast(`Registered ${project.code} – ${project.name}`, 'success');
  };

  const submitRevenueRecords = (
    entries: Array<{ projectId: string; fy: string; quarter: QuarterId; amount: number; reason: string }>
  ) => {
    const persona = ROLE_METADATA[activeRole].personaName;
    const today = new Date().toISOString().slice(0, 10);

    setRevenueRecords((prev) => {
      const next = [...prev];
      for (const e of entries) {
        const idx = next.findIndex(
          (r) => r.projectId === e.projectId && r.fy === e.fy && r.quarter === e.quarter
        );
        const updated: QuarterRevenueRecord = {
          id: idx >= 0 ? next[idx].id : `REV-${e.projectId}-${e.quarter}`,
          projectId: e.projectId,
          fy: e.fy,
          quarter: e.quarter,
          amount: e.amount,
          status: 'Pending Approval',
          submittedBy: persona,
          submittedAt: today,
          validationNotes: e.reason,
        };
        if (idx >= 0) next[idx] = updated;
        else next.push(updated);
      }
      return next;
    });

    const newApprovals: ApprovalRequest[] = entries.map((e, i) => {
      const prj = projects.find((p) => p.id === e.projectId);
      return {
        id: `APR-2026-${Math.floor(100 + Math.random() * 899 + i)}`,
        requestType: 'Revenue Submission',
        submittedBy: persona,
        submittedByRole: activeRole,
        projectId: e.projectId,
        accountId: prj?.accountId,
        projectOrAccountLabel: `${prj?.name ?? e.projectId}`,
        quarter: e.quarter,
        fy: e.fy,
        previousValue: 'Prior / Missing',
        proposedValue: `$${e.amount.toLocaleString('en-US')}`,
        reason: e.reason || 'Quarterly revenue import submission.',
        supportingInfo: 'Submitted via Finance Revenue Upload workflow.',
        submittedAt: `${today} 12:00`,
        status: 'Pending',
        requiresApproverRole: 'FINANCE_APPROVER',
        payload: {
          revenueRecordId: `REV-${e.projectId}-${e.quarter}`,
          proposedRevenueAmount: e.amount,
        },
      };
    });

    setApprovals((prev) => [...newApprovals, ...prev]);
    appendAuditLog(
      `Submitted ${entries.length} Revenue Record(s)`,
      'Revenue Upload',
      'Missing / Draft',
      'Pending Finance Approver Review'
    );
    showToast(`${entries.length} revenue submission(s) sent to Approval Queue`, 'success');
  };

  const processApproval = (
    id: string,
    decision: 'Approved' | 'Rejected' | 'Clarification Requested',
    note: string
  ): boolean => {
    const req = approvals.find((a) => a.id === id);
    if (!req) return false;
    const persona = ROLE_METADATA[activeRole].personaName;

    // Enforce Maker-Checker: users cannot approve/reject their own submitted requests
    if (req.submittedBy === persona) {
      showToast('Maker-Checker Violation: You cannot authorize your own submission.', 'error');
      return false;
    }

    if (decision === 'Rejected' && !note.trim()) {
      showToast('A rejection reason is mandatory.', 'error');
      return false;
    }

    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    setApprovals((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, status: decision, reviewerNote: note, reviewedBy: persona, reviewedAt: now }
          : a
      )
    );

    // If approved revenue submission, publish it to Approved so dashboards update immediately!
    if (req.requestType === 'Revenue Submission' && req.projectId && req.quarter !== 'YTD') {
      setRevenueRecords((prev) =>
        prev.map((r) => {
          if (r.projectId === req.projectId && r.fy === req.fy && r.quarter === req.quarter) {
            return {
              ...r,
              status: decision === 'Approved' ? 'Approved' : decision === 'Rejected' ? 'Rejected' : 'Pending Approval',
              validationNotes: note || r.validationNotes,
            };
          }
          return r;
        })
      );
    }

    appendAuditLog(
      `${decision} ${req.requestType}`,
      `Approval Queue (${req.id})`,
      req.previousValue,
      `${req.proposedValue} · ${decision}`
    );
    showToast(`Request ${id} marked as ${decision}`, decision === 'Rejected' ? 'info' : 'success');
    return true;
  };

  const submitRateCardChange = (
    bucket: ProfitabilityBucket,
    updates: Partial<CadreRateCard>,
    reason: string
  ) => {
    const existing = rateCards.find((r) => r.bucket === bucket);
    if (!existing) return;
    const persona = ROLE_METADATA[activeRole].personaName;
    const today = new Date().toISOString().slice(0, 10);

    // Apply in demo state & create audit + approval record for governance trace
    setRateCards((prev) =>
      prev.map((r) => (r.bucket === bucket ? { ...r, ...updates, effectiveDate: today } : r))
    );
    const req: ApprovalRequest = {
      id: `APR-2026-${Math.floor(100 + Math.random() * 899)}`,
      requestType: updates.costBaselinePerHr ? 'Cost Baseline Change' : 'Rate Card Change',
      submittedBy: persona,
      submittedByRole: activeRole,
      projectOrAccountLabel: `Bucket ${bucket} – ${existing.cadre}`,
      quarter: 'Q4',
      fy: policy.fiscalYear,
      previousValue: `Bill $${existing.derivedHourlyRate}/hr · Cost $${existing.costBaselinePerHr}/hr`,
      proposedValue: `Bill $${updates.derivedHourlyRate ?? existing.derivedHourlyRate}/hr · Cost $${updates.costBaselinePerHr ?? existing.costBaselinePerHr}/hr`,
      reason: reason || 'Updated cadre rate / cost baseline configuration.',
      supportingInfo: 'Submitted from Rate Card / Cost Baseline screen.',
      submittedAt: `${today} 11:00`,
      status: 'Pending',
      requiresApproverRole: 'FINANCE_APPROVER',
    };
    setApprovals((prev) => [req, ...prev]);
    appendAuditLog(
      `Modified Bucket ${bucket} Rate/Cost`,
      'Rate Card & Cost Baseline',
      `$${existing.derivedHourlyRate}/hr / $${existing.costBaselinePerHr}/hr`,
      `Pending approval (${req.id})`
    );
    showToast(`Updated Bucket ${bucket} & logged governance request ${req.id}`, 'success');
  };

  const updatePolicy = (nextPolicy: KPIPolicyConfig) => {
    const mixSum = Object.values(nextPolicy.targetTeamMix).reduce((a, b) => a + b, 0);
    if (Math.abs(mixSum - 100) > 0.01) {
      showToast(`Target Team Mix must total 100% (currently ${mixSum.toFixed(1)}%)`, 'error');
      return;
    }
    setPolicy(nextPolicy);
    appendAuditLog(
      'Updated KPI & Policy Settings',
      'KPI & Policy Configuration',
      `Target SGM ${policy.targetSgmPct}% · ${policy.hoursPerFteQuarter} hrs/qtr`,
      `Target SGM ${nextPolicy.targetSgmPct}% · ${nextPolicy.hoursPerFteQuarter} hrs/qtr`
    );
    showToast('KPI & Policy Settings updated across cockpit calculations', 'success');
  };

  const addActionItem = (item: Omit<ActionItem, 'id'>) => {
    const created: ActionItem = { ...item, id: `ACT-${Math.floor(10 + Math.random() * 89)}` };
    setActions((prev) => [created, ...prev]);
    appendAuditLog('Created Corrective Action', 'Action Tracker', '-', `${created.id}: ${created.title}`);
    showToast(`Added action item ${created.id}`, 'success');
  };

  const updateActionStatus = (id: string, status: ActionItem['status']) => {
    setActions((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    appendAuditLog('Updated Action Status', 'Action Tracker', id, status);
    showToast(`Action ${id} updated to ${status}`, 'success');
  };

  const addUser = (user: Omit<UserRecord, 'id' | 'lastLogin'>) => {
    const created: UserRecord = {
      ...user,
      id: `USR-${Math.floor(11 + Math.random() * 88)}`,
      lastLogin: 'Never (Pending Invite)',
    };
    setUsers((prev) => [created, ...prev]);
    appendAuditLog('Created User Account', 'User Management', '-', `${created.name} (${created.role})`);
    showToast(`Added user ${created.name}`, 'success');
  };

  const toggleUserActive = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u;
        const nextActive = !u.active;
        appendAuditLog(
          nextActive ? 'Activated User' : 'Deactivated User',
          'User Management',
          u.active ? 'Active' : 'Inactive',
          nextActive ? 'Active' : 'Inactive'
        );
        return { ...u, active: nextActive };
      })
    );
    showToast('Updated user activation status', 'info');
  };

  const updateUserRole = (id: string, role: RoleId, scopeLabel: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, role, scopeLabel } : u))
    );
    appendAuditLog('Updated User Role & Scope', 'User Management', id, `${role} · ${scopeLabel}`);
    showToast('Updated user role and data scope', 'success');
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <CockpitContext.Provider
      value={{
        isAuthenticated,
        loginAsRole,
        logout,
        activeRole,
        switchRole,
        currentScreen,
        navigate,
        selectedProjectId,
        setSelectedProjectId,
        selectedAccountId,
        setSelectedAccountId,
        selectedSbuId,
        setSelectedSbuId,
        selectedApprovalId,
        setSelectedApprovalId,
        theme,
        toggleTheme,
        filters,
        setFilters,
        clearFilters,
        sbus,
        setSbus,
        accounts,
        setAccounts,
        programs,
        setPrograms,
        projects,
        scopedProjects,
        filteredProjects,
        scopedAccounts,
        revenueRecords,
        rateCards,
        policy,
        approvals,
        actions,
        users,
        auditLog,
        notifications,
        toast,
        showToast,
        dismissToast,
        updateProjectStaffing,
        addProject,
        submitRevenueRecords,
        processApproval,
        submitRateCardChange,
        updatePolicy,
        addActionItem,
        updateActionStatus,
        addUser,
        toggleUserActive,
        updateUserRole,
        markAllNotificationsRead,
        appendAuditLog,
      }}
    >
      {children}
    </CockpitContext.Provider>
  );
};

export function useCockpit() {
  const ctx = useContext(CockpitContext);
  if (!ctx) throw new Error('useCockpit must be used inside CockpitProvider');
  return ctx;
}
