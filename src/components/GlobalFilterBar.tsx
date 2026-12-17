import React from 'react';
import { useCockpit } from '../context/CockpitContext';
import { RotateCcw } from 'lucide-react';

export const GlobalFilterBar: React.FC = () => {
  const {
    filters,
    setFilters,
    clearFilters,
    sbus,
    scopedAccounts,
    programs,
    scopedProjects,
  } = useCockpit();

  const customerGroups = Array.from(new Set(scopedProjects.map((p) => p.customerGroup)));
  const regions = Array.from(new Set(scopedProjects.map((p) => p.region)));
  const kams = Array.from(new Set(scopedProjects.map((p) => p.kam)));

  const selectClass =
    'w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/30';

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 mb-5 no-print">
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 items-end">
        <div>
          <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            Customer Group
          </label>
          <select
            value={filters.customerGroup}
            onChange={(e) => setFilters((f) => ({ ...f, customerGroup: e.target.value }))}
            className={selectClass}
          >
            <option value="ALL">All Groups</option>
            {customerGroups.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            Region
          </label>
          <select
            value={filters.region}
            onChange={(e) => setFilters((f) => ({ ...f, region: e.target.value }))}
            className={selectClass}
          >
            <option value="ALL">All Regions</option>
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            SBU
          </label>
          <select
            value={filters.sbuId}
            onChange={(e) => setFilters((f) => ({ ...f, sbuId: e.target.value }))}
            className={selectClass}
          >
            <option value="ALL">All SBUs</option>
            {sbus.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            Account
          </label>
          <select
            value={filters.accountId}
            onChange={(e) => setFilters((f) => ({ ...f, accountId: e.target.value }))}
            className={selectClass}
          >
            <option value="ALL">All Accounts</option>
            {scopedAccounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            KAM
          </label>
          <select
            value={filters.kam}
            onChange={(e) => setFilters((f) => ({ ...f, kam: e.target.value }))}
            className={selectClass}
          >
            <option value="ALL">All KAMs</option>
            {kams.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            Program
          </label>
          <select
            value={filters.programId}
            onChange={(e) => setFilters((f) => ({ ...f, programId: e.target.value }))}
            className={selectClass}
          >
            <option value="ALL">All Programs</option>
            {programs.map((prg) => (
              <option key={prg.id} value={prg.id}>
                {prg.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            Project
          </label>
          <select
            value={filters.projectId}
            onChange={(e) => setFilters((f) => ({ ...f, projectId: e.target.value }))}
            className={selectClass}
          >
            <option value="ALL">All Projects</option>
            {scopedProjects.map((prj) => (
              <option key={prj.id} value={prj.id}>
                {prj.code} · {prj.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <button
            type="button"
            onClick={clearFilters}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </button>
        </div>
      </div>
    </div>
  );
};
