import React, { useState } from 'react';
import { useCockpit } from '../context/CockpitContext';
import { PROFITABILITY_BUCKETS } from '../sampleData/cadreRates';
import { SampleDataNotice, SectionCard, StatusLabel } from '../components/ui';
import { Plus } from 'lucide-react';

export const RotationTrackerPage: React.FC = () => {
  const { filteredProjects, navigate } = useCockpit();

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote="V1 Scope: Rotation tracking uses profitability-bucket-level Long-Tenure FTE entered by PMs — no named employee tracking." />

      <SectionCard
        title="Bucket-Level Long-Tenure FTE & Rotation Candidates"
        subtitle="Click any project to update long-tenure FTE counts in its Staffing Plan"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                <th className="py-2 pr-3 font-medium">Project</th>
                <th className="py-2 px-3 font-medium">PM</th>
                {PROFITABILITY_BUCKETS.map((b) => (
                  <th key={b} className="py-2 px-2 font-medium text-right">{b}</th>
                ))}
                <th className="py-2 px-3 font-medium text-right">Total Long-Tenure</th>
                <th className="py-2 pl-3 font-medium">SOW Expiry</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredProjects.map((p) => {
                const buckets = p.staffing.Q4.buckets;
                const total = PROFITABILITY_BUCKETS.reduce((s, b) => s + buckets[b].longTenure, 0);
                return (
                  <tr
                    key={p.id}
                    onClick={() => navigate('staffing-plan', { projectId: p.id })}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                  >
                    <td className="py-2.5 pr-3 font-medium">{p.code} · {p.name}</td>
                    <td className="py-2.5 px-3">{p.projectManager}</td>
                    {PROFITABILITY_BUCKETS.map((b) => (
                      <td key={b} className="py-2.5 px-2 text-right font-mono">
                        {buckets[b].longTenure > 0 ? buckets[b].longTenure : '—'}
                      </td>
                    ))}
                    <td className="py-2.5 px-3 text-right font-mono font-semibold">{total} FTE</td>
                    <td className="py-2.5 pl-3">
                      <StatusLabel
                        status={p.sowExpiryDate}
                        tone={p.sowExpiryDate <= '2027-01-31' ? 'bad' : p.sowExpiryDate <= '2027-03-31' ? 'warn' : 'neutral'}
                      />
                    </td>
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

export const ActionTrackerPage: React.FC = () => {
  const { actions, filteredProjects, addActionItem, updateActionStatus } = useCockpit();
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState(filteredProjects[0]?.id ?? 'PRJ-101');
  const [lever, setLever] = useState('Gross Margin / SGM');
  const [owner, setOwner] = useState('Sneha Kulkarni');
  const [dueDate, setDueDate] = useState('2027-01-31');
  const [priority, setPriority] = useState<'High' | 'Medium' | 'Low'>('High');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const prj = filteredProjects.find((p) => p.id === projectId);
    addActionItem({
      title: title.trim(),
      projectId,
      accountId: prj?.accountId ?? 'ACC-NEX',
      lever,
      owner,
      dueDate,
      priority,
      status: 'Open',
      notes: 'Created from Action Tracker screen',
    });
    setTitle('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-5">
      <SampleDataNotice />

      <SectionCard
        title="Corrective Action Tracker"
        subtitle="Track weakest-lever remediation actions across projects and accounts"
        action={
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Action Item</span>
          </button>
        }
      >
        {showAdd && (
          <form onSubmit={handleAdd} className="mb-5 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs items-end">
            <div className="lg:col-span-2">
              <label className="block font-medium mb-1">Action Title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g. Shift 1 M FTE to A2" className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
            <div>
              <label className="block font-medium mb-1">Project</label>
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                {filteredProjects.map((p) => <option key={p.id} value={p.id}>{p.code}</option>)}
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Lever</label>
              <select value={lever} onChange={(e) => setLever(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                <option>Gross Margin / SGM</option>
                <option>HC Utilization</option>
                <option>BMI (Bucket Mix)</option>
                <option>Rate Realization</option>
                <option>Pyramid Ratio</option>
                <option>Fresher Density</option>
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Owner / Due</label>
              <div className="flex gap-1.5">
                <input value={owner} onChange={(e) => setOwner(e.target.value)} className="w-1/2 px-2 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-1/2 px-2 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
              </div>
            </div>
            <div>
              <button type="submit" className="w-full py-2 px-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-medium">
                Save Action
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                <th className="py-2 pr-3 font-medium">ID</th>
                <th className="py-2 px-3 font-medium">Action Description</th>
                <th className="py-2 px-3 font-medium">Project</th>
                <th className="py-2 px-3 font-medium">Lever</th>
                <th className="py-2 px-3 font-medium">Owner</th>
                <th className="py-2 px-3 font-medium">Due Date</th>
                <th className="py-2 px-3 font-medium">Priority</th>
                <th className="py-2 pl-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {actions.map((a) => (
                <tr key={a.id}>
                  <td className="py-2.5 pr-3 font-mono font-semibold">{a.id}</td>
                  <td className="py-2.5 px-3 font-medium">{a.title}</td>
                  <td className="py-2.5 px-3 font-mono">{a.projectId}</td>
                  <td className="py-2.5 px-3">{a.lever}</td>
                  <td className="py-2.5 px-3">{a.owner}</td>
                  <td className="py-2.5 px-3 font-mono">{a.dueDate}</td>
                  <td className="py-2.5 px-3">
                    <StatusLabel status={a.priority} tone={a.priority === 'High' ? 'bad' : 'neutral'} />
                  </td>
                  <td className="py-2.5 pl-3">
                    <select
                      value={a.status}
                      onChange={(e) => updateActionStatus(a.id, e.target.value as typeof a.status)}
                      className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                    >
                      <option value="Open">Open</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Overdue">Overdue</option>
                      <option value="Completed">Completed</option>
                    </select>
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
