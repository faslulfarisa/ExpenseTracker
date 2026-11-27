import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, Landmark, Pencil } from 'lucide-react';
import { formatINR } from '../../utils/formatters';

export function ReceiptSummaryCard({ totalReceipts, count = 0 }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Total Receipts
        </span>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <ArrowDownLeft className="h-4 w-4" />
        </span>
      </div>
      <p className="tabular-nums mt-2 text-2xl font-bold text-emerald-600">
        {formatINR(totalReceipts)}
      </p>
      <p className="mt-1 text-xs text-slate-500">
        {count} {count === 1 ? 'receipt' : 'receipts'} recorded
      </p>
    </div>
  );
}

export function PaymentSummaryCard({ totalPayments, count = 0 }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Total Payments
        </span>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
      <p className="tabular-nums mt-2 text-2xl font-bold text-rose-600">
        {formatINR(totalPayments)}
      </p>
      <p className="mt-1 text-xs text-slate-500">
        {count} {count === 1 ? 'payment' : 'payments'} recorded
      </p>
    </div>
  );
}

export function OpeningBalanceCard({ openingBalance }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Opening Balance
        </span>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Landmark className="h-4 w-4" />
        </span>
      </div>
      <p className="tabular-nums mt-2 text-2xl font-bold text-slate-900">
        {formatINR(openingBalance)}
      </p>
      <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
        <span>Initial trip budget</span>
        <Link
          to="/settings"
          className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700"
        >
          <Pencil className="h-3 w-3" />
          <span>Edit</span>
        </Link>
      </div>
    </div>
  );
}
