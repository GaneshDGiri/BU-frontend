import React from 'react';
import { CockpitProvider, useCockpit } from './context/CockpitContext';
import { AppShell } from './components/AppShell';
import { LoginPage } from './pages/LoginPage';
import {
  BuHeadDashboard,
  DeliveryHeadDashboard,
  ProgramManagerDashboard,
  ProjectManagerDashboard,
} from './pages/dashboards/ExecutiveDashboards';
import {
  FinanceAnalystDashboard,
  FinanceApproverDashboard,
  PmoDashboard,
} from './pages/dashboards/FinanceGovernanceDashboards';
import {
  AdminDashboard,
  KamDashboard,
} from './pages/dashboards/KamAdminDashboards';
import {
  AccountScorecardPage,
  ExecutiveSummaryPage,
  QuarterlyTrendPage,
  SbuScorecardPage,
} from './pages/ScorecardPages';
import {
  CostBuildupPage,
  ProjectDetailsPage,
  ProjectsRegistryPage,
  StaffingPlanPage,
  WhatIfSimulationPage,
} from './pages/ProjectStaffingPages';
import {
  ApprovalDetailsPage,
  ApprovalQueuePage,
  CostBaselineManagementPage,
  RateCardManagementPage,
  RevenueUploadPage,
  RevenueValidationPage,
} from './pages/FinanceApprovalPages';
import {
  ActionTrackerPage,
  RotationTrackerPage,
} from './pages/GovernancePages';
import {
  AuditLogPage,
  CalendarSettingsPage,
  KpiSettingsPage,
  MasterDataPage,
  RolePermissionsPage,
  UserManagementPage,
} from './pages/AdminPages';
import { ReportsMappingPage } from './pages/ReportsMappingPage';

const CockpitRouter: React.FC = () => {
  const { isAuthenticated, currentScreen } = useCockpit();

  if (!isAuthenticated || currentScreen === 'login') {
    return <LoginPage mode="login" />;
  }
  if (currentScreen === 'role-select') {
    return <LoginPage mode="role-select" />;
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'dashboard-bu-head':
        return <BuHeadDashboard />;
      case 'dashboard-delivery-head':
        return <DeliveryHeadDashboard />;
      case 'dashboard-program-manager':
        return <ProgramManagerDashboard />;
      case 'dashboard-project-manager':
        return <ProjectManagerDashboard />;
      case 'dashboard-finance-analyst':
        return <FinanceAnalystDashboard />;
      case 'dashboard-finance-approver':
        return <FinanceApproverDashboard />;
      case 'dashboard-pmo':
        return <PmoDashboard />;
      case 'dashboard-kam':
        return <KamDashboard />;
      case 'dashboard-admin':
        return <AdminDashboard />;
      case 'accounts':
        return <AccountScorecardPage />;
      case 'sbu-scorecards':
        return <SbuScorecardPage />;
      case 'executive-summary':
        return <ExecutiveSummaryPage />;
      case 'quarterly-trend':
        return <QuarterlyTrendPage />;
      case 'projects':
        return <ProjectsRegistryPage />;
      case 'project-details':
        return <ProjectDetailsPage />;
      case 'staffing-plan':
        return <StaffingPlanPage />;
      case 'cost-buildup':
        return <CostBuildupPage />;
      case 'what-if':
        return <WhatIfSimulationPage />;
      case 'revenue-upload':
        return <RevenueUploadPage />;
      case 'revenue-validation':
        return <RevenueValidationPage />;
      case 'approvals':
        return <ApprovalQueuePage />;
      case 'approval-details':
        return <ApprovalDetailsPage />;
      case 'rate-cards':
        return <RateCardManagementPage />;
      case 'cost-baselines':
        return <CostBaselineManagementPage />;
      case 'rotation-tracker':
        return <RotationTrackerPage />;
      case 'action-tracker':
        return <ActionTrackerPage />;
      case 'user-management':
        return <UserManagementPage />;
      case 'role-permissions':
        return <RolePermissionsPage />;
      case 'master-data':
        return <MasterDataPage />;
      case 'kpi-settings':
        return <KpiSettingsPage />;
      case 'calendar-settings':
        return <CalendarSettingsPage />;
      case 'audit-log':
        return <AuditLogPage />;
      case 'reports':
        return <ReportsMappingPage />;
      default:
        return <BuHeadDashboard />;
    }
  };

  return <AppShell>{renderScreen()}</AppShell>;
};

export default function App() {
  return (
    <CockpitProvider>
      <CockpitRouter />
    </CockpitProvider>
  );
}
