import React, { useMemo } from 'react';
import { useCockpit } from '../../context/CockpitContext';
import {
  aggregateProjectsMetrics,
  computeProjectMetrics,
  formatCurrency,
  QUARTERS,
} from '../../utils/kpiEngine';
import {
  KpiCard,
  RagBadge,
  SampleDataNotice,
  SectionCard,
  StatusLabel,
} from '../../components/ui';
import { ChartCanvas } from '../../components/ChartCanvas';
import {
  Activity,
  AlertTriangle,
  Building2,
  Database,
  DollarSign,
  FolderKanban,
  KeyRound,
  Layers,
  Percent,
  ScrollText,
  Settings,
  Sliders,
  UserCheck,
  Users,
} from 'lucide-react';

export const KamDashboard: React.FC = () => {
  const {
    scopedAccounts,
    filteredProjects,
    filters,
    revenueRecords,
    rateCards,
    policy,
    actions,
    navigate,
  } = useCockpit();

  const kamMetrics = useMemo(
    () => aggregateProjectsMetrics(filteredProjects, filters.fy, filters.period, revenueRecords, rateCards, policy),
    [filteredProjects, filters.fy, filters.period, revenueRecords, rateCards, policy]
  );

  const projectRows = filteredProjects.map((p) => ({
    project: p,
    m: computeProjectMetrics(p, filters.fy, filters.period, revenueRecords, rateCards, policy),
  }));

  const atRisk = projectRows.filter(
    (r) => r.m.ragStatus === 'At Risk' || r.m.ragStatus === 'Critical'
  ).length;

  const qTrend = QUARTERS.map((q) => ({
    q,
    m: aggregateProjectsMetrics(filteredProjects, filters.fy, q, revenueRecords, rateCards, policy),
  }));

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote="KAM Scope: Assigned Accounts Only · What-If Simulation Read-Only (Cannot Save Baseline Staffing)" />

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        <KpiCard label="Assigned Accounts" value={`${scopedAccounts.length}`} subtext="My Key Accounts" icon={Building2} />
        <KpiCard label="Account Revenue" value={formatCurrency(kamMetrics.revenue)} subtext={filters.period} icon={DollarSign} />
        <KpiCard label="Average SGM" value={`${kamMetrics.sgmPct.toFixed(1)}%`} subtext={`Deviation ${kamMetrics.sgmDeviation >= 0 ? '+' : ''}${kamMetrics.sgmDeviation.toFixed(1)}%`} icon={Percent} tone={kamMetrics.sgmDeviation >= 0 ? 'good' : 'warn'} />
        <KpiCard label="Account Health" value={`${Math.round(kamMetrics.healthScore)}/100`} subtext={kamMetrics.ragStatus} icon={Activity} />
        <KpiCard label="Projects At Risk" value={`${atRisk}`} subtext="Out of assigned projects" icon={AlertTriangle} tone={atRisk > 0 ? 'bad' : 'good'} />
        <KpiCard label="Rate Realization" value={`${kamMetrics.rateRealizationPct.toFixed(1)}%`} subtext={`Target ${policy.targetRateRealizationPct}%`} icon={Percent} />
      </div>

      {/* My Accounts Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {scopedAccounts.map((acc) => {
          const accPrjs = filteredProjects.filter((p) => p.accountId === acc.id);
          const m = aggregateProjectsMetrics(accPrjs, filters.fy, filters.period, revenueRecords, rateCards, policy);
          return (
            <SectionCard
              key={acc.id}
              title={acc.name}
              subtitle={`${acc.customerGroup} · ${acc.region} · Target SGM ${acc.targetSgmPct}%`}
              action={<RagBadge status={m.ragStatus} score={m.healthScore} />}
            >
              <div className="grid grid-cols-3 gap-3 text-xs mb-3">
                <div>
                  <div className="text-slate-500">Revenue</div>
                  <div className="font-mono font-semibold text-sm mt-0.5">{formatCurrency(m.revenue)}</div>
                </div>
                <div>
                  <div className="text-slate-500">Actual SGM %</div>
                  <div className="font-mono font-semibold text-sm mt-0.5">{m.sgmPct.toFixed(1)}%</div>
                </div>
                <div>
                  <div className="text-slate-500">Rate Realization</div>
                  <div className="font-mono font-semibold text-sm mt-0.5">{m.rateRealizationPct.toFixed(1)}%</div>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-500">Weakest Lever: <strong className="text-slate-800 dark:text-slate-200">{m.weakestLever.label}</strong></span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('accounts', { accountId: acc.id })}
                    className="text-blue-700 dark:text-blue-400 font-medium hover:underline"
                  >
                    Account Scorecard
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('what-if', { projectId: accPrjs[0]?.id })}
                    className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 font-medium hover:underline"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Simulate</span>
                  </button>
                </div>
              </div>
            </SectionCard>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Account Quarterly Revenue & SGM Trend" subtitle="Q1–Q4 performance across assigned accounts">
          <ChartCanvas
            type="line"
            height={230}
            data={{
              labels: qTrend.map((x) => x.q),
              datasets: [
                {
                  label: 'SGM %',
                  data: qTrend.map((x) => Number(x.m.sgmPct.toFixed(1))),
                  borderColor: '#1d4ed8',
                  tension: 0.3,
                },
                {
                  label: 'Rate Realization %',
                  data: qTrend.map((x) => Number(x.m.rateRealizationPct.toFixed(1))),
                  borderColor: '#16a34a',
                  tension: 0.3,
                },
              ],
            }}
          />
        </SectionCard>

        <SectionCard title="Project Performance & Rate Realization" subtitle="Drill down or launch rate revision what-if scenarios">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                  <th className="py-2 pr-2 font-medium">Project</th>
                  <th className="py-2 px-2 font-medium text-right">Revenue</th>
                  <th className="py-2 px-2 font-medium text-right">SGM %</th>
                  <th className="py-2 px-2 font-medium text-right">Realization</th>
                  <th className="py-2 pl-2 font-medium">RAG</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {projectRows.map(({ project, m }) => (
                  <tr
                    key={project.id}
                    onClick={() => navigate('project-details', { projectId: project.id })}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                  >
                    <td className="py-2 pr-2 font-medium">{project.code} · {project.name}</td>
                    <td className="py-2 px-2 text-right font-mono">{formatCurrency(m.revenue)}</td>
                    <td className="py-2 px-2 text-right font-mono">{m.sgmPct.toFixed(1)}%</td>
                    <td className="py-2 px-2 text-right font-mono">{m.rateRealizationPct.toFixed(1)}%</td>
                    <td className="py-2 pl-2"><RagBadge status={m.ragStatus} score={m.healthScore} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Account Action Tracker" subtitle="Open corrective & commercial actions for assigned accounts">
        <div className="space-y-2">
          {actions
            .filter((a) => scopedAccounts.some((acc) => acc.id === a.accountId))
            .map((a) => (
              <div key={a.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-medium">{a.title}</div>
                  <div className="text-[11px] text-slate-500">{a.lever} · Owner: {a.owner} · Due {a.dueDate}</div>
                </div>
                <StatusLabel status={a.status} tone={a.status === 'Completed' ? 'good' : 'warn'} />
              </div>
            ))}
        </div>
      </SectionCard>
    </div>
  );
};

export const AdminDashboard: React.FC = () => {
  const {
    users,
    projects,
    accounts,
    sbus,
    approvals,
    auditLog,
    policy,
    navigate,
  } = useCockpit();

  const activeUsers = users.filter((u) => u.active).length;
  const pendingConfig = approvals.filter(
    (a) => a.status === 'Pending' && (a.requestType === 'Admin Config Change' || a.requestType === 'Rate Card Change')
  ).length;

  const adminModules = [
    { screen: 'user-management' as const, title: 'User Management', desc: 'Add/edit users, activate/deactivate, assign roles & scopes', icon: Users },
    { screen: 'role-permissions' as const, title: 'Role & Permission Matrix', desc: '9-role RBAC permission matrix across all cockpit modules', icon: KeyRound },
    { screen: 'master-data' as const, title: 'Master Data & Cadre Mapping', desc: 'Customer groups, regions, accounts, SBUs, KAMs & bands', icon: Database },
    { screen: 'rate-cards' as const, title: 'Rate Card Configuration', desc: 'Monthly bill rate & derived hourly rates by bucket', icon: DollarSign },
    { screen: 'cost-baselines' as const, title: 'Cost Baseline Configuration', desc: 'Confidential cadre cost baseline, actual & adjusted cost/hr', icon: Layers },
    { screen: 'kpi-settings' as const, title: 'KPI & Policy Settings', desc: 'Target SGM, BMI weights, Health Score weights & 100% team mix', icon: Settings },
    { screen: 'calendar-settings' as const, title: 'Calendar & Working Hours', desc: `${policy.hoursPerFteQuarter} hrs/qtr basis, working days & regional holidays`, icon: Activity },
    { screen: 'audit-log' as const, title: 'Audit Log', desc: 'Immutable change trace with effective dates and versions', icon: ScrollText },
  ];

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote="System Administrator Console · Financial changes route to Finance Approver; policy/role changes route to BU/Delivery Head" />

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        <KpiCard label="Total Users" value={`${users.length}`} subtext="Configured accounts" icon={Users} />
        <KpiCard label="Active Users" value={`${activeUsers}`} subtext="Enabled in RBAC" icon={UserCheck} tone="good" />
        <KpiCard label="Total Projects" value={`${projects.length}`} subtext="Profit Centre V1" icon={FolderKanban} />
        <KpiCard label="Total Accounts" value={`${accounts.length}`} subtext="Master data accounts" icon={Building2} />
        <KpiCard label="Active SBUs" value={`${sbus.length}`} subtext="Business units" icon={Layers} />
        <KpiCard label="Pending Config Req." value={`${pendingConfig}`} subtext="Awaiting governance" icon={Settings} tone={pendingConfig > 0 ? 'warn' : 'good'} />
      </div>

      <SectionCard title="Administration Modules" subtitle="Select any administrative module to configure master data, RBAC, or policy parameters">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {adminModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.screen}
                type="button"
                onClick={() => navigate(mod.screen)}
                className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-600/60 transition-colors"
              >
                <Icon className="w-4 h-4 text-blue-700 dark:text-blue-400 mb-2" />
                <div className="text-sm font-semibold">{mod.title}</div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{mod.desc}</p>
              </button>
            );
          })}
        </div>
      </SectionCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Active KPI & Calendar Policy Snapshot" subtitle={`Policy ${policy.version} · Effective ${policy.effectiveDate}`}>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
              <div className="text-slate-500">Quarterly Hours Basis</div>
              <div className="font-mono font-semibold text-base mt-0.5">{policy.hoursPerFteQuarter} hrs / FTE</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
              <div className="text-slate-500">Target SGM / Margin Gate</div>
              <div className="font-mono font-semibold text-base mt-0.5">{policy.targetSgmPct}% / {policy.marginGateFloorPct}%</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
              <div className="text-slate-500">Health Weights</div>
              <div className="font-mono font-semibold text-xs mt-1">40 / 15 / 13 / 12 / 12 / 8</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60">
              <div className="text-slate-500">Target Team Mix Total</div>
              <div className="font-mono font-semibold text-base mt-0.5 text-emerald-700 dark:text-emerald-400">
                {Object.values(policy.targetTeamMix).reduce((a, b) => a + b, 0)}%
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Recent Audit Trail"
          subtitle="Latest administrative and governance events"
          action={
            <button
              type="button"
              onClick={() => navigate('audit-log')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
            >
              Full Audit Log
            </button>
          }
        >
          <div className="space-y-2 text-xs">
            {auditLog.slice(0, 4).map((log) => (
              <div key={log.id} className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                <div className="flex justify-between font-medium">
                  <span>{log.action}</span>
                  <span className="font-mono text-[11px] text-slate-400">{log.timestamp}</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {log.user} ({log.role}) · {log.module}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
};
