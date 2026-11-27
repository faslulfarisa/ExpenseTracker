import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Image as ImageIcon,
  Pencil,
  ReceiptText,
  Trash2,
} from 'lucide-react';
import { formatDateDisplay, formatINR, formatTimeDisplay } from '../../utils/formatters';
import TransactionCard from './TransactionCard';

export default function TransactionList({
  transactions = [],
  receiptImages = {},
  onEdit,
  onDelete,
  onViewReceipt,
  emptyTitle = 'No transactions found',
  emptyDescription = 'Add a receipt or payment to start tracking your Delhi trip finances.',
  showActions = true,
}) {
  if (!transactions.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <ReceiptText className="h-6 w-6" />
        </div>
        <h3 className="mt-3 text-sm font-semibold text-slate-900">{emptyTitle}</h3>
        <p className="mt-1 max-w-sm text-xs text-slate-500">{emptyDescription}</p>
      </div>
    );
  }

  return (
    <div>
      {/* Mobile Compact Cards */}
      <div className="space-y-3 md:hidden">
        {transactions.map((tx) => (
          <TransactionCard
            key={tx.id}
            transaction={tx}
            imageRecord={receiptImages[tx.id]}
            onEdit={onEdit}
            onDelete={onDelete}
            onViewReceipt={onViewReceipt}
            showActions={showActions}
          />
        ))}
      </div>

      {/* Desktop Modern Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3.5">Type & Category</th>
                <th className="px-4 py-3.5">Description</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Method</th>
                <th className="px-4 py-3.5 text-center">Receipt</th>
                <th className="px-4 py-3.5 text-right">Amount</th>
                {showActions && <th className="px-4 py-3.5 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((tx) => {
                const isReceipt = tx.type === 'receipt';
                const imageRecord = receiptImages[tx.id];
                const hasImage = Boolean(imageRecord?.dataUrl || tx.hasReceiptImage);

                return (
                  <tr key={tx.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            isReceipt
                              ? 'bg-emerald-50 text-emerald-600'
                              : 'bg-rose-50 text-rose-600'
                          }`}
                        >
                          {isReceipt ? (
                            <ArrowDownLeft className="h-4 w-4" />
                          ) : (
                            <ArrowUpRight className="h-4 w-4" />
                          )}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900">{tx.category}</p>
                          <span
                            className={`inline-block text-[11px] font-semibold ${
                              isReceipt ? 'text-emerald-600' : 'text-rose-600'
                            }`}
                          >
                            {isReceipt ? 'Receipt' : 'Payment'}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="max-w-xs px-4 py-3.5 text-slate-600">
                      <p className="truncate">{tx.description || '—'}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                      <div>{formatDateDisplay(tx.date)}</div>
                      {tx.time && (
                        <div className="text-xs text-slate-400">
                          {formatTimeDisplay(tx.time)}
                        </div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {tx.paymentMethod}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      {hasImage ? (
                        <button
                          type="button"
                          onClick={() => onViewReceipt?.(tx)}
                          className="mx-auto flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 transition-transform hover:scale-105"
                          title="View receipt photo"
                          aria-label="View receipt photo"
                        >
                          {imageRecord?.dataUrl ? (
                            <img
                              src={imageRecord.dataUrl}
                              alt="Receipt"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="h-4 w-4 text-indigo-600" />
                          )}
                        </button>
                      ) : (
                        <span className="text-xs text-slate-300">—</span>
                      )}
                    </td>
                    <td
                      className={`tabular-nums whitespace-nowrap px-4 py-3.5 text-right font-bold ${
                        isReceipt ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {isReceipt ? '+' : '−'}
                      {formatINR(tx.amount)}
                    </td>
                    {showActions && (
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEdit?.(tx)}
                            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                            title="Edit transaction"
                            aria-label="Edit transaction"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete?.(tx)}
                            className="rounded-lg p-2 text-rose-500 transition-colors hover:bg-rose-50 hover:text-rose-700"
                            title="Delete transaction"
                            aria-label="Delete transaction"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
