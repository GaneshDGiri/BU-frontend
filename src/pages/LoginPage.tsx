import React, { useState } from 'react';
import { useCockpit } from '../context/CockpitContext';
import { ROLE_METADATA } from '../sampleData/masterData';
import { RoleId } from '../types';
import { VCreaTekLogo } from '../components/VCreaTekLogo';
import { ArrowRight, ShieldCheck, Sun, Moon } from 'lucide-react';

export const LoginPage: React.FC<{ mode: 'login' | 'role-select' }> = ({ mode }) => {
  const { loginAsRole, switchRole, isAuthenticated, activeRole, theme, toggleTheme, navigate } = useCockpit();
  const [email, setEmail] = useState('arvind.k@vcreatek.example');
  const [password, setPassword] = useState('••••••••••••');
  const [selectedRole, setSelectedRole] = useState<RoleId>(activeRole);

  const roles = Object.values(ROLE_METADATA);

  const handleFormLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginAsRole(selectedRole);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="px-6 py-3.5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="bg-white px-2 py-1 rounded-lg">
            <VCreaTekLogo className="h-7" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-slate-700 dark:text-slate-200 border-l border-slate-200 dark:border-slate-700 pl-3">
            BU Profitability Cockpit
          </span>
        </div>
        <div className="flex items-center gap-3">
          {isAuthenticated && mode === 'role-select' && (
            <button
              type="button"
              onClick={() => navigate(ROLE_METADATA[activeRole].defaultScreen)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Return to Cockpit
            </button>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Enterprise Login Card */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {mode === 'role-select' ? 'Demo Role Selection' : 'Enterprise Cockpit Sign In'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Frontend UI/UX Prototype · Synthetic Demonstration Environment (No real SSO or backend authentication active).
          </p>

          <form onSubmit={handleFormLogin} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Corporate Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Password (Sample Demo Field)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Select Demonstration Role
              </label>
              <select
                value={selectedRole}
                onChange={(e) => {
                  const r = e.target.value as RoleId;
                  setSelectedRole(r);
                  setEmail(`${ROLE_METADATA[r].personaName.toLowerCase().replace(/\s+/g, '.')}@vcreatek.example`);
                }}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label} — {r.personaName}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white transition-colors"
            >
              <span>Enter Cockpit as {ROLE_METADATA[selectedRole].label}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <span>
              V1 Scope covers Profit Centre projects with bucket-level staffing, Maker-Checker financial approvals, and PMO currency masking.
            </span>
          </div>
        </div>

        {/* Right: Quick One-Click Role Cards for Senior Management Demo */}
        <div className="lg:col-span-7">
          <div className="mb-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              One-Click Role Demonstration Launchpad
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select any of the 9 enterprise personas below to inspect its dedicated dashboard, permitted navigation, and data restrictions.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {roles.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => (isAuthenticated ? switchRole(r.id) : loginAsRole(r.id))}
                className="text-left p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-600/60 dark:hover:border-blue-500/60 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                    {r.label}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                    {r.personaName}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {r.personaTitle}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed">
                    {r.scopeDescription}
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-medium text-slate-700 dark:text-slate-300">
                  <span>Open Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};
