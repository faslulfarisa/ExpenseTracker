import React from 'react';
import { AlertTriangle, ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react';
import { formatINR } from '../../utils/formatters';

export default function BalanceCard({
  currentBalance,
  openingBalance,
  totalReceipts,
  totalPayments,
  isNegative,
  onAddReceipt,
  onAddPayment,
}) {
  return (
    <section
      aria-label="Current balance overview"
      className={`relative overflow-hidden rounded-3xl p-5 text-white shadow-lg sm:p-6 ${
        isNegative
          ? 'bg-gradient-to-br from-rose-700 via-red-600 to-orange-600 shadow-red-600/20'
          : 'bg-gradient-to-br from-indigo-700 via-indigo-600 to-sky-600 shadow-indigo-600/20'
      }`}
    >
      {/* Subtle decorative orbs */}
      <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-sky-300/10 blur-2xl" />

      <div className="relative flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-white/80">
              <Wallet className="h-4 w-4" />
              <span>Current Balance</span>
            </div>
            <p className="tabular-nums mt-1.5 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {formatINR(currentBalance)}
            </p>
            <p className="mt-1 text-xs text-white/80">
              Opening {formatINR(openingBalance)} + Receipts {formatINR(totalReceipts)} − Payments{' '}
              {formatINR(totalPayments)}
            </p>
          </div>

          {isNegative && (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/30 backdrop-blur-xs">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Negative Balance</span>
            </div>
          )}
        </div>

        {isNegative && (
          <div className="flex items-start gap-2 rounded-2xl bg-black/20 px-3.5 py-2.5 text-xs leading-relaxed text-white/95">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-200" />
            <span>
              Your payments exceed available funds by{' '}
              <strong className="tabular-nums">{formatINR(Math.abs(currentBalance))}</strong>. Add a
              receipt or update your opening budget in Settings.
            </span>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onAddReceipt}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-400 active:scale-[0.98]"
          >
            <ArrowDownLeft className="h-4 w-4" />
            <span>Add Receipt</span>
          </button>
          <button
            type="button"
            onClick={onAddPayment}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition-all hover:bg-slate-100 active:scale-[0.98]"
          >
            <ArrowUpRight className="h-4 w-4 text-rose-600" />
            <span>Add Payment</span>
          </button>
        </div>
      </div>
    </section>
  );
}
