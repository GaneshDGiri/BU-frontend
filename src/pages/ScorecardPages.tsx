import React, { useMemo } from 'react';
import { useCockpit } from '../context/CockpitContext';
import { ROLE_METADATA } from '../sampleData/masterData';
import {
  aggregateProjectsMetrics,
  computeProjectMetrics,
  formatCurrency,
  QUARTERS,
} from '../utils/kpiEngine';
import {
  EmptyState,
  KpiCard,
  RagBadge,
  SampleDataNotice,
  SectionCard,
  StatusLabel,
} from '../components/ui';
import { ChartCanvas } from '../components/ChartCanvas';
import { Activity, Building2, DollarSign, Layers, Percent, TrendingUp, Users } from 'lucide-react';

export const AccountScorecardPage: React.FC = () => {
  const {
    activeRole,
    scopedAccounts,
    selectedAccountId,
    setSelectedAccountId,
    filteredProjects,
    filters,
    revenueRecords,
    rateCards,
    policy,
    navigate,
  } = useCockpit();

  const maskCurrency = ROLE_METADATA[activeRole].hideFinancialAmounts;
  const account = scopedAccounts.find((a) => a.id === selectedAccountId) ?? scopedAccounts[0];

  if (!account) {
    return <EmptyState title="No Accounts in Scope" description="Clear active filters to inspect account scorecards." />;
  }

  const accProjects = filteredProjects.filter((p) => p.accountId === account.id);
  const m = aggregateProjectsMetrics(accProjects, filters.fy, filters.period, revenueRecords, rateCards, policy);
  const qTrend = QUARTERS.map((q) => ({
    q,
    m: aggregateProjectsMetrics(accProjects, filters.fy, q, revenueRecords, rateCards, policy),
  }));

  return (
    <div className="space-y-5">
      <SampleDataNotice />

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={account.id}
            onChange={(e) => setSelectedAccountId(e.target.value)}
            className="px-3 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
          >
            {scopedAccounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.customerGroup})
              </option>
            ))}
          </select>
          <RagBadge status={m.ragStatus} score={m.healthScore} />
          <span className="text-xs text-slate-500">
            KAM: <strong>{account.kam}</strong> · Region: {account.region}
          </span>
        </div>
        <div className="text-xs text-slate-500">
          Target SGM: <strong className="font-mono">{account.targetSgmPct}%</strong>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KpiCard label="Account Revenue" value={formatCurrency(m.revenue, maskCurrency)} subtext={filters.period} icon={DollarSign} />
        <KpiCard label="Gross Margin" value={formatCurrency(m.grossMargin, maskCurrency)} subtext={`SGM ${m.sgmPct.toFixed(1)}%`} icon={TrendingUp} />
        <KpiCard label="Rate Realization" value={`${m.rateRealizationPct.toFixed(1)}%`} subtext={`Target ${policy.targetRateRealizationPct}%`} icon={Percent} />
        <KpiCard label="HC Utilization" value={`${m.hcUtilizationPct.toFixed(1)}%`} subtext={`${m.totalFte.toFixed(1)} Total FTE`} icon={Users} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Quarterly SGM % & Utilization Trend" subtitle={`${account.name} quarterly trajectory`}>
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
                  label: 'HC Utilization %',
                  data: qTrend.map((x) => Number(x.m.hcUtilizationPct.toFixed(1))),
                  borderColor: '#16a34a',
                  tension: 0.3,
                },
              ],
            }}
          />
        </SectionCard>

        <SectionCard title="6-Lever Health Score Breakdown" subtitle={`Weakest Lever: ${m.weakestLever.label} (${m.weakestLever.responsibleOwner})`}>
          <div className="space-y-2.5">
            {m.levers.map((l) => (
              <div key={l.key} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span>
                  {l.label} <span className="text-slate-400">({l.weight}%)</span>
                </span>
                <span className="font-mono">
                  {l.actualDisplay} <span className="text-slate-400">/ {l.targetDisplay}</span>
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Projects Under Account" subtitle="Click any project to drill down">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                <th className="py-2 pr-3 font-medium">Project</th>
                <th className="py-2 px-3 font-medium">PM</th>
                <th className="py-2 px-3 font-medium text-right">FTE</th>
                {!maskCurrency && <th className="py-2 px-3 font-medium text-right">Revenue</th>}
                {!maskCurrency && <th className="py-2 px-3 font-medium text-right">SGM %</th>}
                <th className="py-2 px-3 font-medium">Health</th>
                <th className="py-2 pl-3 font-medium">Weakest Lever</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {accProjects.map((p) => {
                const pm = computeProjectMetrics(p, filters.fy, filters.period, revenueRecords, rateCards, policy);
                return (
                  <tr
                    key={p.id}
                    onClick={() => navigate('project-details', { projectId: p.id })}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                  >
                    <td className="py-2.5 pr-3 font-medium">{p.code} · {p.name}</td>
                    <td className="py-2.5 px-3">{p.projectManager}</td>
                    <td className="py-2.5 px-3 text-right font-mono">{pm.totalFte.toFixed(1)}</td>
                    {!maskCurrency && <td className="py-2.5 px-3 text-right font-mono">{formatCurrency(pm.revenue)}</td>}
                    {!maskCurrency && <td className="py-2.5 px-3 text-right font-mono font-semibold">{pm.sgmPct.toFixed(1)}%</td>}
                    <td className="py-2.5 px-3"><RagBadge status={pm.ragStatus} score={pm.healthScore} /></td>
                    <td className="py-2.5 pl-3">{pm.weakestLever.label}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
};

export const SbuScorecardPage: React.FC = () => {
  const {
    activeRole,
    sbus,
    selectedSbuId,
    setSelectedSbuId,
    filteredProjects,
    filters,
    revenueRecords,
    rateCards,
    policy,
    navigate,
  } = useCockpit();

  const maskCurrency = ROLE_METADATA[activeRole].hideFinancialAmounts;
  const activeSbu = sbus.find((s) => s.id === selectedSbuId) ?? sbus[0];
  const sbuProjects = filteredProjects.filter((p) => p.sbuId === activeSbu?.id);
  const sbuMetrics = aggregateProjectsMetrics(sbuProjects, filters.fy, filters.period, revenueRecords, rateCards, policy);

  return (
    <div className="space-y-5">
      <SampleDataNotice />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {sbus.map((s) => {
          const prjs = filteredProjects.filter((p) => p.sbuId === s.id);
          const m = aggregateProjectsMetrics(prjs, filters.fy, filters.period, revenueRecords, rateCards, policy);
          const selected = s.id === activeSbu?.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedSbuId(s.id)}
              className={`text-left p-4 rounded-xl border transition-colors bg-white dark:bg-slate-900 ${
                selected ? 'border-blue-600 ring-1 ring-blue-600/30' : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">{s.name}</span>
                <RagBadge status={m.ragStatus} score={m.healthScore} />
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Lead: {s.head} · {prjs.length} Projects · {m.totalFte.toFixed(1)} FTE
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex justify-between text-xs font-mono">
                <span>{maskCurrency ? 'Utilization' : 'Revenue'}: {maskCurrency ? `${m.hcUtilizationPct.toFixed(1)}%` : formatCurrency(m.revenue)}</span>
                <span>SGM: {maskCurrency ? 'Masked' : `${m.sgmPct.toFixed(1)}%`}</span>
              </div>
            </button>
          );
        })}
      </div>

      {activeSbu && (
        <SectionCard
          title={`${activeSbu.name} — Detailed SBU Scorecard`}
          subtitle={`Target SGM ${activeSbu.targetSgmPct}% · Weakest Lever: ${sbuMetrics.weakestLever.label}`}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                  <th className="py-2 pr-3 font-medium">Project</th>
                  <th className="py-2 px-3 font-medium">Engagement</th>
                  <th className="py-2 px-3 font-medium text-right">FTE</th>
                  <th className="py-2 px-3 font-medium text-right">HC Util %</th>
                  {!maskCurrency && <th className="py-2 px-3 font-medium text-right">Revenue</th>}
                  {!maskCurrency && <th className="py-2 px-3 font-medium text-right">SGM %</th>}
                  <th className="py-2 pl-3 font-medium">Health</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sbuProjects.map((p) => {
                  const pm = computeProjectMetrics(p, filters.fy, filters.period, revenueRecords, rateCards, policy);
                  return (
                    <tr
                      key={p.id}
                      onClick={() => navigate('project-details', { projectId: p.id })}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                    >
                      <td className="py-2.5 pr-3 font-medium">{p.code} · {p.name}</td>
                      <td className="py-2.5 px-3">{p.engagementType}</td>
                      <td className="py-2.5 px-3 text-right font-mono">{pm.totalFte.toFixed(1)}</td>
                      <td className="py-2.5 px-3 text-right font-mono">{pm.hcUtilizationPct.toFixed(1)}%</td>
                      {!maskCurrency && <td className="py-2.5 px-3 text-right font-mono">{formatCurrency(pm.revenue)}</td>}
                      {!maskCurrency && <td className="py-2.5 px-3 text-right font-mono font-semibold">{pm.sgmPct.toFixed(1)}%</td>}
                      <td className="py-2.5 pl-3"><RagBadge status={pm.ragStatus} score={pm.healthScore} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}
    </div>
  );
};

export const ExecutiveSummaryPage: React.FC = () => {
  const { filteredProjects, sbus, accounts, filters, revenueRecords, rateCards, policy, navigate } = useCockpit();
  const bu = useMemo(
    () => aggregateProjectsMetrics(filteredProjects, filters.fy, filters.period, revenueRecords, rateCards, policy),
    [filteredProjects, filters.fy, filters.period, revenueRecords, rateCards, policy]
  );

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote="Monthly Business Review (MBR) Executive Summary · Profit Centre Scope V1" />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KpiCard label="BU Approved Revenue" value={formatCurrency(bu.revenue)} subtext={`${filters.period} ${filters.fy}`} icon={DollarSign} />
        <KpiCard label="BU Gross Margin" value={formatCurrency(bu.grossMargin)} subtext={`SGM ${bu.sgmPct.toFixed(1)}%`} icon={TrendingUp} tone={bu.sgmPct >= policy.targetSgmPct ? 'good' : 'warn'} />
        <KpiCard label="BU Health Score" value={`${Math.round(bu.healthScore)}/100`} subtext={bu.ragStatus} icon={Activity} />
        <KpiCard label="Total Headcount" value={`${bu.totalFte.toFixed(1)} FTE`} subtext={`Util ${bu.hcUtilizationPct.toFixed(1)}% · BMI ${bu.bmi.toFixed(2)}`} icon={Users} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="SBU Executive Rollup" subtitle="Revenue, Cost, Margin and Health by SBU">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                  <th className="py-2 pr-2 font-medium">SBU</th>
                  <th className="py-2 px-2 font-medium text-right">Revenue</th>
                  <th className="py-2 px-2 font-medium text-right">Direct Cost</th>
                  <th className="py-2 px-2 font-medium text-right">SGM %</th>
                  <th className="py-2 pl-2 font-medium">Health</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sbus.map((s) => {
                  const m = aggregateProjectsMetrics(filteredProjects.filter((p) => p.sbuId === s.id), filters.fy, filters.period, revenueRecords, rateCards, policy);
                  return (
                    <tr key={s.id} onClick={() => navigate('sbu-scorecards', { sbuId: s.id })} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer">
                      <td className="py-2.5 pr-2 font-medium">{s.name}</td>
                      <td className="py-2.5 px-2 text-right font-mono">{formatCurrency(m.revenue)}</td>
                      <td className="py-2.5 px-2 text-right font-mono">{formatCurrency(m.directCost)}</td>
                      <td className="py-2.5 px-2 text-right font-mono font-semibold">{m.sgmPct.toFixed(1)}%</td>
                      <td className="py-2.5 pl-2"><RagBadge status={m.ragStatus} score={m.healthScore} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard title="Margin Gate & Risk Watchlist" subtitle={`Projects below ${policy.marginGateFloorPct}% SGM floor or missing Q4 revenue`}>
          <div className="space-y-2.5">
            {filteredProjects.map((p) => {
              const pm = computeProjectMetrics(p, filters.fy, filters.period, revenueRecords, rateCards, policy);
              if (!pm.marginGateApplied && pm.ragStatus === 'On Track') return null;
              const acc = accounts.find((a) => a.id === p.accountId);
              return (
                <div key={p.id} onClick={() => navigate('project-details', { projectId: p.id })} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold">{p.code} · {p.name}</div>
                    <div className="text-[11px] text-slate-500">{acc?.name} · SGM {pm.sgmPct.toFixed(1)}% · Weakest: {pm.weakestLever.label}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {pm.marginGateApplied && <StatusLabel status="Margin Gate" tone="bad" />}
                    <RagBadge status={pm.ragStatus} score={pm.healthScore} />
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>
    </div>
  );
};

export const QuarterlyTrendPage: React.FC = () => {
  const { activeRole, filteredProjects, filters, revenueRecords, rateCards, policy } = useCockpit();
  const maskCurrency = ROLE_METADATA[activeRole].hideFinancialAmounts;

  const rows = [...QUARTERS, 'YTD' as const].map((period) => ({
    period,
    m: aggregateProjectsMetrics(filteredProjects, filters.fy, period, revenueRecords, rateCards, policy),
  }));

  return (
    <div className="space-y-5">
      <SampleDataNotice />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Quarterly SGM % & HC Utilization" subtitle="Q1 through Q4 operational & margin progression">
          <ChartCanvas
            type="line"
            height={240}
            data={{
              labels: QUARTERS,
              datasets: [
                {
                  label: 'SGM %',
                  data: rows.slice(0, 4).map((r) => Number(r.m.sgmPct.toFixed(1))),
                  borderColor: '#1d4ed8',
                  tension: 0.3,
                },
                {
                  label: 'HC Utilization %',
                  data: rows.slice(0, 4).map((r) => Number(r.m.hcUtilizationPct.toFixed(1))),
                  borderColor: '#16a34a',
                  tension: 0.3,
                },
                {
                  label: 'Rate Realization %',
                  data: rows.slice(0, 4).map((r) => Number(r.m.rateRealizationPct.toFixed(1))),
                  borderColor: '#d97706',
                  tension: 0.3,
                },
              ],
            }}
          />
        </SectionCard>

        <SectionCard title="Quarterly Health Score & BMI" subtitle="Composite 6-lever score trajectory">
          <ChartCanvas
            type="bar"
            height={240}
            data={{
              labels: QUARTERS,
              datasets: [
                {
                  label: 'Health Score (0–100)',
                  data: rows.slice(0, 4).map((r) => Math.round(r.m.healthScore)),
                  backgroundColor: '#1d4ed8',
                  borderRadius: 6,
                },
              ],
            }}
          />
        </SectionCard>
      </div>

      <SectionCard title={`Quarter-by-Quarter & YTD Comparison (${filters.fy})`} subtitle="All metrics computed live from BRD formulas">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                <th className="py-2 pr-3 font-medium">Period</th>
                {!maskCurrency && <th className="py-2 px-3 font-medium text-right">Revenue</th>}
                {!maskCurrency && <th className="py-2 px-3 font-medium text-right">Direct Cost</th>}
                {!maskCurrency && <th className="py-2 px-3 font-medium text-right">Gross Margin</th>}
                {!maskCurrency && <th className="py-2 px-3 font-medium text-right">SGM %</th>}
                <th className="py-2 px-3 font-medium text-right">Avg FTE</th>
                <th className="py-2 px-3 font-medium text-right">HC Util %</th>
                <th className="py-2 px-3 font-medium text-right">BMI</th>
                <th className="py-2 px-3 font-medium text-right">Pyramid</th>
                <th className="py-2 pl-3 font-medium">Health & RAG</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map(({ period, m }) => (
                <tr key={period} className={period === 'YTD' ? 'bg-slate-50 dark:bg-slate-800/50 font-semibold' : ''}>
                  <td className="py-2.5 pr-3 font-mono">{period}</td>
                  {!maskCurrency && <td className="py-2.5 px-3 text-right font-mono">{formatCurrency(m.revenue)}</td>}
                  {!maskCurrency && <td className="py-2.5 px-3 text-right font-mono">{formatCurrency(m.directCost)}</td>}
                  {!maskCurrency && <td className="py-2.5 px-3 text-right font-mono">{formatCurrency(m.grossMargin)}</td>}
                  {!maskCurrency && <td className="py-2.5 px-3 text-right font-mono">{m.sgmPct.toFixed(1)}%</td>}
                  <td className="py-2.5 px-3 text-right font-mono">{m.totalFte.toFixed(1)}</td>
                  <td className="py-2.5 px-3 text-right font-mono">{m.hcUtilizationPct.toFixed(1)}%</td>
                  <td className="py-2.5 px-3 text-right font-mono">{m.bmi.toFixed(2)}</td>
                  <td className="py-2.5 px-3 text-right font-mono">{m.pyramidRatio.toFixed(2)}x</td>
                  <td className="py-2.5 pl-3"><RagBadge status={m.ragStatus} score={m.healthScore} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
};
