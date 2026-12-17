import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { useCockpit } from '../context/CockpitContext';
import { ROLE_METADATA } from '../sampleData/masterData';
import { formatCurrency, QUARTERS } from '../utils/kpiEngine';
import {
  ConfirmModal,
  EmptyState,
  SampleDataNotice,
  SectionCard,
  StatusLabel,
} from '../components/ui';
import { ProfitabilityBucket, QuarterId } from '../types';
import { CheckCircle2, FileSpreadsheet, Lock, Upload, AlertTriangle } from 'lucide-react';

interface ParsedUploadRow {
  projectCode: string;
  projectId: string;
  projectName: string;
  amount: number;
  reason: string;
  valid: boolean;
  error?: string;
}

export const RevenueUploadPage: React.FC = () => {
  const { activeRole, projects, filters, submitRevenueRecords, showToast } = useCockpit();

  if (activeRole !== 'FINANCE_ANALYST') {
    return (
      <EmptyState
        title="Revenue Upload Restricted to Finance Analyst"
        description="Per Maker-Checker separation of duties, only Finance Analyst can upload and submit revenue schedules."
      />
    );
  }

  const [fy, setFy] = useState(filters.fy);
  const [quarter, setQuarter] = useState<QuarterId>('Q4');
  const [fileName, setFileName] = useState('');
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState('');
  const [sheetPreview, setSheetPreview] = useState<Array<Record<string, unknown>>>([]);
  const [workbookRef, setWorkbookRef] = useState<XLSX.WorkBook | null>(null);
  const [parsedRows, setParsedRows] = useState<ParsedUploadRow[]>([
    {
      projectCode: 'VCK-VEL-02',
      projectId: 'PRJ-104',
      projectName: 'Merchandising AI Pricing Engine',
      amount: 372000,
      reason: 'Q4 T&M timesheet billing summary',
      valid: true,
    },
    {
      projectCode: 'VCK-ORB-01',
      projectId: 'PRJ-108',
      projectName: 'APAC WMS Cloud Migration',
      amount: 355000,
      reason: 'Q4 APAC WMS milestone billing',
      valid: true,
    },
    {
      projectCode: 'VCK-UNKNOWN',
      projectId: '',
      projectName: 'Unmapped Project Row (Sample Validation Error)',
      amount: -12000,
      reason: 'Validation demo row',
      valid: false,
      error: 'Unknown project code & negative revenue amount',
    },
  ]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      setWorkbookRef(wb);
      setFileName(file.name);
      setSheetNames(wb.SheetNames);
      const first = wb.SheetNames[0];
      setSelectedSheet(first);
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[first], { defval: '' });
      setSheetPreview(rows.slice(0, 15));

      // Attempt heuristic mapping if columns resemble project code + revenue
      const mapped: ParsedUploadRow[] = rows.slice(0, 20).map((r) => {
        const codeVal = String(r['Project Code'] ?? r['projectCode'] ?? r['Code'] ?? r['Project'] ?? '').trim();
        const revRaw = r['Revenue'] ?? r['Amount'] ?? r[quarter] ?? r['Q4'] ?? 0;
        const amt = Number(String(revRaw).replace(/[^0-9.-]/g, ''));
        const matched = projects.find(
          (p) => p.code.toLowerCase() === codeVal.toLowerCase() || p.name.toLowerCase() === codeVal.toLowerCase()
        );
        const valid = Boolean(matched) && !Number.isNaN(amt) && amt > 0;
        return {
          projectCode: codeVal || '(Blank)',
          projectId: matched?.id ?? '',
          projectName: matched?.name ?? 'Unmapped Row',
          amount: Number.isNaN(amt) ? 0 : amt,
          reason: `Imported from ${file.name} (${first})`,
          valid,
          error: valid ? undefined : !matched ? 'Project code not found in Master Data' : 'Revenue must be > 0',
        };
      });
      if (mapped.length > 0) setParsedRows(mapped);
      showToast(`Parsed ${wb.SheetNames.length} worksheet(s) from ${file.name}`, 'success');
    } catch {
      showToast('Could not parse file. Ensure it is a valid .xlsx or .csv file.', 'error');
    }
  };

  const handleSheetSelect = (name: string) => {
    setSelectedSheet(name);
    if (!workbookRef) return;
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbookRef.Sheets[name], { defval: '' });
    setSheetPreview(rows.slice(0, 15));
  };

  const validRows = parsedRows.filter((r) => r.valid);

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote="Upload real .xlsx / .csv workbooks to inspect all sheets, or test the sample validation workflow below." />

      <SectionCard title="Step 1–3: Select Period & Upload Excel / CSV" subtitle="Supports VCK_BU_Profitability_Model_V2.0_SYNTHETIC.xlsx, SBU Templates, or CSV revenue schedules">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end text-xs">
          <div>
            <label className="block font-medium mb-1">Financial Year</label>
            <select value={fy} onChange={(e) => setFy(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
              <option value="FY2025-26">FY2025-26</option>
              <option value="FY2026-27">FY2026-27</option>
            </select>
          </div>
          <div>
            <label className="block font-medium mb-1">Financial Quarter</label>
            <select value={quarter} onChange={(e) => setQuarter(e.target.value as QuarterId)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
              {QUARTERS.map((q) => <option key={q} value={q}>{q}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-medium mb-1">Upload Excel (.xlsx) or CSV</label>
            <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-dashed border-blue-500/60 bg-blue-50/50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-300 cursor-pointer hover:bg-blue-50">
              <Upload className="w-4 h-4" />
              <span className="truncate">{fileName || 'Choose .xlsx or .csv file'}</span>
              <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileChange} className="hidden" />
            </label>
          </div>
        </div>

        {sheetNames.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="text-xs font-medium mb-2 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>Detected Workbook Worksheets ({sheetNames.length}):</span>
            </div>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {sheetNames.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleSheetSelect(s)}
                  className={`px-2.5 py-1 text-xs rounded-md border ${
                    selectedSheet === s
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            {sheetPreview.length > 0 && (
              <div className="overflow-x-auto max-h-56 border border-slate-200 dark:border-slate-800 rounded-lg">
                <table className="w-full text-[11px]">
                  <thead className="bg-slate-50 dark:bg-slate-800">
                    <tr>
                      {Object.keys(sheetPreview[0]).slice(0, 8).map((col) => (
                        <th key={col} className="py-1.5 px-2 text-left font-medium">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {sheetPreview.map((row, idx) => (
                      <tr key={idx}>
                        {Object.keys(sheetPreview[0]).slice(0, 8).map((col) => (
                          <td key={col} className="py-1.5 px-2 font-mono truncate max-w-[160px]">
                            {String(row[col] ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Step 4–6: Upload Preview, Validation & Submission"
        subtitle="Only validated records can be submitted to the Finance Approver queue"
        action={
          <button
            type="button"
            disabled={validRows.length === 0}
            onClick={() =>
              submitRevenueRecords(
                validRows.map((r) => ({
                  projectId: r.projectId,
                  fy,
                  quarter,
                  amount: r.amount,
                  reason: r.reason,
                }))
              )
            }
            className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white disabled:opacity-40"
          >
            Submit {validRows.length} Valid Record(s) for Approval
          </button>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                <th className="py-2 pr-3 font-medium">Project Code</th>
                <th className="py-2 px-3 font-medium">Project Name</th>
                <th className="py-2 px-3 font-medium text-right">Proposed Revenue</th>
                <th className="py-2 px-3 font-medium">Validation Status</th>
                <th className="py-2 pl-3 font-medium">Notes / Error</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {parsedRows.map((r, i) => (
                <tr key={i}>
                  <td className="py-2.5 pr-3 font-mono">{r.projectCode}</td>
                  <td className="py-2.5 px-3">{r.projectName}</td>
                  <td className="py-2.5 px-3 text-right font-mono">{formatCurrency(r.amount)}</td>
                  <td className="py-2.5 px-3">
                    <StatusLabel status={r.valid ? 'Valid' : 'Validation Error'} tone={r.valid ? 'good' : 'bad'} />
                  </td>
                  <td className="py-2.5 pl-3 text-slate-500">{r.error ?? r.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
};

export const RevenueValidationPage: React.FC = () => {
  const { projects, revenueRecords, filters, submitRevenueRecords, activeRole } = useCockpit();
  const [quickProject, setQuickProject] = useState('PRJ-104');
  const [quickQuarter, setQuickQuarter] = useState<QuarterId>('Q4');
  const [quickAmount, setQuickAmount] = useState(372000);
  const [quickReason, setQuickReason] = useState('Resubmitted after validation check');

  const fyRecords = revenueRecords.filter((r) => r.fy === filters.fy);

  return (
    <div className="space-y-5">
      <SampleDataNotice />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <SectionCard title="Validation Status Across Portfolio" subtitle={`${filters.fy} project-quarter revenue audit`} className="lg:col-span-2">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                  <th className="py-2 pr-2 font-medium">Project</th>
                  <th className="py-2 px-2 font-medium">Qtr</th>
                  <th className="py-2 px-2 font-medium text-right">Amount</th>
                  <th className="py-2 px-2 font-medium">Status</th>
                  <th className="py-2 pl-2 font-medium">Validation Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {fyRecords
                  .filter((r) => r.status !== 'Approved')
                  .map((r) => {
                    const prj = projects.find((p) => p.id === r.projectId);
                    return (
                      <tr key={r.id}>
                        <td className="py-2 pr-2 font-medium">{prj?.code} · {prj?.name}</td>
                        <td className="py-2 px-2 font-mono">{r.quarter}</td>
                        <td className="py-2 px-2 text-right font-mono">{formatCurrency(r.amount)}</td>
                        <td className="py-2 px-2">
                          <StatusLabel
                            status={r.status}
                            tone={r.status === 'Pending Approval' ? 'warn' : 'bad'}
                          />
                        </td>
                        <td className="py-2 pl-2 text-slate-500">{r.validationNotes || '-'}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard title="Quick Fix & Resubmit" subtitle="Submit missing or rejected quarter revenue">
          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-medium mb-1">Project</label>
              <select value={quickProject} onChange={(e) => setQuickProject(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                {projects.map((p) => <option key={p.id} value={p.id}>{p.code} · {p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Quarter</label>
              <select value={quickQuarter} onChange={(e) => setQuickQuarter(e.target.value as QuarterId)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                {QUARTERS.map((q) => <option key={q} value={q}>{q}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Revenue Amount (USD)</label>
              <input type="number" min="1" value={quickAmount} onChange={(e) => setQuickAmount(Number(e.target.value))} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
            <div>
              <label className="block font-medium mb-1">Submission Reason</label>
              <input value={quickReason} onChange={(e) => setQuickReason(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
            <button
              type="button"
              disabled={activeRole !== 'FINANCE_ANALYST' || quickAmount <= 0}
              onClick={() =>
                submitRevenueRecords([
                  { projectId: quickProject, fy: filters.fy, quarter: quickQuarter, amount: quickAmount, reason: quickReason },
                ])
              }
              className="w-full py-2 px-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-medium disabled:opacity-40"
            >
              {activeRole === 'FINANCE_ANALYST' ? 'Submit for Checker Approval' : 'Finance Analyst Only'}
            </button>
          </div>
        </SectionCard>
      </div>
    </div>
  );
};

export const ApprovalQueuePage: React.FC = () => {
  const { approvals, setSelectedApprovalId, navigate } = useCockpit();
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Pending' | 'Approved' | 'Rejected'>('ALL');

  const list = approvals.filter((a) => statusFilter === 'ALL' || a.status === statusFilter);

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote="Proposed Frontend Maker-Checker Queue (Users cannot approve their own requests)" />

      <SectionCard
        title="Maker-Checker Approval Queue"
        subtitle="Select any request to open the full Approval Details review screen"
        action={
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
            {(['ALL', 'Pending', 'Approved', 'Rejected'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-md font-medium ${
                  statusFilter === st ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-sm' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                <th className="py-2 pr-3 font-medium">Request ID</th>
                <th className="py-2 px-3 font-medium">Type</th>
                <th className="py-2 px-3 font-medium">Project / Item</th>
                <th className="py-2 px-3 font-medium">Submitted By</th>
                <th className="py-2 px-3 font-medium">Previous → Proposed</th>
                <th className="py-2 px-3 font-medium">Status</th>
                <th className="py-2 pl-3 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {list.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="py-2.5 pr-3 font-mono font-semibold">{a.id}</td>
                  <td className="py-2.5 px-3">{a.requestType}</td>
                  <td className="py-2.5 px-3">{a.projectOrAccountLabel}</td>
                  <td className="py-2.5 px-3">{a.submittedBy}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px]">{a.previousValue} → <strong>{a.proposedValue}</strong></td>
                  <td className="py-2.5 px-3">
                    <StatusLabel
                      status={a.status}
                      tone={a.status === 'Approved' ? 'good' : a.status === 'Rejected' ? 'bad' : 'warn'}
                    />
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedApprovalId(a.id);
                        navigate('approval-details', { approvalId: a.id });
                      }}
                      className="text-blue-700 dark:text-blue-400 font-medium hover:underline"
                    >
                      Review
                    </button>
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

export const ApprovalDetailsPage: React.FC = () => {
  const { approvals, selectedApprovalId, activeRole, processApproval, navigate } = useCockpit();
  const req = approvals.find((a) => a.id === selectedApprovalId) ?? approvals[0];

  const [confirmDecision, setConfirmDecision] = useState<'Approved' | 'Rejected' | 'Clarification Requested' | null>(null);
  const [note, setNote] = useState('');

  if (!req) {
    return <EmptyState title="No Approval Selected" description="Select a request from the Approval Queue." />;
  }

  const currentPersona = ROLE_METADATA[activeRole].personaName;
  const isSelfSubmitted = req.submittedBy === currentPersona;
  const canAct =
    req.status === 'Pending' &&
    !isSelfSubmitted &&
    ((req.requiresApproverRole === 'FINANCE_APPROVER' && activeRole === 'FINANCE_APPROVER') ||
      (req.requiresApproverRole === 'BU_HEAD' && (activeRole === 'BU_HEAD' || activeRole === 'DELIVERY_HEAD')));

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote="Proposed Maker-Checker Screen · Self-approval is strictly blocked" />

      <SectionCard
        title={`Approval Request ${req.id} — ${req.requestType}`}
        subtitle={`Submitted on ${req.submittedAt} by ${req.submittedBy}`}
        action={
          <button
            type="button"
            onClick={() => navigate('approvals')}
            className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
          >
            Back to Queue
          </button>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs mb-5">
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-2">
            <div><span className="text-slate-500">Project / Account:</span> <strong>{req.projectOrAccountLabel}</strong></div>
            <div><span className="text-slate-500">Financial Quarter:</span> <strong className="font-mono">{req.quarter} {req.fy}</strong></div>
            <div><span className="text-slate-500">Submitted By (Maker):</span> <strong>{req.submittedBy}</strong></div>
            <div><span className="text-slate-500">Required Checker Role:</span> <strong>{req.requiresApproverRole}</strong></div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-2">
            <div><span className="text-slate-500">Previous Value:</span> <span className="font-mono">{req.previousValue}</span></div>
            <div><span className="text-slate-500">Proposed Value:</span> <strong className="font-mono text-blue-700 dark:text-blue-400">{req.proposedValue}</strong></div>
            <div><span className="text-slate-500">Current Status:</span> <StatusLabel status={req.status} tone={req.status === 'Approved' ? 'good' : req.status === 'Rejected' ? 'bad' : 'warn'} /></div>
            {req.reviewedBy && <div><span className="text-slate-500">Reviewed By:</span> {req.reviewedBy} ({req.reviewedAt})</div>}
          </div>
        </div>

        <div className="space-y-2 text-xs mb-5">
          <div><strong>Reason:</strong> {req.reason}</div>
          <div><strong>Supporting Information:</strong> {req.supportingInfo}</div>
          {req.reviewerNote && <div><strong>Reviewer Note:</strong> {req.reviewerNote}</div>}
        </div>

        {isSelfSubmitted && req.status === 'Pending' && (
          <div className="mb-4 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Maker-Checker Enforcement: You submitted this request ({req.submittedBy}), so approval/rejection buttons are blocked for your account.</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!canAct}
            onClick={() => {
              setNote('');
              setConfirmDecision('Approved');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-40"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Approve</span>
          </button>
          <button
            type="button"
            disabled={!canAct}
            onClick={() => {
              setNote('');
              setConfirmDecision('Rejected');
            }}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-40"
          >
            Reject
          </button>
          <button
            type="button"
            disabled={!canAct}
            onClick={() => {
              setNote('');
              setConfirmDecision('Clarification Requested');
            }}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
          >
            Request Clarification
          </button>
        </div>
      </SectionCard>

      <ConfirmModal
        open={Boolean(confirmDecision)}
        title={`Confirm ${confirmDecision ?? ''}`}
        description={`Proceed with ${confirmDecision?.toLowerCase()} for ${req.id} (${req.proposedValue})?`}
        confirmLabel={`Confirm ${confirmDecision ?? ''}`}
        confirmTone={confirmDecision === 'Rejected' ? 'danger' : 'primary'}
        onConfirm={() => {
          if (!confirmDecision) return;
          const ok = processApproval(req.id, confirmDecision, note);
          if (ok) setConfirmDecision(null);
        }}
        onCancel={() => setConfirmDecision(null)}
      >
        <label className="block text-xs font-medium mb-1">
          {confirmDecision === 'Rejected' ? 'Rejection Reason (Mandatory)' : 'Approval / Clarification Note'}
        </label>
        <textarea
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
          placeholder="Enter audit comment..."
        />
      </ConfirmModal>
    </div>
  );
};

export const RateCardManagementPage: React.FC = () => {
  const { activeRole, rateCards, policy, submitRateCardChange } = useCockpit();
  const canEdit = ['FINANCE_ANALYST', 'ADMIN'].includes(activeRole);
  const [editingBucket, setEditingBucket] = useState<ProfitabilityBucket | null>(null);
  const [monthlyRate, setMonthlyRate] = useState(0);
  const [reason, setReason] = useState('');

  const monthlyHours = policy.workingDaysPerMonth * policy.hoursPerDay;

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote="Rate Card changes require Finance Approver authorization." />

      <SectionCard
        title="Cadre Rate Card Configuration"
        subtitle={`Derived Hourly Rate = Monthly Bill Rate / (${policy.workingDaysPerMonth} days × ${policy.hoursPerDay} hrs = ${monthlyHours.toFixed(2)} hrs/mo)`}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                <th className="py-2 pr-3 font-medium">Bucket</th>
                <th className="py-2 px-3 font-medium">Band / Cadre</th>
                <th className="py-2 px-3 font-medium">Grade / Exp</th>
                <th className="py-2 px-3 font-medium text-right">Monthly Bill Rate</th>
                <th className="py-2 px-3 font-medium text-right">Derived Hourly Rate</th>
                <th className="py-2 px-3 font-medium text-right">BMI Weight</th>
                <th className="py-2 px-3 font-medium">Effective / Ver</th>
                {canEdit && <th className="py-2 pl-3 font-medium text-right">Edit</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rateCards.map((c) => (
                <tr key={c.bucket}>
                  <td className="py-2.5 pr-3 font-mono font-semibold">{c.bucket}</td>
                  <td className="py-2.5 px-3">
                    <div className="font-medium">{c.cadre}</div>
                    <div className="text-[11px] text-slate-500">{c.band} · {c.roleMapping}</div>
                  </td>
                  <td className="py-2.5 px-3 text-slate-500">{c.gradeCode} · {c.experienceRange}</td>
                  <td className="py-2.5 px-3 text-right font-mono">${c.monthlyBillRate.toLocaleString('en-US')}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-semibold">${c.derivedHourlyRate.toFixed(2)}</td>
                  <td className="py-2.5 px-3 text-right font-mono">{c.bmiWeight.toFixed(1)}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">{c.effectiveDate} ({c.version})</td>
                  {canEdit && (
                    <td className="py-2.5 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingBucket(c.bucket);
                          setMonthlyRate(c.monthlyBillRate);
                          setReason('');
                        }}
                        className="text-blue-700 dark:text-blue-400 font-medium hover:underline"
                      >
                        Modify
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <ConfirmModal
        open={Boolean(editingBucket)}
        title={`Modify Rate Card — Bucket ${editingBucket ?? ''}`}
        description="Submitting this change updates the demo rate card and logs a Maker-Checker approval request."
        confirmLabel="Submit Rate Card Change"
        onConfirm={() => {
          if (!editingBucket) return;
          const derived = Number((monthlyRate / monthlyHours).toFixed(2));
          submitRateCardChange(editingBucket, { monthlyBillRate: monthlyRate, derivedHourlyRate: derived }, reason);
          setEditingBucket(null);
        }}
        onCancel={() => setEditingBucket(null)}
      >
        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-medium mb-1">Monthly Bill Rate (USD)</label>
            <input type="number" value={monthlyRate} onChange={(e) => setMonthlyRate(Number(e.target.value))} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            <div className="text-[11px] text-slate-500 mt-1">Derived Hourly Rate: ${(monthlyRate / monthlyHours).toFixed(2)} / hr</div>
          </div>
          <div>
            <label className="block font-medium mb-1">Change Justification</label>
            <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Annual SOW rate uplift" className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
          </div>
        </div>
      </ConfirmModal>
    </div>
  );
};

export const CostBaselineManagementPage: React.FC = () => {
  const { activeRole, rateCards, submitRateCardChange } = useCockpit();
  const isAuthorized = ['FINANCE_ANALYST', 'FINANCE_APPROVER', 'ADMIN'].includes(activeRole);
  const canEdit = ['FINANCE_ANALYST', 'ADMIN'].includes(activeRole);

  const [editingBucket, setEditingBucket] = useState<ProfitabilityBucket | null>(null);
  const [baselineCost, setBaselineCost] = useState(0);
  const [adjustedCost, setAdjustedCost] = useState(0);
  const [reason, setReason] = useState('');

  if (!isAuthorized) {
    return (
      <EmptyState
        title="Confidential Financial Data Restricted"
        description="Cadre Cost Baselines and salary-derived hourly costs are strictly restricted to Finance Analyst, Finance Approver, and System Administrator."
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="px-4 py-2.5 rounded-xl bg-slate-900 text-slate-100 text-xs flex items-center gap-2">
        <Lock className="w-4 h-4 text-amber-400 shrink-0" />
        <span><strong>Confidential Cost Baseline Screen:</strong> Hidden from BU Head, Delivery Head, Program Mgr, Project Mgr, PMO, and KAM roles.</span>
      </div>

      <SectionCard title="Cadre Cost Baseline Management" subtitle="Baseline, Actual, and Adjusted Cost per Hour by Profitability Bucket">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                <th className="py-2 pr-3 font-medium">Bucket</th>
                <th className="py-2 px-3 font-medium">Cadre</th>
                <th className="py-2 px-3 font-medium text-right">Cost Baseline / hr</th>
                <th className="py-2 px-3 font-medium text-right">Actual Cost / hr</th>
                <th className="py-2 px-3 font-medium text-right">Adjusted Cost / hr</th>
                <th className="py-2 px-3 font-medium">Effective Date</th>
                {canEdit && <th className="py-2 pl-3 font-medium text-right">Edit</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rateCards.map((c) => (
                <tr key={c.bucket}>
                  <td className="py-2.5 pr-3 font-mono font-semibold">{c.bucket}</td>
                  <td className="py-2.5 px-3">{c.cadre}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-semibold">${c.costBaselinePerHr.toFixed(2)}</td>
                  <td className="py-2.5 px-3 text-right font-mono">${c.actualCostPerHr.toFixed(2)}</td>
                  <td className="py-2.5 px-3 text-right font-mono">${c.adjustedCostPerHr.toFixed(2)}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-500">{c.effectiveDate}</td>
                  {canEdit && (
                    <td className="py-2.5 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingBucket(c.bucket);
                          setBaselineCost(c.costBaselinePerHr);
                          setAdjustedCost(c.adjustedCostPerHr);
                          setReason('');
                        }}
                        className="text-blue-700 dark:text-blue-400 font-medium hover:underline"
                      >
                        Adjust
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <ConfirmModal
        open={Boolean(editingBucket)}
        title={`Adjust Cost Baseline — Bucket ${editingBucket ?? ''}`}
        description="Cost baseline adjustments require Finance Approver authorization."
        confirmLabel="Submit Cost Baseline Change"
        onConfirm={() => {
          if (!editingBucket) return;
          submitRateCardChange(editingBucket, { costBaselinePerHr: baselineCost, adjustedCostPerHr: adjustedCost }, reason);
          setEditingBucket(null);
        }}
        onCancel={() => setEditingBucket(null)}
      >
        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-medium mb-1">Cost Baseline / hr (USD)</label>
            <input type="number" step="0.5" value={baselineCost} onChange={(e) => setBaselineCost(Number(e.target.value))} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
          </div>
          <div>
            <label className="block font-medium mb-1">Adjusted Cost / hr (USD)</label>
            <input type="number" step="0.5" value={adjustedCost} onChange={(e) => setAdjustedCost(Number(e.target.value))} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
          </div>
          <div>
            <label className="block font-medium mb-1">Reason</label>
            <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. FY26 salary revision cycle" className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
          </div>
        </div>
      </ConfirmModal>
    </div>
  );
};
