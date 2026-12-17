import React, { useMemo, useState } from 'react';
import { useCockpit } from '../../context/CockpitContext';
import {
  aggregateProjectsMetrics,
  computeProjectMetrics,
  formatCurrency,
  QUARTERS,
} from '../../utils/kpiEngine';
import {
  ConfirmModal,
  KpiCard,
  RagBadge,
  SampleDataNotice,
  SectionCard,
  StatusLabel,
} from '../../components/ui';
import { ChartCanvas } from '../../components/ChartCanvas';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  DollarSign,
  FileCheck2,
  Lock,
  RefreshCw,
  ShieldAlert,
  Upload,
  XCircle,
} from 'lucide-react';

export const FinanceAnalystDashboard: React.FC = () => {
  const {
    filteredProjects,
    accounts,
    filters,
    revenueRecords,
    rateCards,
    policy,
    navigate,
  } = useCockpit();

  const fyRevs = revenueRecords.filter(
    (r) => r.fy === filters.fy && filteredProjects.some((p) => p.id === r.projectId)
  );
  const approvedCount = fyRevs.filter((r) => r.status === 'Approved').length;
  const pendingCount = fyRevs.filter((r) => r.status === 'Pending Approval').length;
  const rejectedCount = fyRevs.filter((r) => r.status === 'Rejected').length;
  const missingCount = fyRevs.filter((r) => r.status === 'Missing').length;

  const buMetrics = useMemo(
    () => aggregateProjectsMetrics(filteredProjects, filters.fy, filters.period, revenueRecords, rateCards, policy, true),
    [filteredProjects, filters.fy, filters.period, revenueRecords, rateCards, policy]
  );

  const qRev = useMemo(
    () =>
      QUARTERS.map((q) => {
        const approved = fyRevs
          .filter((r) => r.quarter === q && r.status === 'Approved')
          .reduce((s, r) => s + r.amount, 0);
        const pending = fyRevs
          .filter((r) => r.quarter === q && r.status === 'Pending Approval')
          .reduce((s, r) => s + r.amount, 0);
        return { q, approved, pending };
      }),
    [fyRevs]
  );

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote="Finance Analyst (Maker) · Confidential Cost Baselines & Rate Cards Visible" />

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        <KpiCard label="Revenue Uploads" value={`${fyRevs.filter((r) => r.status !== 'Missing').length}`} subtext={`${filters.fy} records`} icon={Upload} />
        <KpiCard label="Pending Submissions" value={`${pendingCount}`} subtext="In Checker queue" icon={Clock} tone={pendingCount > 0 ? 'warn' : 'neutral'} />
        <KpiCard label="Approved Records" value={`${approvedCount}`} subtext="Published to dashboards" icon={CheckCircle2} tone="good" />
        <KpiCard label="Rejected Submissions" value={`${rejectedCount}`} subtext="Requires resubmission" icon={XCircle} tone={rejectedCount > 0 ? 'bad' : 'neutral'} />
        <KpiCard label="Missing Revenue" value={`${missingCount}`} subtext="Project-quarters missing" icon={AlertCircle} tone={missingCount > 0 ? 'bad' : 'good'} />
        <KpiCard label="Cost Baseline Records" value={`${rateCards.length}`} subtext="Profitability buckets C–X" icon={Lock} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard
          title="Quarter-wise Revenue (Approved vs Pending)"
          subtitle="Pending submissions do not appear on management dashboards until approved"
          action={
            <button
              type="button"
              onClick={() => navigate('revenue-upload')}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white"
            >
              Upload Revenue
            </button>
          }
        >
          <ChartCanvas
            type="bar"
            height={230}
            data={{
              labels: qRev.map((x) => x.q),
              datasets: [
                { label: 'Approved Revenue ($)', data: qRev.map((x) => x.approved), backgroundColor: '#16a34a', borderRadius: 4 },
                { label: 'Pending Approval ($)', data: qRev.map((x) => x.pending), backgroundColor: '#d97706', borderRadius: 4 },
              ],
            }}
          />
        </SectionCard>

        <SectionCard
          title="Confidential Cadre Cost Baseline & Rate Card"
          subtitle="Restricted financial table visible only to Finance & Admin"
          action={
            <button
              type="button"
              onClick={() => navigate('cost-baselines')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
            >
              Manage Cost Baselines
            </button>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                  <th className="py-2 pr-2 font-medium">Bucket</th>
                  <th className="py-2 px-2 font-medium text-right">Bill Rate/hr</th>
                  <th className="py-2 px-2 font-medium text-right">Baseline Cost/hr</th>
                  <th className="py-2 px-2 font-medium text-right">Actual Cost/hr</th>
                  <th className="py-2 pl-2 font-medium text-right">Adjusted Cost/hr</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rateCards.map((c) => (
                  <tr key={c.bucket}>
                    <td className="py-1.5 pr-2 font-mono font-semibold">{c.bucket}</td>
                    <td className="py-1.5 px-2 text-right font-mono">${c.derivedHourlyRate.toFixed(2)}</td>
                    <td className="py-1.5 px-2 text-right font-mono">${c.costBaselinePerHr.toFixed(2)}</td>
                    <td className="py-1.5 px-2 text-right font-mono">${c.actualCostPerHr.toFixed(2)}</td>
                    <td className="py-1.5 pl-2 text-right font-mono">${c.adjustedCostPerHr.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>

      {/* Missing / Invalid Data & Revenue by Project */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard
          title="Missing or Rejected Revenue Alerts"
          subtitle="Action required by Finance Analyst before quarter close"
          action={
            <button
              type="button"
              onClick={() => navigate('revenue-validation')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
            >
              Run Validation
            </button>
          }
        >
          <div className="space-y-2">
            {fyRevs
              .filter((r) => r.status === 'Missing' || r.status === 'Rejected' || r.status === 'Pending Approval')
              .map((r) => {
                const prj = filteredProjects.find((p) => p.id === r.projectId);
                return (
                  <div key={r.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-medium">{prj?.code} · {prj?.name} ({r.quarter})</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{r.validationNotes || 'Requires Finance attention'}</div>
                    </div>
                    <StatusLabel
                      status={r.status}
                      tone={r.status === 'Rejected' || r.status === 'Missing' ? 'bad' : 'warn'}
                    />
                  </div>
                );
              })}
          </div>
        </SectionCard>

        <SectionCard title="Revenue by Account & Rate Realization" subtitle={`Portfolio Direct Cost ${formatCurrency(buMetrics.directCost)} · Realization ${buMetrics.rateRealizationPct.toFixed(1)}%`}>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                  <th className="py-2 pr-2 font-medium">Account</th>
                  <th className="py-2 px-2 font-medium text-right">Approved Rev</th>
                  <th className="py-2 px-2 font-medium text-right">Direct Cost</th>
                  <th className="py-2 pl-2 font-medium text-right">Rate Realization</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {accounts.map((a) => {
                  const prjs = filteredProjects.filter((p) => p.accountId === a.id);
                  if (prjs.length === 0) return null;
                  const m = aggregateProjectsMetrics(prjs, filters.fy, filters.period, revenueRecords, rateCards, policy);
                  return (
                    <tr key={a.id}>
                      <td className="py-2 pr-2 font-medium">{a.name}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatCurrency(m.revenue)}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatCurrency(m.directCost)}</td>
                      <td className="py-2 pl-2 text-right font-mono">{m.rateRealizationPct.toFixed(1)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    </div>
  );
};

export const FinanceApproverDashboard: React.FC = () => {
  const { approvals, processApproval, navigate, setSelectedApprovalId } = useCockpit();
  const [delegatedTo, setDelegatedTo] = useState('None (Active Approver)');
  const [modalReqId, setModalReqId] = useState<string | null>(null);
  const [modalAction, setModalAction] = useState<'Approved' | 'Rejected' | 'Clarification Requested'>('Approved');
  const [note, setNote] = useState('');

  const pending = approvals.filter((a) => a.status === 'Pending');
  const approved = approvals.filter((a) => a.status === 'Approved');
  const rejected = approvals.filter((a) => a.status === 'Rejected');

  const modalRequest = approvals.find((a) => a.id === modalReqId);

  const handleConfirm = () => {
    if (!modalReqId) return;
    const ok = processApproval(modalReqId, modalAction, note);
    if (ok) {
      setModalReqId(null);
      setNote('');
    }
  };

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote="Maker-Checker Controls Active · Proposed Frontend Approval Workflow (Not stored in Excel workbooks)" />

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        <KpiCard label="Pending Approvals" value={`${pending.length}`} subtext="Requires Checker action" icon={Clock} tone={pending.length > 0 ? 'warn' : 'good'} />
        <KpiCard label="Approved Requests" value={`${approved.length}`} subtext="Authorized & published" icon={CheckCircle2} tone="good" />
        <KpiCard label="Rejected Requests" value={`${rejected.length}`} subtext="Returned with reason" icon={XCircle} tone={rejected.length > 0 ? 'bad' : 'neutral'} />
        <KpiCard label="Revenue Changes" value={`${approvals.filter((a) => a.requestType === 'Revenue Submission').length}`} subtext="Total revenue requests" icon={DollarSign} />
        <KpiCard label="Cost Baseline Changes" value={`${approvals.filter((a) => a.requestType === 'Cost Baseline Change').length}`} subtext="Confidential baseline" icon={Lock} />
        <KpiCard label="Rate Card Changes" value={`${approvals.filter((a) => a.requestType === 'Rate Card Change').length}`} subtext="Bill rate revisions" icon={FileCheck2} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <SectionCard
          title="Active Approval Queue"
          subtitle="Click Review to inspect full before/after diff, or approve/reject directly with confirmation"
          className="lg:col-span-2"
          action={
            <button
              type="button"
              onClick={() => navigate('approvals')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
            >
              Full Queue View
            </button>
          }
        >
          <div className="space-y-3">
            {approvals.map((req) => (
              <div key={req.id} className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold">{req.id}</span>
                    <span className="text-slate-400">·</span>
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{req.requestType}</span>
                    <StatusLabel
                      status={req.status}
                      tone={req.status === 'Approved' ? 'good' : req.status === 'Rejected' ? 'bad' : 'warn'}
                    />
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 mt-1">
                    {req.projectOrAccountLabel} ({req.quarter} {req.fy})
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Submitted by {req.submittedBy} · Previous: {req.previousValue} → Proposed: <strong>{req.proposedValue}</strong>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedApprovalId(req.id);
                      navigate('approval-details', { approvalId: req.id });
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium"
                  >
                    Details
                  </button>
                  {req.status === 'Pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setModalReqId(req.id);
                          setModalAction('Approved');
                          setNote('');
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setModalReqId(req.id);
                          setModalAction('Rejected');
                          setNote('');
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-medium"
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Approver Delegation (Demo)" subtitle="Delegate authorization during leave while preserving maker-checker">
          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">
                Active Delegation Target
              </label>
              <select
                value={delegatedTo}
                onChange={(e) => setDelegatedTo(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option>None (Active Approver)</option>
                <option>Arvind Krishnan (BU Head — Secondary Checker)</option>
                <option>Meera Nair (Delivery Head — Config Only)</option>
              </select>
            </div>
            <p className="text-[11px] text-slate-500">
              Maker-Checker Enforcement: The system blocks any user from approving requests they created, even under delegation.
            </p>
          </div>
        </SectionCard>
      </div>

      <ConfirmModal
        open={Boolean(modalRequest)}
        title={`${modalAction} Request ${modalRequest?.id ?? ''}`}
        description={`Confirm ${modalAction.toLowerCase()} for ${modalRequest?.projectOrAccountLabel ?? ''} (${modalRequest?.proposedValue ?? ''}).`}
        confirmLabel={`Confirm ${modalAction}`}
        confirmTone={modalAction === 'Rejected' ? 'danger' : 'primary'}
        onConfirm={handleConfirm}
        onCancel={() => setModalReqId(null)}
      >
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
          {modalAction === 'Rejected' ? 'Rejection Reason (Required)' : 'Reviewer Note (Optional)'}
        </label>
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Enter justification or audit note..."
          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
        />
      </ConfirmModal>
    </div>
  );
};

export const PmoDashboard: React.FC = () => {
  const {
    filteredProjects,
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

  // Governance checks
  const staleStaffingProjects = filteredProjects.filter((p) => {
    const q = filters.period === 'YTD' ? 'Q4' : filters.period;
    return p.staffing[q].lastUpdated < '2026-12-01';
  });

  const missingRevEntries = revenueRecords.filter(
    (r) =>
      r.fy === filters.fy &&
      r.status === 'Missing' &&
      filteredProjects.some((p) => p.id === r.projectId)
  );

  const upcomingSowExpiry = filteredProjects.filter((p) => p.sowExpiryDate <= '2027-02-28');
  const openActions = actions.filter((a) => a.status !== 'Completed');

  const noStaffingCount = filteredProjects.filter((p) => {
    const q = filters.period === 'YTD' ? 'Q4' : filters.period;
    const total = Object.values(p.staffing[q].buckets).reduce((s, b) => s + b.billed + b.buffer, 0);
    return total === 0;
  }).length;

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote="PMO Role: Currency-Restricted Governance View (Ratios, Completeness & RAG Only)" />

      {/* 6 PMO Governance KPIs (NO CURRENCY!) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        <KpiCard label="Without Staffing Plans" value={`${noStaffingCount}`} subtext="Projects with 0 FTE" icon={AlertCircle} tone={noStaffingCount > 0 ? 'bad' : 'good'} />
        <KpiCard label="Stale Staffing Plans" value={`${staleStaffingProjects.length}`} subtext="Not updated in Dec 2026" icon={Clock} tone={staleStaffingProjects.length > 0 ? 'warn' : 'good'} />
        <KpiCard label="Missing Rev Quarters" value={`${missingRevEntries.length}`} subtext="Status check only" icon={ShieldAlert} tone={missingRevEntries.length > 0 ? 'bad' : 'good'} />
        <KpiCard label="Upcoming SOW Expiry" value={`${upcomingSowExpiry.length}`} subtext="Expiring before Mar 2027" icon={FileCheck2} tone={upcomingSowExpiry.length > 0 ? 'warn' : 'good'} />
        <KpiCard label="Rotation Candidates" value={`${metrics.longTenureFte.toFixed(0)} FTE`} subtext="Long-tenure buckets" icon={RefreshCw} />
        <KpiCard label="Open Action Items" value={`${openActions.length}`} subtext="Across delivery & SOWs" icon={CheckCircle2} />
      </div>

      {/* Operational Ratios Only + Missing Revenue Status Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Operational Ratios & Delivery Health (No Currency)" subtitle="Permitted PMO ratios across filtered projects">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mb-4">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
              <div className="text-slate-500">HC Utilization</div>
              <div className="text-lg font-mono font-semibold mt-1">{metrics.hcUtilizationPct.toFixed(1)}%</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
              <div className="text-slate-500">BMI</div>
              <div className="text-lg font-mono font-semibold mt-1">{metrics.bmi.toFixed(2)}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
              <div className="text-slate-500">Pyramid Ratio</div>
              <div className="text-lg font-mono font-semibold mt-1">{metrics.pyramidRatio.toFixed(2)}x</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
              <div className="text-slate-500">Fresher Density</div>
              <div className="text-lg font-mono font-semibold mt-1">{metrics.fresherDensityPct.toFixed(1)}%</div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                  <th className="py-2 pr-2 font-medium">Project</th>
                  <th className="py-2 px-2 font-medium text-right">Total FTE</th>
                  <th className="py-2 px-2 font-medium text-right">HC Util %</th>
                  <th className="py-2 px-2 font-medium text-right">Pyramid</th>
                  <th className="py-2 pl-2 font-medium">Health & RAG</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredProjects.map((p) => {
                  const m = computeProjectMetrics(p, filters.fy, filters.period, revenueRecords, rateCards, policy);
                  return (
                    <tr
                      key={p.id}
                      onClick={() => navigate('project-details', { projectId: p.id })}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                    >
                      <td className="py-2 pr-2 font-medium">{p.code} · {p.name}</td>
                      <td className="py-2 px-2 text-right font-mono">{m.totalFte.toFixed(1)}</td>
                      <td className="py-2 px-2 text-right font-mono">{m.hcUtilizationPct.toFixed(1)}%</td>
                      <td className="py-2 px-2 text-right font-mono">{m.pyramidRatio.toFixed(2)}x</td>
                      <td className="py-2 pl-2"><RagBadge status={m.ragStatus} score={m.healthScore} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard title="Data Completeness & Quarterly Revenue Status" subtitle="Shows upload status only — all dollar values masked for PMO">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                  <th className="py-2 pr-2 font-medium">Project</th>
                  <th className="py-2 px-2 font-medium">Staffing Updated</th>
                  <th className="py-2 px-2 font-medium">Q1</th>
                  <th className="py-2 px-2 font-medium">Q2</th>
                  <th className="py-2 px-2 font-medium">Q3</th>
                  <th className="py-2 pl-2 font-medium">Q4</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredProjects.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2 pr-2 font-medium">{p.code}</td>
                    <td className="py-2 px-2 font-mono text-[11px] text-slate-500">{p.staffing.Q4.lastUpdated}</td>
                    {QUARTERS.map((q) => {
                      const rec = revenueRecords.find(
                        (r) => r.projectId === p.id && r.fy === filters.fy && r.quarter === q
                      );
                      const st = rec?.status ?? 'Missing';
                      const tone = st === 'Approved' ? 'good' : st === 'Pending Approval' ? 'warn' : 'bad';
                      return (
                        <td key={q} className="py-2 px-2">
                          <StatusLabel status={st === 'Pending Approval' ? 'Pending' : st} tone={tone} />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>

      {/* SOW Expiry & Action Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="SOW Expiry Tracker" subtitle="Engagements nearing SOW end date">
          <div className="space-y-2">
            {filteredProjects
              .slice()
              .sort((a, b) => a.sowExpiryDate.localeCompare(b.sowExpiryDate))
              .slice(0, 5)
              .map((p) => (
                <div key={p.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-medium">{p.sowId} · {p.name}</div>
                    <div className="text-[11px] text-slate-500">PM: {p.projectManager} · KAM: {p.kam}</div>
                  </div>
                  <StatusLabel
                    status={`Exp ${p.sowExpiryDate}`}
                    tone={p.sowExpiryDate <= '2027-01-31' ? 'bad' : p.sowExpiryDate <= '2027-03-31' ? 'warn' : 'neutral'}
                  />
                </div>
              ))}
          </div>
        </SectionCard>

        <SectionCard title="PMO Action Tracker" subtitle="Governance action items across delivery">
          <div className="space-y-2">
            {actions.map((a) => (
              <div key={a.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="font-medium truncate">{a.title}</div>
                  <div className="text-[11px] text-slate-500">Owner: {a.owner} · Due {a.dueDate}</div>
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
    </div>
  );
};
