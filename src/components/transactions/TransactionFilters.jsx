import React, { useState } from 'react';
import { ArrowUpDown, Filter, RotateCcw, Search } from 'lucide-react';
import { PAYMENT_METHODS } from '../../constants/defaults';

export default function TransactionFilters({
  filters,
  categories,
  onChange,
  onReset,
  totalCount,
  filteredCount,
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const allCategories = Array.from(
    new Set([...(categories.receipt || []), ...(categories.payment || [])])
  );

  const visibleCategories =
    filters.type === 'receipt'
      ? categories.receipt || []
      : filters.type === 'payment'
      ? categories.payment || []
      : allCategories;

  const hasActiveFilters =
    filters.search ||
    filters.type !== 'all' ||
    filters.category !== 'all' ||
    filters.paymentMethod !== 'all' ||
    filters.startDate ||
    filters.endDate ||
    filters.sort !== 'newest';

  const update = (patch) => onChange({ ...filters, ...patch });

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
      {/* Top Row: Search + Type Tabs + Filter Toggle */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => update({ search: e.target.value })}
            placeholder="Search notes, category, method, amount..."
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {/* Type Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {[
            { value: 'all', label: 'All' },
            { value: 'receipt', label: 'Receipts' },
            { value: 'payment', label: 'Payments' },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => update({ type: tab.value, category: 'all' })}
              className={`min-h-[40px] shrink-0 rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                filters.type === tab.value
                  ? tab.value === 'receipt'
                    ? 'bg-emerald-600 text-white'
                    : tab.value === 'payment'
                    ? 'bg-rose-600 text-white'
                    : 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setShowAdvanced((s) => !s)}
            className={`ml-auto inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors lg:ml-1 ${
              showAdvanced
                ? 'border-indigo-200 bg-indigo-50 text-indigo-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Filter className="h-3.5 w-3.5" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {/* Expandable Filter Controls */}
      {showAdvanced && (
        <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Category
            </label>
            <select
              value={filters.category}
              onChange={(e) => update({ category: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="all">All Categories</option>
              {visibleCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Payment Method
            </label>
            <select
              value={filters.paymentMethod}
              onChange={(e) => update({ paymentMethod: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            >
              <option value="all">All Methods</option>
              {PAYMENT_METHODS.map((method) => (
                <option key={method} value={method}>
                  {method}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              From Date
            </label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => update({ startDate: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              To Date
            </label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => update({ endDate: e.target.value })}
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Sort Order
            </label>
            <div className="relative">
              <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <select
                value={filters.sort}
                onChange={(e) => update({ sort: e.target.value })}
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                <option value="newest">Newest to Oldest</option>
                <option value="oldest">Oldest to Newest</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Results Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          Showing <strong className="text-slate-800">{filteredCount}</strong> of{' '}
          <strong className="text-slate-800">{totalCount}</strong> transactions
        </span>

        <div className="flex items-center gap-3">
          {!showAdvanced && (
            <button
              type="button"
              onClick={() =>
                update({ sort: filters.sort === 'newest' ? 'oldest' : 'newest' })
              }
              className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-indigo-600"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span>{filters.sort === 'newest' ? 'Newest first' : 'Oldest first'}</span>
            </button>
          )}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset filters</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
