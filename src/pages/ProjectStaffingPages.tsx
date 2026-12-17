import React, { useMemo, useState } from 'react';
import { useCockpit } from '../context/CockpitContext';
import { BUCKET_DESCRIPTIONS, PROFITABILITY_BUCKETS } from '../sampleData/cadreRates';
import { ENGAGEMENT_TYPES, ROLE_METADATA } from '../sampleData/masterData';
import {
  computeMetricsFromInputs,
  computeProjectMetrics,
  formatCurrency,
  getApprovedRevenueForProjectPeriod,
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
import { ProfitabilityBucket, ProjectRecord, QuarterId, StaffingByBucket } from '../types';
import { Plus, RotateCcw, Save, Search, Sliders, X } from 'lucide-react';

export const ProjectsRegistryPage: React.FC = () => {
  const {
    activeRole,
    filteredProjects,
    accounts,
    programs,
    sbus,
    filters,
    revenueRecords,
    rateCards,
    policy,
    addProject,
    navigate,
  } = useCockpit();

  const maskCurrency = ROLE_METADATA[activeRole].hideFinancialAmounts;
  const canCreate = ['DELIVERY_HEAD', 'ADMIN'].includes(activeRole);

  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'code' | 'health' | 'sgm'>('code');
  const [page, setPage] = useState(1);
  const pageSize = 6;
  const [showRegisterModal, setShowRegisterModal] = useState(false);

  // Registration form state
  const [newCode, setNewCode] = useState('VCK-NEW-09');
  const [newName, setNewName] = useState('');
  const [newAccId, setNewAccId] = useState(accounts[0]?.id ?? 'ACC-NEX');
  const [newPrgId, setNewPrgId] = useState(programs[0]?.id ?? 'PRG-NEX-CORE');
  const [newEngType, setNewEngType] = useState<'T&M' | 'Fixed Price' | 'Managed Capacity'>('T&M');
  const [newPm, setNewPm] = useState('Sneha Kulkarni');
  const [newSowId, setNewSowId] = useState('SOW-2026-NEW');
  const [newSowStart, setNewSowStart] = useState('2026-04-01');
  const [newSowExpiry, setNewSowExpiry] = useState('2027-03-31');
  const [newTargetSgm, setNewTargetSgm] = useState(42);
  const [formErr, setFormErr] = useState('');

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = filteredProjects
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.projectManager.toLowerCase().includes(q) ||
          p.sowId.toLowerCase().includes(q)
      )
      .map((p) => ({
        project: p,
        m: computeProjectMetrics(p, filters.fy, filters.period, revenueRecords, rateCards, policy),
      }));

    list.sort((a, b) => {
      if (sortBy === 'health') return a.m.healthScore - b.m.healthScore;
      if (sortBy === 'sgm') return a.m.sgmPct - b.m.sgmPct;
      return a.project.code.localeCompare(b.project.code);
    });
    return list;
  }, [filteredProjects, search, sortBy, filters.fy, filters.period, revenueRecords, rateCards, policy]);

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const pagedRows = rows.slice((page - 1) * pageSize, page * pageSize);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newCode.trim() || !newSowId.trim()) {
      setFormErr('Project code, name, and SOW ID are required.');
      return;
    }
    const acc = accounts.find((a) => a.id === newAccId) ?? accounts[0];
    const prg = programs.find((p) => p.id === newPrgId) ?? programs[0];
    const emptyBuckets = {} as StaffingByBucket;
    PROFITABILITY_BUCKETS.forEach((b) => {
      emptyBuckets[b] = { billed: b === 'A2' ? 2 : b === 'A1' ? 2 : 0, buffer: 0, longTenure: 0 };
    });
    const newProject: ProjectRecord = {
      id: `PRJ-${Math.floor(200 + Math.random() * 700)}`,
      code: newCode.trim(),
      name: newName.trim(),
      accountId: acc.id,
      programId: prg.id,
      sbuId: acc.sbuId,
      customerGroup: acc.customerGroup,
      region: acc.region,
      kam: acc.kam,
      programManager: prg.programManager,
      projectManager: newPm,
      engagementType: newEngType,
      scopeType: 'Profit Centre',
      sowId: newSowId.trim(),
      sowStartDate: newSowStart,
      sowExpiryDate: newSowExpiry,
      targetSgmPct: newTargetSgm,
      currency: 'USD',
      fxRate: 1.0,
      staffing: {
        Q1: { quarter: 'Q1', fy: filters.fy, buckets: structuredClone(emptyBuckets), lastUpdated: '2026-12-15', updatedBy: newPm, isSavedPlan: true },
        Q2: { quarter: 'Q2', fy: filters.fy, buckets: structuredClone(emptyBuckets), lastUpdated: '2026-12-15', updatedBy: newPm, isSavedPlan: true },
        Q3: { quarter: 'Q3', fy: filters.fy, buckets: structuredClone(emptyBuckets), lastUpdated: '2026-12-15', updatedBy: newPm, isSavedPlan: true },
        Q4: { quarter: 'Q4', fy: filters.fy, buckets: structuredClone(emptyBuckets), lastUpdated: '2026-12-15', updatedBy: newPm, isSavedPlan: true },
      },
    };
    addProject(newProject);
    setShowRegisterModal(false);
    setNewName('');
    setFormErr('');
  };

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote="V1 Scope: Profit Centre Projects Only (Cost Centres & Horizontals deferred to V2)" />

      <SectionCard
        title="Projects & SOW Registry"
        subtitle="Search, sort, and drill into project profitability, staffing, or SOW governance"
        action={
          canCreate ? (
            <button
              type="button"
              onClick={() => setShowRegisterModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register Project & SOW</span>
            </button>
          ) : undefined
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search code, name, PM, SOW..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              <option value="code">Project Code</option>
              <option value="health">Health Score (Lowest First)</option>
              {!maskCurrency && <option value="sgm">SGM % (Lowest First)</option>}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                <th className="py-2 pr-3 font-medium">Project</th>
                <th className="py-2 px-3 font-medium">SBU / Account</th>
                <th className="py-2 px-3 font-medium">SOW & Expiry</th>
                <th className="py-2 px-3 font-medium text-right">FTE</th>
                <th className="py-2 px-3 font-medium text-right">HC Util %</th>
                {!maskCurrency && <th className="py-2 px-3 font-medium text-right">Revenue</th>}
                {!maskCurrency && <th className="py-2 px-3 font-medium text-right">SGM %</th>}
                <th className="py-2 px-3 font-medium">Health</th>
                <th className="py-2 pl-3 font-medium text-right">Drill-Down</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {pagedRows.map(({ project, m }) => {
                const acc = accounts.find((a) => a.id === project.accountId);
                const sbu = sbus.find((s) => s.id === project.sbuId);
                return (
                  <tr key={project.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="py-2.5 pr-3">
                      <div className="font-semibold">{project.code} · {project.name}</div>
                      <div className="text-[11px] text-slate-500">PM: {project.projectManager} · {project.engagementType}</div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div>{acc?.name}</div>
                      <div className="text-[11px] text-slate-500">{sbu?.name}</div>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px]">
                      <div>{project.sowId}</div>
                      <div className="text-slate-500">Exp {project.sowExpiryDate}</div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">{m.totalFte.toFixed(1)}</td>
                    <td className="py-2.5 px-3 text-right font-mono">{m.hcUtilizationPct.toFixed(1)}%</td>
                    {!maskCurrency && <td className="py-2.5 px-3 text-right font-mono">{formatCurrency(m.revenue)}</td>}
                    {!maskCurrency && <td className="py-2.5 px-3 text-right font-mono font-semibold">{m.sgmPct.toFixed(1)}%</td>}
                    <td className="py-2.5 px-3"><RagBadge status={m.ragStatus} score={m.healthScore} /></td>
                    <td className="py-2.5 pl-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => navigate('project-details', { projectId: project.id })}
                        className="text-blue-700 dark:text-blue-400 font-medium hover:underline"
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
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing {pagedRows.length} of {rows.length} Profit Centre projects
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-40"
            >
              Previous
            </button>
            <span className="font-mono">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </SectionCard>

      {/* Project & SOW Registration Modal */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">Register Profit Centre Project & SOW</h3>
              <button type="button" onClick={() => setShowRegisterModal(false)}>
                <X className="w-4 h-4 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleRegister} className="space-y-3 text-xs">
              {formErr && (
                <div className="p-2.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200">{formErr}</div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Project Code</label>
                  <input value={newCode} onChange={(e) => setNewCode(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                </div>
                <div>
                  <label className="block font-medium mb-1">SOW ID</label>
                  <input value={newSowId} onChange={(e) => setNewSowId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Project Name</label>
                <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Digital Core Telemetry Phase 2" className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Account</label>
                  <select value={newAccId} onChange={(e) => setNewAccId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                    {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Program</label>
                  <select value={newPrgId} onChange={(e) => setNewPrgId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                    {programs.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-medium mb-1">Engagement</label>
                  <select value={newEngType} onChange={(e) => setNewEngType(e.target.value as typeof newEngType)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                    {ENGAGEMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Project Manager</label>
                  <input value={newPm} onChange={(e) => setNewPm(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                </div>
                <div>
                  <label className="block font-medium mb-1">Target SGM %</label>
                  <input type="number" value={newTargetSgm} onChange={(e) => setNewTargetSgm(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">SOW Start</label>
                  <input type="date" value={newSowStart} onChange={(e) => setNewSowStart(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                </div>
                <div>
                  <label className="block font-medium mb-1">SOW Expiry</label>
                  <input type="date" value={newSowExpiry} onChange={(e) => setNewSowExpiry(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                </div>
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <button type="button" onClick={() => setShowRegisterModal(false)} className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-medium">
                  Save Project & SOW
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const ProjectDetailsPage: React.FC = () => {
  const {
    activeRole,
    filteredProjects,
    selectedProjectId,
    setSelectedProjectId,
    accounts,
    sbus,
    filters,
    revenueRecords,
    rateCards,
    policy,
    actions,
    navigate,
  } = useCockpit();

  const maskCurrency = ROLE_METADATA[activeRole].hideFinancialAmounts;
  const project = filteredProjects.find((p) => p.id === selectedProjectId) ?? filteredProjects[0];

  if (!project) {
    return <EmptyState title="No Project Available" description="Adjust filters to inspect project details." />;
  }

  const m = computeProjectMetrics(project, filters.fy, filters.period, revenueRecords, rateCards, policy);
  const acc = accounts.find((a) => a.id === project.accountId);
  const sbu = sbus.find((s) => s.id === project.sbuId);
  const qRows = QUARTERS.map((q) => ({
    q,
    m: computeProjectMetrics(project, filters.fy, q, revenueRecords, rateCards, policy),
  }));

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <select
            value={project.id}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="px-3 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
          >
            {filteredProjects.map((p) => (
              <option key={p.id} value={p.id}>{p.code} — {p.name}</option>
            ))}
          </select>
          <div className="text-xs text-slate-500 mt-1.5">
            {acc?.name} · {sbu?.name} · SOW {project.sowId} (Exp {project.sowExpiryDate}) · PM: {project.projectManager}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <RagBadge status={m.ragStatus} score={m.healthScore} />
          <button
            type="button"
            onClick={() => navigate('staffing-plan', { projectId: project.id })}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Staffing Plan
          </button>
          {!maskCurrency && (
            <button
              type="button"
              onClick={() => navigate('cost-buildup', { projectId: project.id })}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Cost Build-up
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KpiCard label="Revenue" value={formatCurrency(m.revenue, maskCurrency)} subtext={filters.period} />
        <KpiCard label="Direct Cost" value={formatCurrency(m.directCost, maskCurrency)} subtext={maskCurrency ? 'Restricted' : `Ceiling ${formatCurrency(m.costCeiling)}`} />
        <KpiCard label="SGM %" value={maskCurrency ? 'Masked' : `${m.sgmPct.toFixed(1)}%`} subtext={`Target ${project.targetSgmPct}%`} />
        <KpiCard label="HC Utilization" value={`${m.hcUtilizationPct.toFixed(1)}%`} subtext={`${m.billedFte.toFixed(1)} billed / ${m.totalFte.toFixed(1)} total`} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="6-Lever Health Score Decomposition" subtitle={`Weakest Lever: ${m.weakestLever.label} · Owner: ${m.weakestLever.responsibleOwner}`}>
          <div className="space-y-2.5 text-xs">
            {m.levers.map((l) => (
              <div key={l.key} className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span>{l.label} ({l.weight}%)</span>
                <span className="font-mono">{l.actualDisplay} / {l.targetDisplay}</span>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Quarterly Progression" subtitle="Q1–Q4 metrics">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                  <th className="py-2 pr-2 font-medium">Qtr</th>
                  {!maskCurrency && <th className="py-2 px-2 font-medium text-right">Revenue</th>}
                  {!maskCurrency && <th className="py-2 px-2 font-medium text-right">SGM %</th>}
                  <th className="py-2 px-2 font-medium text-right">FTE</th>
                  <th className="py-2 px-2 font-medium text-right">Util %</th>
                  <th className="py-2 pl-2 font-medium">Health</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {qRows.map((r) => (
                  <tr key={r.q}>
                    <td className="py-2 pr-2 font-mono">{r.q}</td>
                    {!maskCurrency && <td className="py-2 px-2 text-right font-mono">{formatCurrency(r.m.revenue)}</td>}
                    {!maskCurrency && <td className="py-2 px-2 text-right font-mono">{r.m.sgmPct.toFixed(1)}%</td>}
                    <td className="py-2 px-2 text-right font-mono">{r.m.totalFte.toFixed(1)}</td>
                    <td className="py-2 px-2 text-right font-mono">{r.m.hcUtilizationPct.toFixed(1)}%</td>
                    <td className="py-2 pl-2"><RagBadge status={r.m.ragStatus} score={r.m.healthScore} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Open Action Items" subtitle="Corrective actions linked to this project">
        <div className="space-y-2 text-xs">
          {actions.filter((a) => a.projectId === project.id).map((a) => (
            <div key={a.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex justify-between">
              <span>{a.title} ({a.lever})</span>
              <StatusLabel status={a.status} tone={a.status === 'Completed' ? 'good' : 'warn'} />
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
};

export const StaffingPlanPage: React.FC = () => {
  const {
    activeRole,
    filteredProjects,
    selectedProjectId,
    setSelectedProjectId,
    filters,
    revenueRecords,
    rateCards,
    policy,
    updateProjectStaffing,
  } = useCockpit();

  const maskCurrency = ROLE_METADATA[activeRole].hideFinancialAmounts;
  const canEdit = ['PROJECT_MANAGER', 'DELIVERY_HEAD'].includes(activeRole);
  const project = filteredProjects.find((p) => p.id === selectedProjectId) ?? filteredProjects[0];

  const [quarter, setQuarter] = useState<QuarterId>('Q4');
  const [draft, setDraft] = useState<StaffingByBucket | null>(null);

  if (!project) {
    return <EmptyState title="No Project Selected" description="Clear filters to access staffing plans." />;
  }

  const savedBuckets = project.staffing[quarter].buckets;
  const activeBuckets = draft ?? savedBuckets;

  const approvedRev = getApprovedRevenueForProjectPeriod(project.id, filters.fy, quarter, revenueRecords);
  const savedMetrics = computeMetricsFromInputs({
    revenue: approvedRev,
    targetSgmPct: project.targetSgmPct,
    quarterCount: 1,
    staffingList: [savedBuckets],
    rateCards,
    policy,
  });
  const draftMetrics = computeMetricsFromInputs({
    revenue: approvedRev,
    targetSgmPct: project.targetSgmPct,
    quarterCount: 1,
    staffingList: [activeBuckets],
    rateCards,
    policy,
  });

  const handleCellChange = (bucket: ProfitabilityBucket, field: 'billed' | 'buffer' | 'longTenure', val: number) => {
    const base = structuredClone(activeBuckets);
    base[bucket][field] = Math.max(0, Number.isNaN(val) ? 0 : val);
    setDraft(base);
  };

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote={canEdit ? 'Editable Quarterly Staffing Grid (C–X Billed vs Buffer FTE)' : 'View-Only Staffing Grid for Current Role'} />

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={project.id}
            onChange={(e) => {
              setSelectedProjectId(e.target.value);
              setDraft(null);
            }}
            className="px-3 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
          >
            {filteredProjects.map((p) => (
              <option key={p.id} value={p.id}>{p.code} — {p.name}</option>
            ))}
          </select>

          <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            {QUARTERS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => {
                  setQuarter(q);
                  setDraft(null);
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md ${
                  quarter === q ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-sm' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {canEdit && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!draft}
              onClick={() => setDraft(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Revert</span>
            </button>
            <button
              type="button"
              disabled={!draft}
              onClick={() => {
                if (draft) {
                  updateProjectStaffing(project.id, quarter, draft);
                  setDraft(null);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-40"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Staffing Plan</span>
            </button>
          </div>
        )}
      </div>

      {/* Live Baseline vs Draft Impact */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KpiCard label="Total FTE (Draft)" value={draftMetrics.totalFte.toFixed(1)} subtext={`Baseline: ${savedMetrics.totalFte.toFixed(1)} FTE`} />
        <KpiCard label="HC Utilization" value={`${draftMetrics.hcUtilizationPct.toFixed(1)}%`} subtext={`Baseline: ${savedMetrics.hcUtilizationPct.toFixed(1)}%`} />
        <KpiCard label={maskCurrency ? 'BMI Index' : 'Simulated SGM %'} value={maskCurrency ? draftMetrics.bmi.toFixed(2) : `${draftMetrics.sgmPct.toFixed(1)}%`} subtext={maskCurrency ? `Baseline: ${savedMetrics.bmi.toFixed(2)}` : `Baseline: ${savedMetrics.sgmPct.toFixed(1)}%`} />
        <KpiCard label="Health Score" value={`${Math.round(draftMetrics.healthScore)}/100`} subtext={`${draftMetrics.ragStatus} (Baseline ${Math.round(savedMetrics.healthScore)})`} />
      </div>

      <SectionCard
        title={`${project.code} · ${quarter} ${filters.fy} Staffing Grid by Profitability Bucket`}
        subtitle={`Last saved ${project.staffing[quarter].lastUpdated} by ${project.staffing[quarter].updatedBy} · ${policy.hoursPerFteQuarter} hrs/FTE`}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                <th className="py-2 pr-3 font-medium">Bucket</th>
                <th className="py-2 px-3 font-medium">Role / Band Description</th>
                <th className="py-2 px-3 font-medium text-right">Billed FTE</th>
                <th className="py-2 px-3 font-medium text-right">Buffer / Investment FTE</th>
                <th className="py-2 px-3 font-medium text-right">Total FTE</th>
                <th className="py-2 px-3 font-medium text-right">Long-Tenure FTE</th>
                {!maskCurrency && <th className="py-2 pl-3 font-medium text-right">Quarterly Cost</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {PROFITABILITY_BUCKETS.map((b) => {
                const row = activeBuckets[b];
                const total = row.billed + row.buffer;
                const cost = draftMetrics.bucketBreakdown.find((x) => x.bucket === b)?.directCost ?? 0;
                return (
                  <tr key={b}>
                    <td className="py-2 pr-3 font-mono font-semibold">{b}</td>
                    <td className="py-2 px-3 text-slate-600 dark:text-slate-300">{BUCKET_DESCRIPTIONS[b]}</td>
                    <td className="py-2 px-3 text-right">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        disabled={!canEdit}
                        value={row.billed}
                        onChange={(e) => handleCellChange(b, 'billed', parseFloat(e.target.value))}
                        className="w-20 px-2 py-1 text-right font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 disabled:bg-slate-100 dark:disabled:bg-slate-800"
                      />
                    </td>
                    <td className="py-2 px-3 text-right">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        disabled={!canEdit}
                        value={row.buffer}
                        onChange={(e) => handleCellChange(b, 'buffer', parseFloat(e.target.value))}
                        className="w-20 px-2 py-1 text-right font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 disabled:bg-slate-100 dark:disabled:bg-slate-800"
                      />
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-semibold">{total.toFixed(1)}</td>
                    <td className="py-2 px-3 text-right">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        disabled={!canEdit}
                        value={row.longTenure}
                        onChange={(e) => handleCellChange(b, 'longTenure', parseFloat(e.target.value))}
                        className="w-20 px-2 py-1 text-right font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 disabled:bg-slate-100 dark:disabled:bg-slate-800"
                      />
                    </td>
                    {!maskCurrency && (
                      <td className="py-2 pl-3 text-right font-mono">{formatCurrency(cost)}</td>
                    )}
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

export const CostBuildupPage: React.FC = () => {
  const {
    activeRole,
    filteredProjects,
    selectedProjectId,
    setSelectedProjectId,
    filters,
    revenueRecords,
    rateCards,
    policy,
  } = useCockpit();

  if (ROLE_METADATA[activeRole].hideFinancialAmounts) {
    return (
      <EmptyState
        title="Financial Cost Build-up Restricted for PMO"
        description="Per BRD governance rules, PMO cannot access currency cost build-ups or direct cost tables."
      />
    );
  }

  const project = filteredProjects.find((p) => p.id === selectedProjectId) ?? filteredProjects[0];
  if (!project) return <EmptyState title="No Project Selected" description="Adjust filters to view cost build-up." />;

  const m = computeProjectMetrics(project, filters.fy, filters.period, revenueRecords, rateCards, policy);

  return (
    <div className="space-y-5">
      <SampleDataNotice />
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <select
          value={project.id}
          onChange={(e) => setSelectedProjectId(e.target.value)}
          className="px-3 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
        >
          {filteredProjects.map((p) => (
            <option key={p.id} value={p.id}>{p.code} — {p.name}</option>
          ))}
        </select>
        <div className="text-xs font-mono">
          Direct Cost: <strong>{formatCurrency(m.directCost)}</strong> · Cost Ceiling: <strong>{formatCurrency(m.costCeiling)}</strong>
        </div>
      </div>

      <SectionCard title="Cadre-wise Cost Build-up by Profitability Bucket" subtitle={`${filters.period} ${filters.fy} · ${policy.hoursPerFteQuarter} hrs/FTE/quarter`}>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                <th className="py-2 pr-3 font-medium">Bucket</th>
                <th className="py-2 px-3 font-medium">Description</th>
                <th className="py-2 px-3 font-medium text-right">Billed FTE</th>
                <th className="py-2 px-3 font-medium text-right">Buffer FTE</th>
                <th className="py-2 px-3 font-medium text-right">Cost / Hr</th>
                <th className="py-2 px-3 font-medium text-right">Direct Cost</th>
                <th className="py-2 pl-3 font-medium text-right">% of Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {m.bucketBreakdown.map((b) => (
                <tr key={b.bucket}>
                  <td className="py-2.5 pr-3 font-mono font-semibold">{b.bucket}</td>
                  <td className="py-2.5 px-3">{BUCKET_DESCRIPTIONS[b.bucket]}</td>
                  <td className="py-2.5 px-3 text-right font-mono">{b.billedFte.toFixed(1)}</td>
                  <td className="py-2.5 px-3 text-right font-mono">{b.bufferFte.toFixed(1)}</td>
                  <td className="py-2.5 px-3 text-right font-mono">${b.hourlyCost.toFixed(2)}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-semibold">{formatCurrency(b.directCost)}</td>
                  <td className="py-2.5 pl-3 text-right font-mono">
                    {m.directCost > 0 ? ((b.directCost / m.directCost) * 100).toFixed(1) : '0.0'}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
};

export const WhatIfSimulationPage: React.FC = () => {
  const {
    activeRole,
    filteredProjects,
    selectedProjectId,
    setSelectedProjectId,
    filters,
    revenueRecords,
    rateCards,
    policy,
    updateProjectStaffing,
  } = useCockpit();

  const isKam = activeRole === 'KAM';
  const canSaveBaseline = ['PROJECT_MANAGER', 'DELIVERY_HEAD'].includes(activeRole);
  const project = filteredProjects.find((p) => p.id === selectedProjectId) ?? filteredProjects[0];

  const [quarter, setQuarter] = useState<QuarterId>('Q4');
  const [proposedBuckets, setProposedBuckets] = useState<StaffingByBucket | null>(null);
  const [rateUpliftPct, setRateUpliftPct] = useState(0);

  if (!project) {
    return <EmptyState title="No Project Selected" description="Adjust filters to simulate staffing scenarios." />;
  }

  const currentBuckets = project.staffing[quarter].buckets;
  const activeProposed = proposedBuckets ?? currentBuckets;
  const baseRevenue = getApprovedRevenueForProjectPeriod(project.id, filters.fy, quarter, revenueRecords);
  const simulatedRevenue = baseRevenue * (1 + rateUpliftPct / 100);

  const baseline = computeMetricsFromInputs({
    revenue: baseRevenue,
    targetSgmPct: project.targetSgmPct,
    quarterCount: 1,
    staffingList: [currentBuckets],
    rateCards,
    policy,
  });

  const proposed = computeMetricsFromInputs({
    revenue: simulatedRevenue,
    targetSgmPct: project.targetSgmPct,
    quarterCount: 1,
    staffingList: [activeProposed],
    rateCards,
    policy,
  });

  const updateBucket = (b: ProfitabilityBucket, field: 'billed' | 'buffer', val: number) => {
    const next = structuredClone(activeProposed);
    next[b][field] = Math.max(0, Number.isNaN(val) ? 0 : val);
    setProposedBuckets(next);
  };

  const applyN1Preset = () => {
    const next = structuredClone(currentBuckets);
    if (next.X.billed >= 1) {
      next.X.billed -= 1;
      next.A2.billed += 1;
    } else if (next.M.billed >= 1) {
      next.M.billed -= 0.5;
      next.A1.billed += 0.5;
    }
    if (next.A2.buffer >= 0.5) next.A2.buffer -= 0.5;
    setProposedBuckets(next);
  };

  const compareRows = [
    { label: 'Revenue', base: formatCurrency(baseline.revenue), prop: formatCurrency(proposed.revenue), delta: `${proposed.revenue - baseline.revenue >= 0 ? '+' : ''}${formatCurrency(proposed.revenue - baseline.revenue)}` },
    { label: 'Direct Cost', base: formatCurrency(baseline.directCost), prop: formatCurrency(proposed.directCost), delta: `${proposed.directCost - baseline.directCost >= 0 ? '+' : ''}${formatCurrency(proposed.directCost - baseline.directCost)}` },
    { label: 'Gross Margin', base: formatCurrency(baseline.grossMargin), prop: formatCurrency(proposed.grossMargin), delta: `${proposed.grossMargin - baseline.grossMargin >= 0 ? '+' : ''}${formatCurrency(proposed.grossMargin - baseline.grossMargin)}` },
    { label: 'SGM %', base: `${baseline.sgmPct.toFixed(1)}%`, prop: `${proposed.sgmPct.toFixed(1)}%`, delta: `${proposed.sgmPct - baseline.sgmPct >= 0 ? '+' : ''}${(proposed.sgmPct - baseline.sgmPct).toFixed(1)}%` },
    { label: 'BMI', base: baseline.bmi.toFixed(2), prop: proposed.bmi.toFixed(2), delta: `${(proposed.bmi - baseline.bmi).toFixed(2)}` },
    { label: 'Pyramid Ratio', base: `${baseline.pyramidRatio.toFixed(2)}x`, prop: `${proposed.pyramidRatio.toFixed(2)}x`, delta: `${(proposed.pyramidRatio - baseline.pyramidRatio).toFixed(2)}x` },
    { label: 'HC Utilization', base: `${baseline.hcUtilizationPct.toFixed(1)}%`, prop: `${proposed.hcUtilizationPct.toFixed(1)}%`, delta: `${(proposed.hcUtilizationPct - baseline.hcUtilizationPct).toFixed(1)}%` },
    { label: 'Health Score', base: `${Math.round(baseline.healthScore)} (${baseline.ragStatus})`, prop: `${Math.round(proposed.healthScore)} (${proposed.ragStatus})`, delta: `${Math.round(proposed.healthScore - baseline.healthScore) >= 0 ? '+' : ''}${Math.round(proposed.healthScore - baseline.healthScore)} pts` },
  ];

  return (
    <div className="space-y-5">
      <SampleDataNotice
        extraNote={
          isKam
            ? 'Frontend What-If Sandbox · KAM can simulate staffing & rate revisions but CANNOT save changes to the baseline staffing plan.'
            : 'Frontend What-If Sandbox · Recalculates KPIs and Health Score live from sample data.'
        }
      />

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={project.id}
            onChange={(e) => {
              setSelectedProjectId(e.target.value);
              setProposedBuckets(null);
            }}
            className="px-3 py-1.5 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
          >
            {filteredProjects.map((p) => (
              <option key={p.id} value={p.id}>{p.code} — {p.name}</option>
            ))}
          </select>
          <select
            value={quarter}
            onChange={(e) => {
              setQuarter(e.target.value as QuarterId);
              setProposedBuckets(null);
            }}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
          >
            {QUARTERS.map((q) => <option key={q} value={q}>{q}</option>)}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={applyN1Preset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Try N-1 / Buffer Reduction (V2 Demo)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setProposedBuckets(null);
              setRateUpliftPct(0);
            }}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700"
          >
            Reset Scenario
          </button>
          <button
            type="button"
            disabled={!canSaveBaseline || !proposedBuckets}
            onClick={() => {
              if (proposedBuckets && canSaveBaseline) {
                updateProjectStaffing(project.id, quarter, proposedBuckets);
                setProposedBuckets(null);
              }
            }}
            title={isKam ? 'KAM role cannot save changes to baseline staffing plan' : 'Apply proposed staffing plan'}
            className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-40"
          >
            {isKam ? 'Save Disabled (KAM)' : 'Apply to Staffing Plan'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Editable Proposed Staffing & Rate Scenario */}
        <SectionCard title="Current vs Proposed Staffing Inputs" subtitle="Adjust proposed Billed/Buffer FTE and optional rate revision %" className="lg:col-span-6">
          <div className="mb-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <span>Proposed Rate / SOW Revenue Uplift (%)</span>
            <input
              type="number"
              step="1"
              min="-20"
              max="30"
              value={rateUpliftPct}
              onChange={(e) => setRateUpliftPct(Number(e.target.value))}
              className="w-20 px-2 py-1 text-right font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                  <th className="py-2 pr-2 font-medium">Bucket</th>
                  <th className="py-2 px-2 font-medium text-right">Curr Billed</th>
                  <th className="py-2 px-2 font-medium text-right">Prop Billed</th>
                  <th className="py-2 px-2 font-medium text-right">Curr Buffer</th>
                  <th className="py-2 pl-2 font-medium text-right">Prop Buffer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {PROFITABILITY_BUCKETS.map((b) => (
                  <tr key={b}>
                    <td className="py-1.5 pr-2 font-mono font-semibold">{b}</td>
                    <td className="py-1.5 px-2 text-right font-mono text-slate-500">{currentBuckets[b].billed}</td>
                    <td className="py-1.5 px-2 text-right">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        value={activeProposed[b].billed}
                        onChange={(e) => updateBucket(b, 'billed', parseFloat(e.target.value))}
                        className="w-16 px-1.5 py-1 text-right font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                      />
                    </td>
                    <td className="py-1.5 px-2 text-right font-mono text-slate-500">{currentBuckets[b].buffer}</td>
                    <td className="py-1.5 pl-2 text-right">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        value={activeProposed[b].buffer}
                        onChange={(e) => updateBucket(b, 'buffer', parseFloat(e.target.value))}
                        className="w-16 px-1.5 py-1 text-right font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        {/* Right: Baseline vs Proposed KPI Comparison */}
        <SectionCard title="Baseline vs Proposed Scenario Impact" subtitle="Live difference calculation (Frontend Demonstration)" className="lg:col-span-6">
          <div className="overflow-x-auto mb-4">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                  <th className="py-2 pr-2 font-medium">KPI</th>
                  <th className="py-2 px-2 font-medium text-right">Baseline</th>
                  <th className="py-2 px-2 font-medium text-right">Proposed</th>
                  <th className="py-2 pl-2 font-medium text-right">Delta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {compareRows.map((r) => (
                  <tr key={r.label}>
                    <td className="py-2 pr-2 font-medium">{r.label}</td>
                    <td className="py-2 px-2 text-right font-mono text-slate-500">{r.base}</td>
                    <td className="py-2 px-2 text-right font-mono font-semibold">{r.prop}</td>
                    <td className="py-2 pl-2 text-right font-mono text-blue-700 dark:text-blue-400">{r.delta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ChartCanvas
            type="bar"
            height={170}
            data={{
              labels: ['Revenue', 'Direct Cost', 'Gross Margin'],
              datasets: [
                {
                  label: 'Baseline ($)',
                  data: [Math.round(baseline.revenue), Math.round(baseline.directCost), Math.round(baseline.grossMargin)],
                  backgroundColor: '#94a3b8',
                  borderRadius: 4,
                },
                {
                  label: 'Proposed ($)',
                  data: [Math.round(proposed.revenue), Math.round(proposed.directCost), Math.round(proposed.grossMargin)],
                  backgroundColor: '#1d4ed8',
                  borderRadius: 4,
                },
              ],
            }}
          />
        </SectionCard>
      </div>
    </div>
  );
};
