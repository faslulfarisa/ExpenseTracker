import React, { useEffect } from 'react';
import { Download, ImageOff, X } from 'lucide-react';
import { formatDateDisplay, formatINR, formatTimeDisplay } from '../../utils/formatters';

export default function ReceiptViewer({ isOpen, transaction, imageRecord, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || !transaction) return null;

  const isReceipt = transaction.type === 'receipt';

  const handleDownload = () => {
    if (!imageRecord?.dataUrl) return;
    const link = document.createElement('a');
    link.href = imageRecord.dataUrl;
    link.download = imageRecord.name || `receipt-${transaction.id}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Receipt photo viewer"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-slate-900 sm:text-base">
              {transaction.category}
            </h3>
            <p className="text-xs text-slate-500">
              {formatDateDisplay(transaction.date)}
              {transaction.time ? ` • ${formatTimeDisplay(transaction.time)}` : ''} •{' '}
              <span
                className={`tabular-nums font-semibold ${
                  isReceipt ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {isReceipt ? '+' : '−'}
                {formatINR(transaction.amount)}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {imageRecord?.dataUrl && (
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Download</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
              aria-label="Close receipt viewer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center overflow-auto bg-slate-100 p-4">
          {imageRecord?.dataUrl ? (
            <img
              src={imageRecord.dataUrl}
              alt={`Receipt for ${transaction.category}`}
              className="max-h-[70vh] w-auto rounded-xl object-contain shadow-md"
            />
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center text-slate-500">
              <ImageOff className="h-10 w-10 text-slate-300" />
              <p className="mt-2 text-sm font-medium">Receipt image not found</p>
              <p className="mt-1 text-xs text-slate-400">
                The image may have been cleared from local browser storage.
              </p>
            </div>
          )}
        </div>

        {transaction.description && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 sm:px-5">
            <span className="font-medium text-slate-800">Notes: </span>
            {transaction.description}
          </div>
        )}
      </div>
    </div>
  );
}
