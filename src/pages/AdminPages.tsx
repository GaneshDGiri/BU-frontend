import React, { useState } from 'react';
import { useCockpit } from '../context/CockpitContext';
import { PROFITABILITY_BUCKETS } from '../sampleData/cadreRates';
import {
  PERMISSION_MODULES,
  ROLE_PERMISSION_MATRIX,
} from '../sampleData/governance';
import { ENGAGEMENT_TYPES, ROLE_METADATA } from '../sampleData/masterData';
import { SampleDataNotice, SectionCard, StatusLabel } from '../components/ui';
import { KPIPolicyConfig, RoleId } from '../types';
import { KeyRound, Plus, Search } from 'lucide-react';

export const UserManagementPage: React.FC = () => {
  const { users, addUser, toggleUserActive, updateUserRole, showToast } = useCockpit();
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<RoleId>('PROJECT_MANAGER');
  const [scopeLabel, setScopeLabel] = useState('Assigned Profit Centre Projects');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    addUser({ name: name.trim(), email: email.trim(), role, scopeLabel, active: true });
    setName('');
    setEmail('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote="Demo User & RBAC Management · Role/Scope changes follow BU/Delivery Head governance" />

      <SectionCard
        title="User Management"
        subtitle="Add users, assign roles & data scopes, activate/deactivate, or trigger sample password reset"
        action={
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add User</span>
          </button>
        }
      >
        {showAdd && (
          <form onSubmit={handleCreate} className="mb-5 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs items-end">
            <div>
              <label className="block font-medium mb-1">Full Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g.Kavya Rao" className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
            <div>
              <label className="block font-medium mb-1">Corporate Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="kavya.r@vcreatek.example" className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
            <div>
              <label className="block font-medium mb-1">Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value as RoleId)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                {(Object.keys(ROLE_METADATA) as RoleId[]).map((r) => (
                  <option key={r} value={r}>{ROLE_METADATA[r].label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Data Scope</label>
              <input value={scopeLabel} onChange={(e) => setScopeLabel(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
            <div>
              <button type="submit" className="w-full py-2 px-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-medium">
                Create User
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                <th className="py-2 pr-3 font-medium">User</th>
                <th className="py-2 px-3 font-medium">Role</th>
                <th className="py-2 px-3 font-medium">Assigned Data Scope</th>
                <th className="py-2 px-3 font-medium">Last Login</th>
                <th className="py-2 px-3 font-medium">Status</th>
                <th className="py-2 pl-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 pr-3">
                    <div className="font-semibold">{u.name}</div>
                    <div className="text-[11px] text-slate-500">{u.email}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <select
                      value={u.role}
                      onChange={(e) => updateUserRole(u.id, e.target.value as RoleId, u.scopeLabel)}
                      className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                    >
                      {(Object.keys(ROLE_METADATA) as RoleId[]).map((r) => (
                        <option key={r} value={r}>{ROLE_METADATA[r].label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{u.scopeLabel}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">{u.lastLogin}</td>
                  <td className="py-2.5 px-3">
                    <StatusLabel status={u.active ? 'Active' : 'Inactive'} tone={u.active ? 'good' : 'neutral'} />
                  </td>
                  <td className="py-2.5 pl-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleUserActive(u.id)}
                      className="text-blue-700 dark:text-blue-400 hover:underline font-medium"
                    >
                      {u.active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => showToast(`Password reset link dispatched to ${u.email} (Sample Action)`, 'info')}
                      className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:underline"
                    >
                      <KeyRound className="w-3 h-3" />
                      <span>Reset PW</span>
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

export const RolePermissionsPage: React.FC = () => {
  const roles = Object.keys(ROLE_METADATA) as RoleId[];

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote="9-Role RBAC Permission Matrix (View, Create, Edit, Approve, Export, Administer)" />

      <SectionCard
        title="Role & Permission Matrix"
        subtitle="Enforced across navigation, KPI cards, drill-downs, what-if saving, and exports"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-[11px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                <th className="py-2 pr-3 font-medium">Module / Capability</th>
                {roles.map((r) => (
                  <th key={r} className="py-2 px-2 font-medium text-center whitespace-nowrap">
                    {ROLE_METADATA[r].shortLabel}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {PERMISSION_MODULES.map((mod) => (
                <tr key={mod}>
                  <td className="py-2.5 pr-3 font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                    {mod}
                  </td>
                  {roles.map((r) => {
                    const perms = ROLE_PERMISSION_MATRIX[r][mod];
                    return (
                      <td key={r} className="py-2.5 px-2 text-center">
                        {perms.length === 0 ? (
                          <span className="text-slate-300 dark:text-slate-700">—</span>
                        ) : (
                          <span className="inline-block px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-300 font-mono">
                            {perms.map((p) => p[0]).join('/')}
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 text-[11px] text-slate-500">
          Legend: <strong className="font-mono">V</strong> = View · <strong className="font-mono">C</strong> = Create · <strong className="font-mono">E</strong> = Edit · <strong className="font-mono">A</strong> = Approve / Administer · <strong className="font-mono">E(xport)</strong> = Export
        </div>
      </SectionCard>
    </div>
  );
};

export const MasterDataPage: React.FC = () => {
  const { accounts, setAccounts, programs, sbus, rateCards, showToast, appendAuditLog } = useCockpit();
  const [tab, setTab] = useState<'accounts' | 'sbus' | 'programs' | 'cadre'>('accounts');
  const [accName, setAccName] = useState('');
  const [accGroup, setAccGroup] = useState('BFSI');
  const [accRegion, setAccRegion] = useState('North America');
  const [accKam, setAccKam] = useState('Ananya Chatterjee');

  const handleAddAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accName.trim()) return;
    const id = `ACC-${Math.floor(100 + Math.random() * 899)}`;
    setAccounts((prev) => [
      ...prev,
      { id, name: accName.trim(), customerGroup: accGroup, region: accRegion, sbuId: 'SBU-DE', kam: accKam, targetSgmPct: 42 },
    ]);
    appendAuditLog('Added Master Account', 'Master Data Management', '-', accName.trim());
    showToast(`Added account ${accName.trim()}`, 'success');
    setAccName('');
  };

  return (
    <div className="space-y-5">
      <SampleDataNotice />

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['accounts', 'Accounts, Groups, Regions & KAMs'],
            ['sbus', 'SBUs & Engagement Types'],
            ['programs', 'Programs'],
            ['cadre', 'Cadre & Profitability Bucket Mapping'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border ${
              tab === id
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'accounts' && (
        <SectionCard title="Customer Groups, Regions, Accounts & KAMs" subtitle="Master entities mapped to Profit Centre projects">
          <form onSubmit={handleAddAccount} className="mb-4 grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs items-end">
            <div className="sm:col-span-2">
              <label className="block font-medium mb-1">New Account Name</label>
              <input value={accName} onChange={(e) => setAccName(e.target.value)} placeholder="e.g. Meridian BioTech" className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
            <div>
              <label className="block font-medium mb-1">Customer Group</label>
              <input value={accGroup} onChange={(e) => setAccGroup(e.target.value)} className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
            <div>
              <label className="block font-medium mb-1">Region</label>
              <select value={accRegion} onChange={(e) => setAccRegion(e.target.value)} className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                <option>North America</option>
                <option>Europe</option>
                <option>APAC</option>
              </select>
            </div>
            <button type="submit" className="py-1.5 px-3 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-medium">
              Add Account
            </button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                  <th className="py-2 pr-3 font-medium">ID</th>
                  <th className="py-2 px-3 font-medium">Account</th>
                  <th className="py-2 px-3 font-medium">Customer Group</th>
                  <th className="py-2 px-3 font-medium">Region</th>
                  <th className="py-2 px-3 font-medium">KAM</th>
                  <th className="py-2 pl-3 font-medium text-right">Target SGM</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {accounts.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2 pr-3 font-mono">{a.id}</td>
                    <td className="py-2 px-3 font-medium">{a.name}</td>
                    <td className="py-2 px-3">{a.customerGroup}</td>
                    <td className="py-2 px-3">{a.region}</td>
                    <td className="py-2 px-3">{a.kam}</td>
                    <td className="py-2 pl-3 text-right font-mono">{a.targetSgmPct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {tab === 'sbus' && (
        <SectionCard title="SBUs & Engagement Types" subtitle="Active Business Units and commercial engagement models">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
            <div>
              <h3 className="font-semibold mb-2">Strategic Business Units</h3>
              <div className="space-y-2">
                {sbus.map((s) => (
                  <div key={s.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex justify-between">
                    <div>
                      <div className="font-semibold">{s.name}</div>
                      <div className="text-slate-500">Head: {s.head}</div>
                    </div>
                    <span className="font-mono">Target SGM {s.targetSgmPct}%</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Supported Engagement Types (V1)</h3>
              <div className="space-y-2">
                {ENGAGEMENT_TYPES.map((t) => (
                  <div key={t} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 font-medium">
                    {t}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionCard>
      )}

      {tab === 'programs' && (
        <SectionCard title="Programs Master" subtitle="Programs linked to Accounts and Program Managers">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                  <th className="py-2 pr-3 font-medium">Program ID</th>
                  <th className="py-2 px-3 font-medium">Program Name</th>
                  <th className="py-2 px-3 font-medium">Account</th>
                  <th className="py-2 pl-3 font-medium">Program Manager</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {programs.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2 pr-3 font-mono">{p.id}</td>
                    <td className="py-2 px-3 font-medium">{p.name}</td>
                    <td className="py-2 px-3">{accounts.find((a) => a.id === p.accountId)?.name}</td>
                    <td className="py-2 pl-3">{p.programManager}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {tab === 'cadre' && (
        <SectionCard title="Cadre Mapping" subtitle="Band, Cadre, Role Mapping, Grade Code, Experience Range, and Profitability Bucket">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                  <th className="py-2 pr-3 font-medium">Bucket</th>
                  <th className="py-2 px-3 font-medium">Band</th>
                  <th className="py-2 px-3 font-medium">Cadre</th>
                  <th className="py-2 px-3 font-medium">Role Mapping</th>
                  <th className="py-2 px-3 font-medium">Grade Code</th>
                  <th className="py-2 pl-3 font-medium">Experience Range</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rateCards.map((c) => (
                  <tr key={c.bucket}>
                    <td className="py-2 pr-3 font-mono font-semibold">{c.bucket}</td>
                    <td className="py-2 px-3">{c.band}</td>
                    <td className="py-2 px-3 font-medium">{c.cadre}</td>
                    <td className="py-2 px-3">{c.roleMapping}</td>
                    <td className="py-2 px-3 font-mono">{c.gradeCode}</td>
                    <td className="py-2 pl-3">{c.experienceRange}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}
    </div>
  );
};

export const KpiSettingsPage: React.FC = () => {
  const { policy, updatePolicy } = useCockpit();
  const [draft, setDraft] = useState<KPIPolicyConfig>(structuredClone(policy));

  const mixSum = PROFITABILITY_BUCKETS.reduce((s, b) => s + (draft.targetTeamMix[b] || 0), 0);
  const weightSum =
    draft.healthWeights.sgm +
    draft.healthWeights.hcUtil +
    draft.healthWeights.bmi +
    draft.healthWeights.rateRealization +
    draft.healthWeights.pyramid +
    draft.healthWeights.fresherDensity;

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote={`Active Policy ${policy.version} · Effective ${policy.effectiveDate}`} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="KPI Targets & Margin Gate Policy" subtitle="Updates propagate immediately to all cockpit dashboards">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-medium mb-1">Target SGM (%)</label>
              <input type="number" step="0.5" value={draft.targetSgmPct} onChange={(e) => setDraft({ ...draft, targetSgmPct: Number(e.target.value) })} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
            <div>
              <label className="block font-medium mb-1">Margin Gate Floor (%)</label>
              <input type="number" step="0.5" value={draft.marginGateFloorPct} onChange={(e) => setDraft({ ...draft, marginGateFloorPct: Number(e.target.value) })} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
            <div>
              <label className="block font-medium mb-1">Target HC Utilization (%)</label>
              <input type="number" step="0.5" value={draft.targetHcUtilizationPct} onChange={(e) => setDraft({ ...draft, targetHcUtilizationPct: Number(e.target.value) })} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
            <div>
              <label className="block font-medium mb-1">Target Rate Realization (%)</label>
              <input type="number" step="0.5" value={draft.targetRateRealizationPct} onChange={(e) => setDraft({ ...draft, targetRateRealizationPct: Number(e.target.value) })} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
            <div>
              <label className="block font-medium mb-1">Target BMI</label>
              <input type="number" step="0.05" value={draft.targetBmi} onChange={(e) => setDraft({ ...draft, targetBmi: Number(e.target.value) })} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
            <div>
              <label className="block font-medium mb-1">Target Pyramid Ratio</label>
              <input type="number" step="0.1" value={draft.targetPyramidRatio} onChange={(e) => setDraft({ ...draft, targetPyramidRatio: Number(e.target.value) })} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
          </div>

          <h3 className="text-xs font-semibold mt-5 mb-2">
            Health Score Lever Weights (Total: <span className="font-mono">{weightSum}%</span>)
          </h3>
          <div className="grid grid-cols-3 gap-2.5 text-xs">
            {(
              [
                ['sgm', 'SGM %'],
                ['hcUtil', 'HC Util'],
                ['bmi', 'BMI'],
                ['rateRealization', 'Rate Realiz.'],
                ['pyramid', 'Pyramid'],
                ['fresherDensity', 'Fresher'],
              ] as const
            ).map(([k, lbl]) => (
              <div key={k}>
                <label className="block text-[11px] text-slate-500 mb-0.5">{lbl}</label>
                <input
                  type="number"
                  value={draft.healthWeights[k]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      healthWeights: { ...draft.healthWeights, [k]: Number(e.target.value) },
                    })
                  }
                  className="w-full px-2.5 py-1.5 font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Target Team Mix & RAG Thresholds"
          subtitle="Target Team Mix across profitability buckets C–X must sum to exactly 100%"
        >
          <div className="grid grid-cols-4 gap-2.5 text-xs mb-3">
            {PROFITABILITY_BUCKETS.map((b) => (
              <div key={b}>
                <label className="block font-mono text-slate-500 mb-0.5">{b} (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={draft.targetTeamMix[b]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      targetTeamMix: { ...draft.targetTeamMix, [b]: Number(e.target.value) },
                    })
                  }
                  className="w-full px-2.5 py-1.5 font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            ))}
          </div>
          <div className={`text-xs font-mono mb-4 ${Math.abs(mixSum - 100) < 0.01 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600'}`}>
            Target Team Mix Total: {mixSum.toFixed(1)}% {Math.abs(mixSum - 100) < 0.01 ? '(Valid 100%)' : '(Must equal 100%)'}
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs mb-5">
            <div>
              <label className="block font-medium mb-1">On Track ≥</label>
              <input type="number" value={draft.ragThresholds.onTrack} onChange={(e) => setDraft({ ...draft, ragThresholds: { ...draft.ragThresholds, onTrack: Number(e.target.value) } })} className="w-full px-2.5 py-1.5 font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
            <div>
              <label className="block font-medium mb-1">Watch ≥</label>
              <input type="number" value={draft.ragThresholds.watch} onChange={(e) => setDraft({ ...draft, ragThresholds: { ...draft.ragThresholds, watch: Number(e.target.value) } })} className="w-full px-2.5 py-1.5 font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
            <div>
              <label className="block font-medium mb-1">At Risk ≥</label>
              <input type="number" value={draft.ragThresholds.atRisk} onChange={(e) => setDraft({ ...draft, ragThresholds: { ...draft.ragThresholds, atRisk: Number(e.target.value) } })} className="w-full px-2.5 py-1.5 font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
          </div>

          <button
            type="button"
            disabled={Math.abs(mixSum - 100) >= 0.01}
            onClick={() => updatePolicy(draft)}
            className="w-full py-2 px-4 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium disabled:opacity-40"
          >
            Save KPI & Policy Configuration
          </button>
        </SectionCard>
      </div>
    </div>
  );
};

export const CalendarSettingsPage: React.FC = () => {
  const { policy, updatePolicy } = useCockpit();
  const [draft, setDraft] = useState<KPIPolicyConfig>(structuredClone(policy));
  const [hDate, setHDate] = useState('2027-01-26');
  const [hName, setHName] = useState('');
  const [hRegion, setHRegion] = useState('India / APAC');

  const addHoliday = () => {
    if (!hName.trim()) return;
    const next = {
      ...draft,
      holidays: [...draft.holidays, { id: `H-${Date.now()}`, date: hDate, name: hName.trim(), region: hRegion }],
    };
    setDraft(next);
    updatePolicy(next);
    setHName('');
  };

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote={`Default quarterly hours basis: ${policy.hoursPerFteQuarter} hrs / FTE`} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Working Hours & Fiscal Calendar" subtitle="Configures hours basis used in Direct Cost & Rate Card realization">
          <div className="grid grid-cols-2 gap-3 text-xs mb-4">
            <div>
              <label className="block font-medium mb-1">Working Days / Month</label>
              <input type="number" step="0.01" value={draft.workingDaysPerMonth} onChange={(e) => setDraft({ ...draft, workingDaysPerMonth: Number(e.target.value) })} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
            <div>
              <label className="block font-medium mb-1">Hours / Day</label>
              <input type="number" step="0.5" value={draft.hoursPerDay} onChange={(e) => setDraft({ ...draft, hoursPerDay: Number(e.target.value) })} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
            <div>
              <label className="block font-medium mb-1">Hours / FTE / Quarter</label>
              <input type="number" value={draft.hoursPerFteQuarter} onChange={(e) => setDraft({ ...draft, hoursPerFteQuarter: Number(e.target.value) })} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
            <div>
              <label className="block font-medium mb-1">Effective Date</label>
              <input type="date" value={draft.effectiveDate} onChange={(e) => setDraft({ ...draft, effectiveDate: e.target.value })} className="w-full px-3 py-2 font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            </div>
          </div>
          <button
            type="button"
            onClick={() => updatePolicy(draft)}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white"
          >
            Save Calendar Basis
          </button>
        </SectionCard>

        <SectionCard title="Holiday Calendar" subtitle="Regional holidays for delivery capacity planning">
          <div className="flex gap-2 mb-3 text-xs">
            <input type="date" value={hDate} onChange={(e) => setHDate(e.target.value)} className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            <input value={hName} onChange={(e) => setHName(e.target.value)} placeholder="Holiday name" className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
            <select value={hRegion} onChange={(e) => setHRegion(e.target.value)} className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
              <option>India / APAC</option>
              <option>North America</option>
              <option>Europe</option>
              <option>Global</option>
            </select>
            <button type="button" onClick={addHoliday} className="px-3 py-1.5 rounded-lg bg-blue-700 text-white font-medium">
              Add
            </button>
          </div>
          <div className="space-y-1.5 text-xs">
            {draft.holidays.map((h) => (
              <div key={h.id} className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="font-medium">{h.name}</span>
                <span className="font-mono text-slate-500">{h.date} · {h.region}</span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
};

export const AuditLogPage: React.FC = () => {
  const { auditLog } = useCockpit();
  const [search, setSearch] = useState('');

  const rows = auditLog.filter((l) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      l.user.toLowerCase().includes(q) ||
      l.action.toLowerCase().includes(q) ||
      l.module.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <SampleDataNotice extraNote="Tracks before/after changes, effective dates, and versions across the demo session" />

      <SectionCard
        title="System Audit Log"
        subtitle="All configuration, approval, staffing, and user changes are recorded below"
        action={
          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by user, action, module..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-left">
                <th className="py-2 pr-3 font-medium">Timestamp</th>
                <th className="py-2 px-3 font-medium">User / Role</th>
                <th className="py-2 px-3 font-medium">Action</th>
                <th className="py-2 px-3 font-medium">Module</th>
                <th className="py-2 px-3 font-medium">Previous Value</th>
                <th className="py-2 px-3 font-medium">Updated Value</th>
                <th className="py-2 pl-3 font-medium">Eff. Date / Ver</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((l) => (
                <tr key={l.id}>
                  <td className="py-2.5 pr-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">{l.timestamp}</td>
                  <td className="py-2.5 px-3">
                    <div className="font-medium">{l.user}</div>
                    <div className="text-[11px] text-slate-500">{l.role}</div>
                  </td>
                  <td className="py-2.5 px-3 font-medium">{l.action}</td>
                  <td className="py-2.5 px-3">{l.module}</td>
                  <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">{l.previousValue}</td>
                  <td className="py-2.5 px-3 font-mono text-[11px]">{l.updatedValue}</td>
                  <td className="py-2.5 pl-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">{l.effectiveDate} ({l.version})</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
};
