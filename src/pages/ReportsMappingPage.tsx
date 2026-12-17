import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { useCockpit } from '../context/CockpitContext';
import { ROLE_METADATA } from '../sampleData/masterData';
import {
  EXCEL_TO_DASHBOARD_MAPPING,
  PENDING_BACKEND_DEPENDENCIES,
  REQUIRED_SCREENS_CHECKLIST,
} from '../sampleData/workbookMapping';
import { computeProjectMetrics, formatCurrency } from '../utils/kpiEngine';
import { SampleDataNotice, SectionCard, StatusLabel } from '../components/ui';
import { Download, FileSpreadsheet, Printer, Upload } from 'lucide-react';

export const ReportsMappingPage: React.FC = () => {
  const {
    activeRole,
    filteredProjects,
    accounts,
    filters,
    revenueRecords,
    rateCards,
    policy,
    showToast,
  } = useCockpit();

  const maskCurrency = ROLE_METADATA[activeRole].hideFinancialAmounts;
  const [tab, setTab] = useState<'exports' | 'mapping' | 'checklist'>('exports');
  const [inspectedWb, setInspectedWb] = useState<{ name: string; sheets: Record<string, Array<Record<string, unknown>>> } | null>(null);
  const [activeSheet, setActiveSheet] = useState('');

  const downloadCsvReport = () => {
    const headers = maskCurrency
      ? ['Code', 'Project', 'Account', 'PM', 'Total FTE', 'HC Util %', 'BMI', 'Pyramid', 'Health Score', 'RAG']
      : ['Code', 'Project', 'Account', 'PM', 'Revenue', 'Direct Cost', 'Gross Margin', 'SGM %', 'Total FTE', 'HC Util %', 'Health Score', 'RAG'];

    const rows = filteredProjects.map((p) => {
      const m = computeProjectMetrics(p, filters.fy, filters.period, revenueRecords, rateCards, policy);
      const acc = accounts.find((a) => a.id === p.accountId)?.name ?? '';
      return maskCurrency
        ? [p.code, p.name, acc, p.projectManager, m.totalFte.toFixed(1), m.hcUtilizationPct.toFixed(1), m.bmi.toFixed(2), m.pyramidRatio.toFixed(2), Math.round(m.healthScore), m.ragStatus]
        : [p.code, p.name, acc, p.projectManager, Math.round(m.revenue), Math.round(m.directCost), Math.round(m.grossMargin), m.sgmPct.toFixed(1), m.totalFte.toFixed(1), m.hcUtilizationPct.toFixed(1), Math.round(m.healthScore), m.ragStatus];
    });

    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VCreaTek_Cockpit_${activeRole}_${filters.period}_${filters.fy}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(
      maskCurrency
        ? 'Exported PMO Governance CSV (all financial currency columns excluded)'
        : `Exported ${activeRole} Profitability CSV`,
      'success'
    );
  };

  const inspectWorkbook = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: 'array' });
      const sheets: Record<string, Array<Record<string, unknown>>> = {};
      for (const s of wb.SheetNames) {
        sheets[s] = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[s], { defval: '' }).slice(0, 20);
      }
      setInspectedWb({ name: file.name, sheets });
      setActiveSheet(wb.SheetNames[0]);
      showToast(`Loaded ${wb.SheetNames.length} worksheets from ${file.name}`, 'success');
    } catch {
      showToast('Failed to inspect workbook. Please select a valid .xlsx file.', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote={maskCurrency ? 'PMO Export Mode: Financial currency columns are excluded from all exports.' : undefined} />

      <div className="flex flex-wrap gap-2 no-print">
        {(
          [
            ['exports', 'Reports & Role-Scoped Exports'],
            ['mapping', 'Excel-to-Dashboard Data Mapping & Live Inspector'],
            ['checklist', '35-Screen Checklist & Backend Dependencies'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg border ${
              tab === id
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'exports' && (
        <SectionCard
          title={`Portfolio Export Preview (${ROLE_METADATA[activeRole].label})`}
          subtitle={`${filteredProjects.length} projects in scope · ${filters.period} ${filters.fy}`}
          action={
            <div className="flex items-center gap-2 no-print">
              <button
                type="button"
                onClick={downloadCsvReport}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print View</span>
              </button>
            </div>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                  <th className="py-2 pr-3 font-medium">Project</th>
                  <th className="py-2 px-3 font-medium">Account</th>
                  {!maskCurrency && <th className="py-2 px-3 font-medium text-right">Revenue</th>}
                  {!maskCurrency && <th className="py-2 px-3 font-medium text-right">Direct Cost</th>}
                  {!maskCurrency && <th className="py-2 px-3 font-medium text-right">SGM %</th>}
                  <th className="py-2 px-3 font-medium text-right">Total FTE</th>
                  <th className="py-2 px-3 font-medium text-right">HC Util %</th>
                  <th className="py-2 pl-3 font-medium">Health & RAG</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredProjects.map((p) => {
                  const m = computeProjectMetrics(p, filters.fy, filters.period, revenueRecords, rateCards, policy);
                  const acc = accounts.find((a) => a.id === p.accountId);
                  return (
                    <tr key={p.id}>
                      <td className="py-2.5 pr-3 font-medium">{p.code} · {p.name}</td>
                      <td className="py-2.5 px-3">{acc?.name}</td>
                      {!maskCurrency && <td className="py-2.5 px-3 text-right font-mono">{formatCurrency(m.revenue)}</td>}
                      {!maskCurrency && <td className="py-2.5 px-3 text-right font-mono">{formatCurrency(m.directCost)}</td>}
                      {!maskCurrency && <td className="py-2.5 px-3 text-right font-mono">{m.sgmPct.toFixed(1)}%</td>}
                      <td className="py-2.5 px-3 text-right font-mono">{m.totalFte.toFixed(1)}</td>
                      <td className="py-2.5 px-3 text-right font-mono">{m.hcUtilizationPct.toFixed(1)}%</td>
                      <td className="py-2.5 pl-3">{m.ragStatus} ({Math.round(m.healthScore)})</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {tab === 'mapping' && (
        <div className="space-y-5">
          <SectionCard
            title="Live Excel Workbook Inspector"
            subtitle="Because the reference .xlsx workbooks were not bundled in the repository, upload VCK_BU_Profitability_Model_V2.0_SYNTHETIC.xlsx or SBU_V2.0 here to inspect every worksheet live."
            action={
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Inspect .xlsx Workbook</span>
                <input type="file" accept=".xlsx,.xls" onChange={inspectWorkbook} className="hidden" />
              </label>
            }
          >
            {!inspectedWb ? (
              <div className="text-xs text-slate-500 flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-slate-400" />
                <span>No local .xlsx file loaded yet. All current cockpit metrics run on clearly labeled synthetic demonstration datasets.</span>
              </div>
            ) : (
              <div>
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {Object.keys(inspectedWb.sheets).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setActiveSheet(s)}
                      className={`px-2.5 py-1 text-xs rounded-md border ${
                        activeSheet === s ? 'bg-blue-700 text-white border-blue-700' : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <div className="overflow-x-auto max-h-64 border border-slate-200 dark:border-slate-800 rounded-lg">
                  {inspectedWb.sheets[activeSheet]?.length ? (
                    <table className="w-full text-[11px]">
                      <thead className="bg-slate-50 dark:bg-slate-800">
                        <tr>
                          {Object.keys(inspectedWb.sheets[activeSheet][0]).slice(0, 10).map((col) => (
                            <th key={col} className="py-1.5 px-2 text-left font-medium">{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {inspectedWb.sheets[activeSheet].map((row, idx) => (
                          <tr key={idx}>
                            {Object.keys(inspectedWb.sheets[activeSheet][0]).slice(0, 10).map((col) => (
                              <td key={col} className="py-1.5 px-2 font-mono">{String(row[col] ?? '')}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="p-4 text-xs text-slate-500">Worksheet is empty.</div>
                  )}
                </div>
              </div>
            )}
          </SectionCard>

          <SectionCard title="Excel-to-Dashboard Data Mapping" subtitle="Distinguishes Workbook-Core concepts from Proposed Frontend Cockpit workflows">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                    <th className="py-2 pr-3 font-medium">Source / Workbook</th>
                    <th className="py-2 px-3 font-medium">Worksheet / Area</th>
                    <th className="py-2 px-3 font-medium">Metrics & Concepts</th>
                    <th className="py-2 px-3 font-medium">Frontend Screens</th>
                    <th className="py-2 pl-3 font-medium">Provenance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {EXCEL_TO_DASHBOARD_MAPPING.map((m, i) => (
                    <tr key={i}>
                      <td className="py-2.5 pr-3 font-mono text-[11px]">{m.workbook}</td>
                      <td className="py-2.5 px-3 font-medium">{m.worksheet}</td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{m.workbookConcepts}</td>
                      <td className="py-2.5 px-3">{m.frontendModule}</td>
                      <td className="py-2.5 pl-3">
                        <StatusLabel status={m.provenance} tone={m.provenance === 'Workbook-Core Model' ? 'info' : 'neutral'} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </div>
      )}

      {tab === 'checklist' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <SectionCard title="35 Required Frontend Screens Checklist" subtitle="All screens implemented in this interactive prototype">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
              {REQUIRED_SCREENS_CHECKLIST.map((item) => (
                <div key={item} className="px-2.5 py-1.5 rounded bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
                  {item}
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Pending Backend / API Dependencies" subtitle="Target FastAPI / PostgreSQL / SSO endpoints required for production rollout">
            <div className="space-y-2.5 text-xs">
              {PENDING_BACKEND_DEPENDENCIES.map((d) => (
                <div key={d.area} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between font-semibold">
                    <span>{d.area}</span>
                    <StatusLabel status={d.priority} tone={d.priority === 'P0' ? 'bad' : 'warn'} />
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 mt-1">{d.dependency}</p>
                </div>
              ))}
              <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-600 dark:text-slate-300">
                <strong>Architecture Note:</strong> This live interactive prototype runs on React + TypeScript + Vite + Tailwind + Chart.js + SheetJS inside the preview sandbox so all 35 screens and KPI calculations execute interactively in-browser. Target production deployment can port the templates to FastAPI + Jinja2 if required by the BRD.
              </div>
            </div>
          </SectionCard>
        </div>
      )}
    </div>
  );
};
