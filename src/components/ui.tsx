import React from 'react';
import { RAGStatus } from '../types';
import { LucideIcon, AlertTriangle, CheckCircle2, Clock, XCircle } from 'lucide-react';

export const SectionCard: React.FC<{
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, action, children, className = '' }) => (
  <section
    className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 ${className}`}
  >
    {(title || action) && (
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          {title && (
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    )}
    {children}
  </section>
);

export const KpiCard: React.FC<{
  label: string;
  value: string;
  subtext?: string;
  icon?: LucideIcon;
  tone?: 'neutral' | 'good' | 'warn' | 'bad';
  onClick?: () => void;
}> = ({ label, value, subtext, icon: Icon, tone = 'neutral', onClick }) => {
  const toneClasses = {
    neutral: 'text-slate-900 dark:text-slate-100',
    good: 'text-emerald-700 dark:text-emerald-400',
    warn: 'text-amber-700 dark:text-amber-400',
    bad: 'text-rose-700 dark:text-rose-400',
  }[tone];

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`text-left w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 transition-colors ${
        onClick ? 'hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer' : ''
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
          {label}
        </span>
        {Icon && <Icon className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />}
      </div>
      <div className={`text-2xl font-semibold tracking-tight tabular-nums font-mono ${toneClasses}`}>
        {value}
      </div>
      {subtext && (
        <div className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 truncate">
          {subtext}
        </div>
      )}
    </Tag>
  );
};

export const RagBadge: React.FC<{ status: RAGStatus; score?: number }> = ({ status, score }) => {
  const config: Record<RAGStatus, { classes: string; icon: LucideIcon }> = {
    'On Track': {
      classes:
        'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
      icon: CheckCircle2,
    },
    Watch: {
      classes:
        'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
      icon: Clock,
    },
    'At Risk': {
      classes:
        'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800/60',
      icon: AlertTriangle,
    },
    Critical: {
      classes:
        'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
      icon: XCircle,
    },
  };
  const { classes, icon: Icon } = config[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-md border whitespace-nowrap ${classes}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{status}</span>
      {typeof score === 'number' && (
        <span className="font-mono tabular-nums">({Math.round(score)})</span>
      )}
    </span>
  );
};

export const StatusLabel: React.FC<{
  status: string;
  tone?: 'neutral' | 'good' | 'warn' | 'bad' | 'info';
}> = ({ status, tone = 'neutral' }) => {
  const styles = {
    neutral: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    good: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60',
    warn: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60',
    bad: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60',
    info: 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60',
  }[tone];

  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-md border whitespace-nowrap ${styles}`}>
      {status}
    </span>
  );
};

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-8 text-center">
    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const SampleDataNotice: React.FC<{ extraNote?: string }> = ({ extraNote }) => (
  <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
    <div>
      <span className="font-semibold text-slate-800 dark:text-slate-100">Sample / Demonstration Data</span>
      <span className="mx-2 text-slate-400">·</span>
      <span>
        Preloaded with synthetic Profit Centre records (V1 scope). Upload{' '}
        <span className="font-mono">VCK_BU_Profitability_Model_V2.0_SYNTHETIC.xlsx</span> or{' '}
        <span className="font-mono">SBU_V2.0</span> in Revenue Upload / Reports to inspect live workbook sheets.
      </span>
      {extraNote && <span className="ml-2 text-blue-700 dark:text-blue-400 font-medium">{extraNote}</span>}
    </div>
  </div>
);

export const ConfirmModal: React.FC<{
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  confirmTone?: 'primary' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
  children?: React.ReactNode;
}> = ({
  open,
  title,
  description,
  confirmLabel,
  confirmTone = 'primary',
  onConfirm,
  onCancel,
  children,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xl">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">{description}</p>
        {children && <div className="mt-4">{children}</div>}
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 text-xs font-medium rounded-lg text-white whitespace-nowrap ${
              confirmTone === 'danger'
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-blue-700 hover:bg-blue-800'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
