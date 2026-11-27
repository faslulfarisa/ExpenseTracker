import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Image as ImageIcon,
  Pencil,
  Trash2,
} from 'lucide-react';
import { formatDateDisplay, formatINR, formatTimeDisplay } from '../../utils/formatters';

export default function TransactionCard({
  transaction,
  imageRecord,
  onEdit,
  onDelete,
  onViewReceipt,
  showActions = true,
}) {
  const isReceipt = transaction.type === 'receipt';
  const hasImage = Boolean(imageRecord?.dataUrl || transaction.hasReceiptImage);

  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs transition-shadow hover:shadow-sm sm:p-4">
      <div className="flex items-start justify-between gap-3">
        {/* Left Icon + Info */}
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div
            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              isReceipt ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
            }`}
          >
            {isReceipt ? (
              <ArrowDownLeft className="h-5 w-5" />
            ) : (
              <ArrowUpRight className="h-5 w-5" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h3 className="truncate text-sm font-semibold text-slate-900">
                {transaction.category}
              </h3>
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                  isReceipt
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                {isReceipt ? 'Receipt' : 'Payment'}
              </span>
            </div>

            {transaction.description && (
              <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">
                {transaction.description}
              </p>
            )}

            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-500">
              <span>
                {formatDateDisplay(transaction.date)}
                {transaction.time ? ` • ${formatTimeDisplay(transaction.time)}` : ''}
              </span>
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">
                {transaction.paymentMethod}
              </span>
            </div>
          </div>
        </div>

        {/* Right Amount + Receipt Thumbnail */}
        <div className="flex shrink-0 flex-col items-end gap-2">
          <span
            className={`tabular-nums text-sm font-bold sm:text-base ${
              isReceipt ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {isReceipt ? '+' : '−'}
            {formatINR(transaction.amount)}
          </span>

          {hasImage && (
            <button
              type="button"
              onClick={() => onViewReceipt?.(transaction)}
              className="group relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 transition-transform hover:scale-105"
              title="View receipt photo"
              aria-label="View receipt photo"
            >
              {imageRecord?.dataUrl ? (
                <img
                  src={imageRecord.dataUrl}
                  alt="Receipt thumbnail"
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImageIcon className="h-4 w-4 text-indigo-600" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Action Bar */}
      {showActions && (onEdit || onDelete || hasImage) && (
        <div className="mt-3 flex items-center justify-end gap-1.5 border-t border-slate-100 pt-2.5">
          {hasImage && (
            <button
              type="button"
              onClick={() => onViewReceipt?.(transaction)}
              className="mr-auto inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-600 transition-colors hover:bg-indigo-50"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              <span>Receipt</span>
            </button>
          )}
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(transaction)}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit</span>
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(transaction)}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          )}
        </div>
      )}
    </article>
  );
}
