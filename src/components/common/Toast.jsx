import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const styles = {
    success: {
      bg: 'bg-emerald-950 text-white border-emerald-800',
      icon: <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />,
    },
    error: {
      bg: 'bg-red-950 text-white border-red-800',
      icon: <AlertCircle className="h-4 w-4 text-red-400 shrink-0" />,
    },
    warning: {
      bg: 'bg-amber-950 text-white border-amber-800',
      icon: <AlertCircle className="h-4 w-4 text-amber-400 shrink-0" />,
    },
    info: {
      bg: 'bg-slate-900 text-white border-slate-700',
      icon: <Info className="h-4 w-4 text-sky-400 shrink-0" />,
    },
  };

  const active = styles[toast.tone] || styles.info;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 md:bottom-6">
      <div
        role="status"
        className={`pointer-events-auto flex max-w-md items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium shadow-lg ${active.bg}`}
      >
        {active.icon}
        <span>{toast.message}</span>
        <button
          type="button"
          onClick={onDismiss}
          className="ml-1 rounded-lg p-1 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Dismiss notification"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
