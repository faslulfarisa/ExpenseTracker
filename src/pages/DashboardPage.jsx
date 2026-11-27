import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useExpense } from '../context/ExpenseContext';
import { calculateAnalytics, filterTransactions } from '../utils/calculations';
import BalanceCard from '../components/dashboard/BalanceCard';
import {
  OpeningBalanceCard,
  PaymentSummaryCard,
  ReceiptSummaryCard,
} from '../components/dashboard/SummaryCards';
import BudgetProgressCard from '../components/dashboard/BudgetProgressCard';
import { ExpenseChart } from '../components/charts/ExpenseChart';
import { CategoryChart } from '../components/charts/CategoryChart';
import TransactionList from '../components/transactions/TransactionList';

export default function DashboardPage({
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
  onViewReceipt,
}) {
  const { transactions, settings, receiptImages, summary, budgetProgress } = useExpense();

  const analytics = useMemo(
    () => calculateAnalytics(transactions, settings.openingBalance),
    [transactions, settings.openingBalance]
  );

  const recentTransactions = useMemo(
    () => filterTransactions(transactions, { sort: 'newest' }).slice(0, 5),
    [transactions]
  );

  const showOnboardingBanner =
    settings.openingBalance === 0 && transactions.length === 0;

  return (
    <div className="space-y-6">
      {showOnboardingBanner && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-indigo-950">
                Welcome to your Delhi Trip Expense Tracker
              </h2>
              <p className="mt-0.5 text-xs text-indigo-800/80">
                Start by setting your opening trip budget and travel dates, or record your first
                receipt or payment.
              </p>
            </div>
          </div>
          <Link
            to="/settings"
            className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            <span>Set Opening Budget</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Prominent Balance Card */}
      <BalanceCard
        currentBalance={summary.currentBalance}
        openingBalance={summary.openingBalance}
        totalReceipts={summary.totalReceipts}
        totalPayments={summary.totalPayments}
        isNegative={summary.isNegative}
        onAddReceipt={() => onAddTransaction('receipt')}
        onAddPayment={() => onAddTransaction('payment')}
      />

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <ReceiptSummaryCard
          totalReceipts={summary.totalReceipts}
          count={analytics.receiptCount}
        />
        <PaymentSummaryCard
          totalPayments={summary.totalPayments}
          count={analytics.paymentCount}
        />
        <OpeningBalanceCard openingBalance={summary.openingBalance} />
      </div>

      {/* Trip Budget Progress */}
      <BudgetProgressCard settings={settings} budgetProgress={budgetProgress} />

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">Cashflow Overview</h2>
            <p className="text-xs text-slate-500">
              Comparison of total receipts, total payments, and remaining balance
            </p>
          </div>
          <ExpenseChart
            totalReceipts={summary.totalReceipts}
            totalPayments={summary.totalPayments}
            currentBalance={summary.currentBalance}
          />
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">Spending by Category</h2>
            <p className="text-xs text-slate-500">
              Where your Delhi trip budget is going
            </p>
          </div>
          <CategoryChart data={analytics.categoryBreakdown} />
        </section>
      </div>

      {/* Recent Transactions */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Recent Transactions</h2>
            <p className="text-xs text-slate-500">Latest 5 receipts and payments</p>
          </div>
          <Link
            to="/transactions"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            <span>View all</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <TransactionList
          transactions={recentTransactions}
          receiptImages={receiptImages}
          onEdit={onEditTransaction}
          onDelete={onDeleteTransaction}
          onViewReceipt={onViewReceipt}
          emptyTitle="No transactions recorded yet"
          emptyDescription="Tap 'Add Receipt' or 'Add Payment' above to record your first entry."
        />
      </section>
    </div>
  );
}
