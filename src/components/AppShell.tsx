import React, { useState } from 'react';
import { useCockpit } from '../context/CockpitContext';
import { NAV_ITEMS, SCREEN_TITLES } from '../config/navigation';
import { ROLE_METADATA } from '../sampleData/masterData';
import { PeriodFilter, RoleId } from '../types';
import { GlobalFilterBar } from './GlobalFilterBar';
import { VCreaTekLogo } from './VCreaTekLogo';
import {
  Bell,
  Filter,
  LogOut,
  Menu,
  Moon,
  Sun,
  X,
  ChevronDown,
  ShieldAlert,
} from 'lucide-react';

const PERIODS: PeriodFilter[] = ['Q1', 'Q2', 'Q3', 'Q4', 'YTD'];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeRole,
    switchRole,
    currentScreen,
    navigate,
    theme,
    toggleTheme,
    filters,
    setFilters,
    notifications,
    markAllNotificationsRead,
    logout,
    toast,
    dismissToast,
  } = useCockpit();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(true);
  const [notifOpen, setNotifOpen] = useState(false);

  const roleMeta = ROLE_METADATA[activeRole];
  const screenMeta = SCREEN_TITLES[currentScreen] ?? {
    title: 'VCreaTek Cockpit',
    breadcrumb: 'Cockpit',
  };

  const permittedItems = NAV_ITEMS.filter((item) => item.allowedRoles.includes(activeRole));
  const groups = Array.from(new Set(permittedItems.map((i) => i.group)));
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Dark Navy Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#0B1736] text-slate-100 flex flex-col border-r border-slate-800/80 transition-transform duration-200 lg:static lg:translate-x-0 shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => navigate(roleMeta.defaultScreen)}
            className="flex items-center gap-2.5 text-left min-w-0"
          >
            <div className="bg-white px-2 py-1 rounded-md shrink-0">
              <VCreaTekLogo compact />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold tracking-tight text-slate-200 leading-tight truncate">
                BU Profitability
              </div>
              <div className="text-[10px] text-slate-400 leading-tight truncate">
                Cockpit
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {groups.map((group) => (
            <div key={group}>
              <div className="px-2.5 mb-1.5 text-[11px] font-semibold text-slate-400 tracking-wide">
                {group}
              </div>
              <nav className="space-y-0.5">
                {permittedItems
                  .filter((i) => i.group === group)
                  .map((item) => {
                    const Icon = item.icon;
                    const active = currentScreen === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          navigate(item.id);
                          setSidebarOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors text-left ${
                          active
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
              </nav>
            </div>
          ))}
        </div>

        {/* Role & Scope Summary Footer */}
        <div className="p-3 border-t border-white/10 bg-black/20 text-xs">
          <div className="font-medium text-white truncate">{roleMeta.personaName}</div>
          <div className="text-slate-400 text-[11px] truncate mt-0.5">
            {roleMeta.label} · {roleMeta.hideFinancialAmounts ? 'Currency Masked' : 'Profit Centre V1'}
          </div>
          <button
            type="button"
            onClick={() => navigate('role-select')}
            className="mt-2 w-full py-1.5 px-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-100 text-[11px] font-medium text-center transition-colors"
          >
            Switch Demo Role
          </button>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 lg:px-6 py-3 no-print">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
                aria-label="Open navigation"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {screenMeta.breadcrumb}
                </div>
                <h1 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {screenMeta.title}
                </h1>
              </div>
            </div>

            {/* Controls: FY, Quarter, Role Switcher, Theme, Notifications, Logout */}
            <div className="flex flex-wrap items-center gap-2">
              {/* FY Selector */}
              <select
                aria-label="Financial Year"
                value={filters.fy}
                onChange={(e) => setFilters((f) => ({ ...f, fy: e.target.value }))}
                className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
              >
                <option value="FY2025-26">FY 2025-26</option>
                <option value="FY2026-27">FY 2026-27</option>
              </select>

              {/* Quarter Selector */}
              <div className="flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                {PERIODS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, period: p }))}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      filters.period === p
                        ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              {/* Filter Bar Toggle */}
              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap ${
                  showFilters
                    ? 'border-blue-600/40 bg-blue-50 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Filter className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Filters</span>
              </button>

              {/* Quick Demo Role Selector */}
              <div className="relative">
                <select
                  aria-label="Demo Role Switcher"
                  value={activeRole}
                  onChange={(e) => switchRole(e.target.value as RoleId)}
                  className="appearance-none pl-2.5 pr-7 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 cursor-pointer"
                >
                  {(Object.keys(ROLE_METADATA) as RoleId[]).map((r) => (
                    <option key={r} value={r}>
                      Role: {ROLE_METADATA[r].label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
              </div>

              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[10px] font-mono flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg p-3 z-50">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200 dark:border-slate-800">
                      <span className="text-xs font-semibold">Notifications (Demo)</span>
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] text-blue-700 dark:text-blue-400 hover:underline"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            if (n.targetScreen) {
                              const allowed = NAV_ITEMS.find((i) => i.id === n.targetScreen)?.allowedRoles.includes(activeRole);
                              if (allowed) navigate(n.targetScreen);
                            }
                            setNotifOpen(false);
                          }}
                          className="w-full text-left p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className={`text-xs font-medium ${n.read ? 'text-slate-600 dark:text-slate-400' : 'text-slate-900 dark:text-slate-100'}`}>
                              {n.title}
                            </span>
                            <span className="text-[10px] text-slate-400 whitespace-nowrap">{n.time}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{n.detail}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                aria-label="Toggle light or dark theme"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* Logout */}
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                title="Sign out to Login / Demo Role Selection"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Workspace Viewport */}
        <main className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">
          {/* Role Data Restriction Notice for PMO / KAM */}
          {activeRole === 'PMO' && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 flex items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>
                <strong>PMO Governance View Active:</strong> All financial currency amounts (Revenue, Direct Cost, Gross Margin, Cost Ceiling, Revenue/FTE, GM/FTE) are strictly hidden per BRD access rules.
              </span>
            </div>
          )}

          {showFilters && <GlobalFilterBar />}

          {children}
        </main>
      </div>

      {/* Non-blocking Toast Feedback */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 dark:bg-slate-800 text-white border border-slate-700 rounded-xl px-4 py-3 shadow-xl flex items-start justify-between gap-3 text-xs">
          <span>{toast.message}</span>
          <button type="button" onClick={dismissToast} className="text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
