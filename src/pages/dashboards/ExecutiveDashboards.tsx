import React, { useMemo, useState } from 'react';
import { useCockpit } from '../../context/CockpitContext';
import {
  aggregateProjectsMetrics,
  computeProjectMetrics,
  formatCurrency,
  QUARTERS,
} from '../../utils/kpiEngine';
import {
  EmptyState,
  KpiCard,
  RagBadge,
  SampleDataNotice,
  SectionCard,
  StatusLabel,
} from '../../components/ui';
import { ChartCanvas } from '../../components/ChartCanvas';
import { PROFITABILITY_BUCKETS } from '../../sampleData/cadreRates';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  DollarSign,
  Layers,
  Percent,
  RefreshCw,
  Sliders,
  TrendingUp,
  Users,
} from 'lucide-react';

export const BuHeadDashboard: React.FC = () => {
  const {
    filteredProjects,
    scopedAccounts,
    sbus,
    filters,
    revenueRecords,
    rateCards,
    policy,
    actions,
    approvals,
    navigate,
  } = useCockpit();

  const buMetrics = useMemo(
    () =>
      aggregateProjectsMetrics(
        filteredProjects,
        filters.fy,
        filters.period,
        revenueRecords,
        rateCards,
        policy
      ),
    [filteredProjects, filters.fy, filters.period, revenueRecords, rateCards, policy]
  );

  const accountRows = useMemo(() => {
    return scopedAccounts
      .map((acc) => {
        const prjs = filteredProjects.filter((p) => p.accountId === acc.id);
        if (prjs.length === 0) return null;
        const m = aggregateProjectsMetrics(prjs, filters.fy, filters.period, revenueRecords, rateCards, policy);
        return { account: acc, projects: prjs, metrics: m };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [scopedAccounts, filteredProjects, filters.fy, filters.period, revenueRecords, rateCards, policy]);

  const quarterlyTrend = useMemo(() => {
    return QUARTERS.map((q) => {
      const m = aggregateProjectsMetrics(filteredProjects, filters.fy, q, revenueRecords, rateCards, policy);
      return { quarter: q, ...m };
    });
  }, [filteredProjects, filters.fy, revenueRecords, rateCards, policy]);

  const ragCounts = useMemo(() => {
    const counts = { 'On Track': 0, Watch: 0, 'At Risk': 0, Critical: 0 };
    for (const p of filteredProjects) {
      const m = computeProjectMetrics(p, filters.fy, filters.period, revenueRecords, rateCards, policy);
      counts[m.ragStatus] += 1;
    }
    return counts;
  }, [filteredProjects, filters.fy, filters.period, revenueRecords, rateCards, policy]);

  const attentionAccounts = accountRows.filter(
    (r) => r.metrics.ragStatus === 'Critical' || r.metrics.ragStatus === 'At Risk' || r.metrics.sgmDeviation < 0
  );

  const pendingConfigApprovals = approvals.filter(
    (a) => a.status === 'Pending' && a.requiresApproverRole === 'BU_HEAD'
  );

  if (filteredProjects.length === 0) {
    return (
      <EmptyState
        title="No Projects Match Active Filters"
        description="Adjust or clear the global filters above to view BU profitability metrics."
      />
    );
  }

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote={`Active Scope: ${filteredProjects.length} Profit Centre Projects (${filters.period} ${filters.fy})`} />

      {/* 8 Executive KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
        <KpiCard label="Total Revenue" value={formatCurrency(buMetrics.revenue)} subtext="Approved Qtr/YTD" icon={DollarSign} />
        <KpiCard label="Direct Cost" value={formatCurrency(buMetrics.directCost)} subtext={`${policy.hoursPerFteQuarter} hrs/qtr basis`} icon={DollarSign} />
        <KpiCard label="Gross Margin" value={formatCurrency(buMetrics.grossMargin)} subtext={`Ceiling ${formatCurrency(buMetrics.costCeiling)}`} icon={TrendingUp} tone={buMetrics.grossMargin > 0 ? 'good' : 'bad'} />
        <KpiCard label="SGM %" value={`${buMetrics.sgmPct.toFixed(1)}%`} subtext={`Target ${policy.targetSgmPct.toFixed(1)}%`} icon={Percent} tone={buMetrics.sgmPct >= policy.targetSgmPct ? 'good' : buMetrics.sgmPct >= policy.marginGateFloorPct ? 'warn' : 'bad'} />
        <KpiCard label="Health Score" value={`${Math.round(buMetrics.healthScore)}/100`} subtext={buMetrics.ragStatus} icon={Activity} tone={buMetrics.healthScore >= 80 ? 'good' : buMetrics.healthScore >= 65 ? 'warn' : 'bad'} />
        <KpiCard label="BMI" value={buMetrics.bmi.toFixed(2)} subtext={`Target ≤ ${policy.targetBmi}`} icon={Layers} />
        <KpiCard label="Pyramid Ratio" value={`${buMetrics.pyramidRatio.toFixed(2)}x`} subtext={`Target ${policy.targetPyramidRatio}x`} icon={Users} />
        <KpiCard label="HC Utilization" value={`${buMetrics.hcUtilizationPct.toFixed(1)}%`} subtext={`${buMetrics.billedFte.toFixed(1)} / ${buMetrics.totalFte.toFixed(1)} FTE`} icon={CheckCircle2} tone={buMetrics.hcUtilizationPct >= policy.targetHcUtilizationPct ? 'good' : 'warn'} />
      </div>

      {/* Monthly Business Review Summary + Weakest Lever */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <SectionCard
          title="BU Profitability & MBR Executive Summary"
          subtitle="Profit Centre V1 rollup across approved revenue & staffing baselines"
          className="lg:col-span-2"
          action={
            <button
              type="button"
              onClick={() => navigate('executive-summary')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
            >
              <span>Full Executive Summary</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          }
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
              <div className="text-slate-500 dark:text-slate-400">Rate Realization</div>
              <div className="text-xl font-semibold font-mono tabular-nums mt-1">
                {buMetrics.rateRealizationPct.toFixed(1)}%
              </div>
              <div className="text-slate-500 mt-1">Target {policy.targetRateRealizationPct}%</div>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
              <div className="text-slate-500 dark:text-slate-400">Revenue / GM per FTE</div>
              <div className="text-xl font-semibold font-mono tabular-nums mt-1">
                {formatCurrency(buMetrics.revenuePerFte)}
              </div>
              <div className="text-slate-500 mt-1">GM/FTE: {formatCurrency(buMetrics.gmPerFte)}</div>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
              <div className="text-slate-500 dark:text-slate-400">Fresher Density (A1+A0)</div>
              <div className="text-xl font-semibold font-mono tabular-nums mt-1">
                {buMetrics.fresherDensityPct.toFixed(1)}%
              </div>
              <div className="text-slate-500 mt-1">Target {policy.targetFresherDensityPct}%</div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <RagBadge status={buMetrics.ragStatus} score={buMetrics.healthScore} />
              <span className="text-slate-500">·</span>
              <span>
                Weakest Lever: <strong>{buMetrics.weakestLever.label}</strong> ({buMetrics.weakestLever.actualDisplay} vs target {buMetrics.weakestLever.targetDisplay})
              </span>
              <span className="text-slate-500">·</span>
              <span>Owner: <strong>{buMetrics.weakestLever.responsibleOwner}</strong></span>
            </div>
            <button
              type="button"
              onClick={() => navigate('action-tracker')}
              className="text-blue-700 dark:text-blue-400 font-medium hover:underline"
            >
              View Action Tracker ({actions.filter((a) => a.status !== 'Completed').length} Open)
            </button>
          </div>
        </SectionCard>

        <SectionCard title="Health Score Distribution" subtitle="Project count by RAG band">
          <ChartCanvas
            type="doughnut"
            height={210}
            data={{
              labels: ['On Track (80-100)', 'Watch (65-79)', 'At Risk (50-64)', 'Critical (<50)'],
              datasets: [
                {
                  data: [
                    ragCounts['On Track'],
                    ragCounts['Watch'],
                    ragCounts['At Risk'],
                    ragCounts['Critical'],
                  ],
                  backgroundColor: ['#16a34a', '#d97706', '#ea580c', '#dc2626'],
                  borderWidth: 0,
                },
              ],
            }}
          />
        </SectionCard>
      </div>

      {/* Charts Row: Revenue vs Direct Cost + Quarterly SGM Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Revenue vs Direct Cost by Quarter" subtitle={`${filters.fy} approved revenue against bucket direct cost`}>
          <ChartCanvas
            type="bar"
            height={240}
            data={{
              labels: quarterlyTrend.map((q) => q.quarter),
              datasets: [
                {
                  label: 'Approved Revenue ($)',
                  data: quarterlyTrend.map((q) => Math.round(q.revenue)),
                  backgroundColor: '#1d4ed8',
                  borderRadius: 6,
                },
                {
                  label: 'Direct Cost ($)',
                  data: quarterlyTrend.map((q) => Math.round(q.directCost)),
                  backgroundColor: '#64748b',
                  borderRadius: 6,
                },
              ],
            }}
          />
        </SectionCard>

        <SectionCard title="Quarterly Gross Margin & SGM % Trend" subtitle="Actual SGM % vs BU target benchmark">
          <ChartCanvas
            type="line"
            height={240}
            data={{
              labels: quarterlyTrend.map((q) => q.quarter),
              datasets: [
                {
                  label: 'Actual SGM %',
                  data: quarterlyTrend.map((q) => Number(q.sgmPct.toFixed(1))),
                  borderColor: '#16a34a',
                  backgroundColor: 'rgba(22, 163, 74, 0.12)',
                  fill: true,
                  tension: 0.3,
                },
                {
                  label: 'Target SGM %',
                  data: quarterlyTrend.map(() => policy.targetSgmPct),
                  borderColor: '#94a3b8',
                  borderDash: [5, 5],
                  pointRadius: 0,
                },
              ],
            }}
          />
        </SectionCard>
      </div>

      {/* Account-Wise Profitability Table */}
      <SectionCard
        title="Account-Wise Profitability & Health"
        subtitle="Click any account row to open its Account Scorecard drill-down"
        action={
          <button
            type="button"
            onClick={() => navigate('accounts')}
            className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
          >
            All Account Scorecards
          </button>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-left">
                <th className="py-2.5 pr-3 font-medium">Account</th>
                <th className="py-2.5 px-3 font-medium">KAM</th>
                <th className="py-2.5 px-3 font-medium text-right">FTE</th>
                <th className="py-2.5 px-3 font-medium text-right">Revenue</th>
                <th className="py-2.5 px-3 font-medium text-right">Direct Cost</th>
                <th className="py-2.5 px-3 font-medium text-right">Gross Margin</th>
                <th className="py-2.5 px-3 font-medium text-right">SGM %</th>
                <th className="py-2.5 px-3 font-medium">Health & RAG</th>
                <th className="py-2.5 pl-3 font-medium">Weakest Lever</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {accountRows.map(({ account, metrics }) => (
                <tr
                  key={account.id}
                  onClick={() => navigate('accounts', { accountId: account.id })}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                >
                  <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100">
                    {account.name}
                    <div className="text-[11px] text-slate-500 font-normal">
                      {account.customerGroup} · {account.region}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{account.kam}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">{metrics.totalFte.toFixed(1)}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">{formatCurrency(metrics.revenue)}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">{formatCurrency(metrics.directCost)}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">{formatCurrency(metrics.grossMargin)}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold">
                    {metrics.sgmPct.toFixed(1)}%
                  </td>
                  <td className="py-2.5 px-3">
                    <RagBadge status={metrics.ragStatus} score={metrics.healthScore} />
                  </td>
                  <td className="py-2.5 pl-3 text-slate-600 dark:text-slate-300">
                    {metrics.weakestLever.label} ({metrics.weakestLever.actualDisplay})
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* SBU Performance + Cadre Pyramid + Attention & Governance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard
          title="SBU-Wise Performance"
          subtitle="Compare delivery profitability across Strategic Business Units"
          action={
            <button
              type="button"
              onClick={() => navigate('sbu-scorecards')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
            >
              Open SBU Scorecards
            </button>
          }
        >
          <div className="space-y-3">
            {sbus.map((sbu) => {
              const sbuPrjs = filteredProjects.filter((p) => p.sbuId === sbu.id);
              const m = aggregateProjectsMetrics(sbuPrjs, filters.fy, filters.period, revenueRecords, rateCards, policy);
              return (
                <div
                  key={sbu.id}
                  onClick={() => navigate('sbu-scorecards', { sbuId: sbu.id })}
                  className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 cursor-pointer flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{sbu.name}</div>
                    <div className="text-[11px] text-slate-500">
                      Lead: {sbu.head} · {sbuPrjs.length} Projects · {m.totalFte.toFixed(1)} FTE
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-right">
                    <div>
                      <div className="text-xs font-mono font-semibold">{formatCurrency(m.revenue)}</div>
                      <div className="text-[11px] text-slate-500">SGM {m.sgmPct.toFixed(1)}%</div>
                    </div>
                    <RagBadge status={m.ragStatus} score={m.healthScore} />
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard
          title="Cadre Pyramid Visualization (Billed vs Buffer FTE)"
          subtitle="Profitability bucket distribution across filtered BU portfolio"
        >
          <ChartCanvas
            type="bar"
            height={230}
            options={{
              scales: {
                x: { stacked: true },
                y: { stacked: true },
              },
            }}
            data={{
              labels: buMetrics.bucketBreakdown.map((b) => b.bucket),
              datasets: [
                {
                  label: 'Billed FTE',
                  data: buMetrics.bucketBreakdown.map((b) => Number(b.billedFte.toFixed(1))),
                  backgroundColor: '#1d4ed8',
                  borderRadius: 4,
                },
                {
                  label: 'Buffer / Investment FTE',
                  data: buMetrics.bucketBreakdown.map((b) => Number(b.bufferFte.toFixed(1))),
                  backgroundColor: '#f59e0b',
                  borderRadius: 4,
                },
              ],
            }}
          />
        </SectionCard>
      </div>

      {/* Attention Accounts, Rotation Candidates & Admin Config Approvals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <SectionCard title="Accounts Requiring Attention" subtitle="Margin gate breaches or negative SGM variance">
          {attentionAccounts.length === 0 ? (
            <p className="text-xs text-slate-500">All filtered accounts are meeting target benchmarks.</p>
          ) : (
            <div className="space-y-2.5">
              {attentionAccounts.map(({ account, metrics }) => (
                <div
                  key={account.id}
                  onClick={() => navigate('accounts', { accountId: account.id })}
                  className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{account.name}</span>
                    <RagBadge status={metrics.ragStatus} score={metrics.healthScore} />
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    SGM {metrics.sgmPct.toFixed(1)}% vs {account.targetSgmPct}% · Weakest: {metrics.weakestLever.label}
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="Rotation Candidates (Bucket Level)"
          subtitle="Long-tenure FTE summary (no individual PII in V1)"
          action={
            <button
              type="button"
              onClick={() => navigate('rotation-tracker')}
              className="text-xs text-blue-700 dark:text-blue-400 font-medium hover:underline"
            >
              Open Rotation Tracker
            </button>
          }
        >
          <div className="text-3xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {buMetrics.longTenureFte.toFixed(0)} <span className="text-sm font-normal text-slate-500">FTE</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Identified across M, A3, and A2 buckets for N-1 optimization / cross-account rotation.
          </p>
          <div className="mt-3 space-y-1.5 text-xs">
            {buMetrics.bucketBreakdown
              .filter((b) => b.longTenureFte > 0)
              .map((b) => (
                <div key={b.bucket} className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span>Bucket {b.bucket}</span>
                  <span className="font-mono font-medium">{b.longTenureFte} long-tenure FTE</span>
                </div>
              ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Governance & Config Approvals"
          subtitle="Admin configuration requests for BU Head review"
          action={
            <button
              type="button"
              onClick={() => navigate('approvals')}
              className="text-xs text-blue-700 dark:text-blue-400 font-medium hover:underline"
            >
              Approval Queue
            </button>
          }
        >
          {pendingConfigApprovals.length === 0 ? (
            <div className="text-xs text-slate-500">
              No pending BU Head admin approvals. Recent policy update APR-2026-033 was approved.
            </div>
          ) : (
            pendingConfigApprovals.map((req) => (
              <div key={req.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 text-xs">
                <div className="font-semibold">{req.projectOrAccountLabel}</div>
                <div className="text-slate-500 mt-1">{req.proposedValue}</div>
              </div>
            ))
          )}
          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => navigate('kpi-settings')}
              className="w-full py-2 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Review KPI & Policy Settings
            </button>
          </div>
        </SectionCard>
      </div>
    </div>
  );
};

export const DeliveryHeadDashboard: React.FC = () => {
  const {
    filteredProjects,
    sbus,
    filters,
    revenueRecords,
    rateCards,
    policy,
    actions,
    updateActionStatus,
    navigate,
  } = useCockpit();

  const metrics = useMemo(
    () => aggregateProjectsMetrics(filteredProjects, filters.fy, filters.period, revenueRecords, rateCards, policy),
    [filteredProjects, filters.fy, filters.period, revenueRecords, rateCards, policy]
  );

  const projectRows = useMemo(
    () =>
      filteredProjects.map((p) => ({
        project: p,
        m: computeProjectMetrics(p, filters.fy, filters.period, revenueRecords, rateCards, policy),
      })),
    [filteredProjects, filters.fy, filters.period, revenueRecords, rateCards, policy]
  );

  const atRiskProjects = projectRows.filter(
    (r) => r.m.ragStatus === 'At Risk' || r.m.ragStatus === 'Critical'
  );

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote="Delivery Head Focus: Utilization, Pyramid Mix, Buffer FTE & Execution Health" />

      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
        <KpiCard label="Delivery Health" value={`${Math.round(metrics.healthScore)}/100`} subtext={metrics.ragStatus} icon={Activity} tone={metrics.healthScore >= 80 ? 'good' : 'warn'} />
        <KpiCard label="HC Utilization" value={`${metrics.hcUtilizationPct.toFixed(1)}%`} subtext={`Target ${policy.targetHcUtilizationPct}%`} icon={Users} tone={metrics.hcUtilizationPct >= policy.targetHcUtilizationPct ? 'good' : 'warn'} />
        <KpiCard label="Buffer / Inv. FTE" value={metrics.bufferFte.toFixed(1)} subtext={`Out of ${metrics.totalFte.toFixed(1)} total FTE`} icon={AlertTriangle} tone={metrics.bufferFte > 10 ? 'warn' : 'neutral'} />
        <KpiCard label="Pyramid Ratio" value={`${metrics.pyramidRatio.toFixed(2)}x`} subtext={`Target ${policy.targetPyramidRatio}x`} icon={Layers} />
        <KpiCard label="Fresher Density" value={`${metrics.fresherDensityPct.toFixed(1)}%`} subtext={`Target ${policy.targetFresherDensityPct}%`} icon={Percent} />
        <KpiCard label="SGM %" value={`${metrics.sgmPct.toFixed(1)}%`} subtext={`GM ${formatCurrency(metrics.grossMargin)}`} icon={DollarSign} />
        <KpiCard label="Projects At Risk" value={`${atRiskProjects.length}`} subtext="At Risk or Critical" icon={AlertTriangle} tone={atRiskProjects.length > 0 ? 'bad' : 'good'} />
        <KpiCard label="Rotation Candidates" value={`${metrics.longTenureFte.toFixed(0)} FTE`} subtext="Long-tenure buckets" icon={RefreshCw} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Actual Staffing Mix vs Policy Target Mix (%)" subtitle="Compares current portfolio FTE % against Admin-configured Target Team Mix">
          <ChartCanvas
            type="bar"
            height={240}
            data={{
              labels: PROFITABILITY_BUCKETS,
              datasets: [
                {
                  label: 'Actual Portfolio Mix %',
                  data: metrics.bucketBreakdown.map((b) =>
                    metrics.totalFte > 0 ? Number(((b.totalFte / metrics.totalFte) * 100).toFixed(1)) : 0
                  ),
                  backgroundColor: '#1d4ed8',
                  borderRadius: 4,
                },
                {
                  label: 'Target Policy Mix %',
                  data: PROFITABILITY_BUCKETS.map((b) => policy.targetTeamMix[b]),
                  backgroundColor: '#94a3b8',
                  borderRadius: 4,
                },
              ],
            }}
          />
        </SectionCard>

        <SectionCard title="SBU Delivery & Utilization Summary" subtitle="SBU-level utilization, buffer FTE, and health score">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                  <th className="py-2 pr-2 font-medium">SBU</th>
                  <th className="py-2 px-2 font-medium text-right">Billed FTE</th>
                  <th className="py-2 px-2 font-medium text-right">Buffer FTE</th>
                  <th className="py-2 px-2 font-medium text-right">HC Util %</th>
                  <th className="py-2 px-2 font-medium text-right">SGM %</th>
                  <th className="py-2 pl-2 font-medium">Health</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sbus.map((s) => {
                  const prjs = filteredProjects.filter((p) => p.sbuId === s.id);
                  const m = aggregateProjectsMetrics(prjs, filters.fy, filters.period, revenueRecords, rateCards, policy);
                  return (
                    <tr key={s.id} onClick={() => navigate('sbu-scorecards', { sbuId: s.id })} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer">
                      <td className="py-2.5 pr-2 font-medium">{s.name}</td>
                      <td className="py-2.5 px-2 text-right font-mono">{m.billedFte.toFixed(1)}</td>
                      <td className="py-2.5 px-2 text-right font-mono">{m.bufferFte.toFixed(1)}</td>
                      <td className="py-2.5 px-2 text-right font-mono">{m.hcUtilizationPct.toFixed(1)}%</td>
                      <td className="py-2.5 px-2 text-right font-mono">{m.sgmPct.toFixed(1)}%</td>
                      <td className="py-2.5 pl-2"><RagBadge status={m.ragStatus} score={m.healthScore} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>

      {/* Delivery Action Tracker & At-Risk Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Delivery Intervention Queue (At-Risk / Critical)" subtitle="Projects breaching Margin Gate or utilization thresholds">
          <div className="space-y-2.5">
            {atRiskProjects.map(({ project, m }) => (
              <div
                key={project.id}
                onClick={() => navigate('project-details', { projectId: project.id })}
                className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-semibold">{project.code} · {project.name}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    PM: {project.projectManager} · Buffer: {m.bufferFte.toFixed(1)} FTE · Weakest: {m.weakestLever.label}
                    {m.marginGateApplied && ' · Margin Gate Capped'}
                  </div>
                </div>
                <RagBadge status={m.ragStatus} score={m.healthScore} />
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Delivery Action Tracker" subtitle="Update corrective actions directly from Delivery cockpit">
          <div className="space-y-2.5">
            {actions.slice(0, 5).map((act) => (
              <div key={act.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="font-medium truncate">{act.title}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {act.lever} · Owner: {act.owner} · Due {act.dueDate}
                  </div>
                </div>
                <select
                  value={act.status}
                  onChange={(e) => updateActionStatus(act.id, e.target.value as typeof act.status)}
                  className="px-2 py-1 text-[11px] rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Overdue">Overdue</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
};

export const ProgramManagerDashboard: React.FC = () => {
  const {
    filteredProjects,
    programs,
    filters,
    revenueRecords,
    rateCards,
    policy,
    actions,
    updateActionStatus,
    navigate,
  } = useCockpit();

  const prgMetrics = useMemo(
    () => aggregateProjectsMetrics(filteredProjects, filters.fy, filters.period, revenueRecords, rateCards, policy),
    [filteredProjects, filters.fy, filters.period, revenueRecords, rateCards, policy]
  );

  const projectRows = useMemo(
    () =>
      filteredProjects.map((p) => ({
        project: p,
        m: computeProjectMetrics(p, filters.fy, filters.period, revenueRecords, rateCards, policy),
      })),
    [filteredProjects, filters.fy, filters.period, revenueRecords, rateCards, policy]
  );

  const atRiskCount = projectRows.filter(
    (r) => r.m.ragStatus === 'At Risk' || r.m.ragStatus === 'Critical'
  ).length;

  const qTrend = useMemo(
    () =>
      QUARTERS.map((q) => ({
        q,
        m: aggregateProjectsMetrics(filteredProjects, filters.fy, q, revenueRecords, rateCards, policy),
      })),
    [filteredProjects, filters.fy, revenueRecords, rateCards, policy]
  );

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote={`Program Manager Scope: ${filteredProjects.length} projects across assigned programs`} />

      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
        <KpiCard label="Total Projects" value={`${filteredProjects.length}`} subtext={`${programs.filter((prg) => filteredProjects.some((p) => p.programId === prg.id)).length} active programs`} icon={Layers} />
        <KpiCard label="Program Revenue" value={formatCurrency(prgMetrics.revenue)} subtext={filters.period} icon={DollarSign} />
        <KpiCard label="Direct Cost" value={formatCurrency(prgMetrics.directCost)} subtext={`Ceiling ${formatCurrency(prgMetrics.costCeiling)}`} icon={DollarSign} />
        <KpiCard label="Gross Margin" value={formatCurrency(prgMetrics.grossMargin)} subtext={`GM/FTE ${formatCurrency(prgMetrics.gmPerFte)}`} icon={TrendingUp} />
        <KpiCard label="Average SGM" value={`${prgMetrics.sgmPct.toFixed(1)}%`} subtext={`Target ${policy.targetSgmPct}%`} icon={Percent} tone={prgMetrics.sgmPct >= policy.targetSgmPct ? 'good' : 'warn'} />
        <KpiCard label="Health Score" value={`${Math.round(prgMetrics.healthScore)}/100`} subtext={prgMetrics.ragStatus} icon={Activity} />
        <KpiCard label="Projects At Risk" value={`${atRiskCount}`} subtext="Need action plan" icon={AlertTriangle} tone={atRiskCount > 0 ? 'bad' : 'good'} />
        <KpiCard label="Rotation Candidates" value={`${prgMetrics.longTenureFte.toFixed(0)} FTE`} subtext="Long-tenure buckets" icon={RefreshCw} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Program Quarterly SGM % Trend" subtitle="Quarterly margin trajectory across assigned projects">
          <ChartCanvas
            type="line"
            height={230}
            data={{
              labels: qTrend.map((x) => x.q),
              datasets: [
                {
                  label: 'Program SGM %',
                  data: qTrend.map((x) => Number(x.m.sgmPct.toFixed(1))),
                  borderColor: '#1d4ed8',
                  backgroundColor: 'rgba(29, 78, 216, 0.1)',
                  fill: true,
                  tension: 0.3,
                },
                {
                  label: 'Target SGM %',
                  data: qTrend.map(() => policy.targetSgmPct),
                  borderColor: '#94a3b8',
                  borderDash: [4, 4],
                  pointRadius: 0,
                },
              ],
            }}
          />
        </SectionCard>

        <SectionCard title="Direct Cost vs Cost Ceiling by Project" subtitle="Projects exceeding Cost Ceiling erode target SGM">
          <ChartCanvas
            type="bar"
            height={230}
            data={{
              labels: projectRows.map((r) => r.project.code),
              datasets: [
                {
                  label: 'Direct Cost ($)',
                  data: projectRows.map((r) => Math.round(r.m.directCost)),
                  backgroundColor: '#334155',
                  borderRadius: 4,
                },
                {
                  label: 'Cost Ceiling ($)',
                  data: projectRows.map((r) => Math.round(r.m.costCeiling)),
                  backgroundColor: '#16a34a',
                  borderRadius: 4,
                },
              ],
            }}
          />
        </SectionCard>
      </div>

      <SectionCard title="Project Profitability & Weakest Lever" subtitle="Click any project to inspect staffing plans and drill down">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                <th className="py-2 pr-3 font-medium">Project</th>
                <th className="py-2 px-3 font-medium">PM</th>
                <th className="py-2 px-3 font-medium text-right">FTE</th>
                <th className="py-2 px-3 font-medium text-right">Revenue</th>
                <th className="py-2 px-3 font-medium text-right">Direct Cost</th>
                <th className="py-2 px-3 font-medium text-right">SGM %</th>
                <th className="py-2 px-3 font-medium">RAG & Score</th>
                <th className="py-2 px-3 font-medium">Weakest Lever</th>
                <th className="py-2 pl-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {projectRows.map(({ project, m }) => (
                <tr key={project.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="py-2.5 pr-3 font-medium">
                    {project.code} · {project.name}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{project.projectManager}</td>
                  <td className="py-2.5 px-3 text-right font-mono">{m.totalFte.toFixed(1)}</td>
                  <td className="py-2.5 px-3 text-right font-mono">{formatCurrency(m.revenue)}</td>
                  <td className="py-2.5 px-3 text-right font-mono">{formatCurrency(m.directCost)}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-semibold">{m.sgmPct.toFixed(1)}%</td>
                  <td className="py-2.5 px-3"><RagBadge status={m.ragStatus} score={m.healthScore} /></td>
                  <td className="py-2.5 px-3">{m.weakestLever.label} ({m.weakestLever.actualDisplay})</td>
                  <td className="py-2.5 pl-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => navigate('project-details', { projectId: project.id })}
                      className="text-blue-700 dark:text-blue-400 hover:underline font-medium"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('staffing-plan', { projectId: project.id })}
                      className="text-slate-600 dark:text-slate-300 hover:underline"
                    >
                      Staffing
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard title="Program Action Tracker" subtitle="Monitor corrective action owners across program projects">
        <div className="space-y-2">
          {actions
            .filter((a) => filteredProjects.some((p) => p.id === a.projectId))
            .map((a) => (
              <div key={a.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-medium">{a.title}</div>
                  <div className="text-[11px] text-slate-500">
                    {a.projectId} · {a.lever} · Owner: {a.owner} · Due {a.dueDate}
                  </div>
                </div>
                <select
                  value={a.status}
                  onChange={(e) => updateActionStatus(a.id, e.target.value as typeof a.status)}
                  className="px-2 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Overdue">Overdue</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            ))}
        </div>
      </SectionCard>
    </div>
  );
};

export const ProjectManagerDashboard: React.FC = () => {
  const {
    filteredProjects,
    selectedProjectId,
    setSelectedProjectId,
    filters,
    revenueRecords,
    rateCards,
    policy,
    actions,
    navigate,
  } = useCockpit();

  const activeProject =
    filteredProjects.find((p) => p.id === selectedProjectId) ?? filteredProjects[0];

  const [selectedQ, setSelectedQ] = useState<'Q1' | 'Q2' | 'Q3' | 'Q4'>('Q4');

  if (!activeProject) {
    return (
      <EmptyState
        title="No Project Selected"
        description="Clear global filters to view your assigned Profit Centre projects."
      />
    );
  }

  const m = computeProjectMetrics(
    activeProject,
    filters.fy,
    filters.period,
    revenueRecords,
    rateCards,
    policy
  );

  const qMetrics = QUARTERS.map((q) => ({
    q,
    m: computeProjectMetrics(activeProject, filters.fy, q, revenueRecords, rateCards, policy),
  }));

  const projectActions = actions.filter((a) => a.projectId === activeProject.id);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
        <div>
          <div className="text-xs text-slate-500">Assigned Profit Centre Project</div>
          <div className="flex flex-wrap items-center gap-3 mt-1">
            <select
              value={activeProject.id}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="px-3 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            >
              {filteredProjects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.name}
                </option>
              ))}
            </select>
            <RagBadge status={m.ragStatus} score={m.healthScore} />
            {m.marginGateApplied && <StatusLabel status="Margin Gate Applied" tone="bad" />}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('staffing-plan', { projectId: activeProject.id })}
            className="px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white whitespace-nowrap"
          >
            Edit Staffing Grid
          </button>
          <button
            type="button"
            onClick={() => navigate('what-if', { projectId: activeProject.id })}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>What-If Simulation</span>
          </button>
        </div>
      </div>

      {/* 8 PM KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
        <KpiCard label="Project Revenue" value={formatCurrency(m.revenue)} subtext={filters.period} icon={DollarSign} />
        <KpiCard label="Direct Cost" value={formatCurrency(m.directCost)} subtext={`${m.totalFte.toFixed(1)} Total FTE`} icon={DollarSign} />
        <KpiCard label="Gross Margin" value={formatCurrency(m.grossMargin)} subtext={`SGM ${m.sgmPct.toFixed(1)}%`} icon={TrendingUp} />
        <KpiCard label="SGM %" value={`${m.sgmPct.toFixed(1)}%`} subtext={`Target ${activeProject.targetSgmPct}%`} icon={Percent} tone={m.sgmPct >= activeProject.targetSgmPct ? 'good' : 'bad'} />
        <KpiCard label="Revenue / FTE" value={formatCurrency(m.revenuePerFte)} subtext="Per total FTE" icon={Users} />
        <KpiCard label="GM / FTE" value={formatCurrency(m.gmPerFte)} subtext="Margin efficiency" icon={Users} />
        <KpiCard label="HC Utilization" value={`${m.hcUtilizationPct.toFixed(1)}%`} subtext={`Buffer ${m.bufferFte.toFixed(1)} FTE`} icon={CheckCircle2} />
        <KpiCard label="Cost Ceiling" value={formatCurrency(m.costCeiling)} subtext={m.directCost <= m.costCeiling ? 'Within Ceiling' : 'Over Ceiling'} icon={AlertTriangle} tone={m.directCost <= m.costCeiling ? 'good' : 'bad'} />
      </div>

      {/* Where This Project Stands + Revenue vs Cost Ceiling */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Where This Project Stands" subtitle="6-Lever Health Score decomposition & weakest lever owner">
          <div className="space-y-2.5">
            {m.levers.map((l) => (
              <div key={l.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">
                    {l.label} <span className="text-slate-400">({l.weight}%)</span>
                  </span>
                  <span className="font-mono tabular-nums">
                    {l.actualDisplay} <span className="text-slate-400">/ target {l.targetDisplay}</span>
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      l.score >= 80 ? 'bg-emerald-600' : l.score >= 65 ? 'bg-amber-500' : 'bg-rose-600'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(4, l.score))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs flex flex-wrap justify-between gap-2">
            <span>
              Weakest Lever: <strong>{m.weakestLever.label}</strong> ({m.weakestLever.actualDisplay})
            </span>
            <span>
              Owner: <strong>{m.weakestLever.responsibleOwner}</strong>
            </span>
          </div>
        </SectionCard>

        <SectionCard title="Quarterly Revenue vs Cost Ceiling" subtitle="Q1–Q4 financial comparison">
          <ChartCanvas
            type="bar"
            height={235}
            data={{
              labels: qMetrics.map((x) => x.q),
              datasets: [
                {
                  label: 'Approved Revenue ($)',
                  data: qMetrics.map((x) => Math.round(x.m.revenue)),
                  backgroundColor: '#1d4ed8',
                  borderRadius: 4,
                },
                {
                  label: 'Direct Cost ($)',
                  data: qMetrics.map((x) => Math.round(x.m.directCost)),
                  backgroundColor: '#dc2626',
                  borderRadius: 4,
                },
                {
                  label: 'Cost Ceiling ($)',
                  data: qMetrics.map((x) => Math.round(x.m.costCeiling)),
                  backgroundColor: '#16a34a',
                  borderRadius: 4,
                },
              ],
            }}
          />
        </SectionCard>
      </div>

      {/* Billed vs Buffer FTE & Cost Build-up Snapshot */}
      <SectionCard
        title="Cadre-wise Staffing & Cost Build-up Snapshot"
        subtitle="Inspect quarterly Billed vs Buffer/Investment FTE across profitability buckets"
        action={
          <div className="flex items-center gap-2">
            {QUARTERS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setSelectedQ(q)}
                className={`px-2.5 py-1 text-xs rounded-md font-medium ${
                  selectedQ === q
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {q}
              </button>
            ))}
          </div>
        }
      >
        {(() => {
          const qm = computeProjectMetrics(activeProject, filters.fy, selectedQ, revenueRecords, rateCards, policy);
          return (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                    <th className="py-2 pr-3 font-medium">Bucket</th>
                    <th className="py-2 px-3 font-medium text-right">Billed FTE</th>
                    <th className="py-2 px-3 font-medium text-right">Buffer/Inv FTE</th>
                    <th className="py-2 px-3 font-medium text-right">Total FTE</th>
                    <th className="py-2 px-3 font-medium text-right">Long-Tenure FTE</th>
                    <th className="py-2 pl-3 font-medium text-right">Bucket Direct Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {qm.bucketBreakdown.map((b) => (
                    <tr key={b.bucket}>
                      <td className="py-2 pr-3 font-medium font-mono">{b.bucket}</td>
                      <td className="py-2 px-3 text-right font-mono">{b.billedFte.toFixed(1)}</td>
                      <td className="py-2 px-3 text-right font-mono">{b.bufferFte.toFixed(1)}</td>
                      <td className="py-2 px-3 text-right font-mono font-semibold">{b.totalFte.toFixed(1)}</td>
                      <td className="py-2 px-3 text-right font-mono">{b.longTenureFte.toFixed(1)}</td>
                      <td className="py-2 pl-3 text-right font-mono">{formatCurrency(b.directCost)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })()}
      </SectionCard>

      <SectionCard title="Project Action Tracker" subtitle="Corrective actions assigned to this engagement">
        {projectActions.length === 0 ? (
          <p className="text-xs text-slate-500">No open corrective actions for {activeProject.code}.</p>
        ) : (
          <div className="space-y-2">
            {projectActions.map((a) => (
              <div key={a.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-medium">{a.title}</div>
                  <div className="text-[11px] text-slate-500">{a.lever} · Due {a.dueDate}</div>
                </div>
                <StatusLabel status={a.status} tone={a.status === 'Completed' ? 'good' : a.status === 'Overdue' ? 'bad' : 'warn'} />
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
};
