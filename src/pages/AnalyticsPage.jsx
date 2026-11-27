import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  Flame,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useExpense } from '../context/ExpenseContext';
import {
  calculateAnalytics,
  filterTransactions,
  getDateRangeForPreset,
} from '../utils/calculations';
import { formatDateDisplay, formatINR, getTodayISO } from '../utils/formatters';
import { DailyTrendChart } from '../components/charts/ExpenseChart';
import { CategoryChart, PaymentMethodChart } from '../components/charts/CategoryChart';

const DATE_PRESETS = [
  { id: 'all', label: 'All Dates' },
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
  { id: 'custom', label: 'Custom Range' },
];

export default function AnalyticsPage() {
  const { transactions, settings, summary } = useExpense();
  const [preset, setPreset] = useState('all');
  const [customStart, setCustomStart] = useState(settings.startDate || getTodayISO());
  const [customEnd, setCustomEnd] = useState(settings.endDate || getTodayISO());

  const dateRange = useMemo(
    () => getDateRangeForPreset(preset, customStart, customEnd),
    [preset, customStart, customEnd]
  );

  const filteredTransactions = useMemo(
    () =>
      filterTransactions(transactions, {
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        sort: 'oldest',
      }),
    [transactions, dateRange]
  );

  const analytics = useMemo(
    () => calculateAnalytics(filteredTransactions, settings.openingBalance),
    [filteredTransactions, settings.openingBalance]
  );

  return (
    <div className="space-y-6">
      {/* Header + Date Filter Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Expense Analytics
            </h2>
            <p className="text-xs text-slate-500">
              Insights across categories, payment methods, and daily spending
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {DATE_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPreset(p.id)}
                className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                  preset === p.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {preset === 'custom' && (
          <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                <span>Start Date</span>
              </label>
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                <span>End Date</span>
              </label>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Spent</span>
            <ArrowUpRight className="h-4 w-4 text-rose-500" />
          </div>
          <p className="tabular-nums mt-2 text-xl font-bold text-rose-600">
            {formatINR(analytics.totalPayments)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {analytics.paymentCount} {analytics.paymentCount === 1 ? 'payment' : 'payments'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Total Received</span>
            <ArrowDownLeft className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="tabular-nums mt-2 text-xl font-bold text-emerald-600">
            {formatINR(analytics.totalReceipts)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {analytics.receiptCount} {analytics.receiptCount === 1 ? 'receipt' : 'receipts'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Remaining Balance</span>
            <Wallet className="h-4 w-4 text-indigo-500" />
          </div>
          <p
            className={`tabular-nums mt-2 text-xl font-bold ${
              summary.isNegative ? 'text-rose-600' : 'text-slate-900'
            }`}
          >
            {formatINR(summary.currentBalance)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Overall live trip balance</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Highest Expense</span>
            <Flame className="h-4 w-4 text-amber-500" />
          </div>
          <p className="tabular-nums mt-2 text-xl font-bold text-slate-900">
            {analytics.highestExpense ? formatINR(analytics.highestExpense.amount) : '₹0'}
          </p>
          <p className="mt-1 truncate text-[11px] text-slate-500">
            {analytics.highestExpense
              ? `${analytics.highestExpense.category} • ${formatDateDisplay(
                  analytics.highestExpense.date
                )}`
              : 'No expenses recorded'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Avg. Daily Expense</span>
            <TrendingUp className="h-4 w-4 text-sky-500" />
          </div>
          <p className="tabular-nums mt-2 text-xl font-bold text-slate-900">
            {formatINR(analytics.averageDailyExpense)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Across {analytics.activeExpenseDays || 0}{' '}
            {analytics.activeExpenseDays === 1 ? 'day' : 'days'}
          </p>
        </div>
      </div>

      {/* Daily Trend Chart */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-slate-900">Daily Expense & Receipt Trend</h3>
          <p className="text-xs text-slate-500">
            Compare daily inflows and outflows for the selected timeframe
          </p>
        </div>
        <DailyTrendChart dailyTrend={analytics.dailyTrend} />
      </section>

      {/* Breakdowns Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-slate-900">Expense by Category</h3>
            <p className="text-xs text-slate-500">Share of spending across trip categories</p>
          </div>
          <CategoryChart data={analytics.categoryBreakdown} />
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-slate-900">Expense by Payment Method</h3>
            <p className="text-xs text-slate-500">Cash vs UPI vs Cards spending breakdown</p>
          </div>
          <PaymentMethodChart data={analytics.paymentMethodBreakdown} />
        </section>
      </div>
    </div>
  );
}
