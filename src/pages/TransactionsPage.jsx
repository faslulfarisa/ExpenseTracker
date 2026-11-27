import React, { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { useExpense } from '../context/ExpenseContext';
import { calculateBalanceSummary, filterTransactions } from '../utils/calculations';
import { formatINR } from '../utils/formatters';
import TransactionFilters from '../components/transactions/TransactionFilters';
import TransactionList from '../components/transactions/TransactionList';

const INITIAL_FILTERS = {
  search: '',
  type: 'all',
  category: 'all',
  paymentMethod: 'all',
  startDate: '',
  endDate: '',
  sort: 'newest',
};

export default function TransactionsPage({
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
  onViewReceipt,
}) {
  const { transactions, categories, receiptImages } = useExpense();
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const filteredTransactions = useMemo(
    () => filterTransactions(transactions, filters),
    [transactions, filters]
  );

  const filteredTotals = useMemo(
    () => calculateBalanceSummary(filteredTransactions, 0),
    [filteredTransactions]
  );

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Transaction History
          </h2>
          <p className="text-xs text-slate-500">
            Search, filter, inspect receipts, and manage all trip entries
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onAddTransaction('receipt')}
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700 sm:flex-initial"
          >
            <ArrowDownLeft className="h-4 w-4" />
            <span>Add Receipt</span>
          </button>
          <button
            type="button"
            onClick={() => onAddTransaction('payment')}
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-rose-700 sm:flex-initial"
          >
            <ArrowUpRight className="h-4 w-4" />
            <span>Add Payment</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <TransactionFilters
        filters={filters}
        categories={categories}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
        totalCount={transactions.length}
        filteredCount={filteredTransactions.length}
      />

      {/* Filtered Totals Strip */}
      {filteredTransactions.length > 0 && (
        <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs sm:grid-cols-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Filtered Receipts
            </p>
            <p className="tabular-nums mt-0.5 text-sm font-bold text-emerald-600 sm:text-base">
              +{formatINR(filteredTotals.totalReceipts)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Filtered Payments
            </p>
            <p className="tabular-nums mt-0.5 text-sm font-bold text-rose-600 sm:text-base">
              −{formatINR(filteredTotals.totalPayments)}
            </p>
          </div>
          <div className="col-span-2 border-t border-slate-100 pt-2 sm:col-span-1 sm:border-t-0 sm:pt-0">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Net Flow (Filtered)
            </p>
            <p
              className={`tabular-nums mt-0.5 text-sm font-bold sm:text-base ${
                filteredTotals.currentBalance < 0 ? 'text-rose-600' : 'text-slate-900'
              }`}
            >
              {formatINR(filteredTotals.currentBalance)}
            </p>
          </div>
        </div>
      )}

      {/* List / Table */}
      <TransactionList
        transactions={filteredTransactions}
        receiptImages={receiptImages}
        onEdit={onEditTransaction}
        onDelete={onDeleteTransaction}
        onViewReceipt={onViewReceipt}
        emptyTitle={
          transactions.length === 0
            ? 'No transactions yet'
            : 'No transactions match your filters'
        }
        emptyDescription={
          transactions.length === 0
            ? 'Start tracking by adding a receipt or payment.'
            : 'Try clearing some filters or changing your search terms.'
        }
      />
    </div>
  );
}
