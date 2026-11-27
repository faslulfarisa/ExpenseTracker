import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileJson,
  FileSpreadsheet,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { useExpense } from '../../context/ExpenseContext';
import {
  exportBackupToJSON,
  exportTransactionsToCSV,
  validateBackupJSON,
} from '../../utils/exportImport';
import { formatINR } from '../../utils/formatters';
import ConfirmationDialog from '../common/ConfirmationDialog';

export default function ExportImportSection() {
  const {
    transactions,
    settings,
    categories,
    preferences,
    receiptImages,
    importBackupData,
    resetApp,
    showToast,
  } = useExpense();

  const fileInputRef = useRef(null);
  const [includeImagesInJson, setIncludeImagesInJson] = useState(true);
  const [importError, setImportError] = useState('');
  const [pendingRestore, setPendingRestore] = useState(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleExportCSV = () => {
    if (!transactions.length) {
      showToast('No transactions available to export.', 'warning');
      return;
    }
    exportTransactionsToCSV(transactions, settings.tripName);
    showToast('CSV exported');
  };

  const handleExportJSON = () => {
    exportBackupToJSON({
      settings,
      transactions,
      categories,
      preferences,
      receiptImages,
      includeImages: includeImagesInJson,
    });
    showToast('JSON backup downloaded');
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setImportError('');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const validation = validateBackupJSON(parsed);
      if (!validation.valid) {
        setImportError(validation.error);
        return;
      }
      setPendingRestore(validation.data);
    } catch {
      setImportError('Invalid JSON file. Please select a valid backup exported from this app.');
    }
  };

  const confirmImport = async () => {
    if (!pendingRestore) return;
    await importBackupData(pendingRestore);
    setPendingRestore(null);
  };

  const confirmReset = async () => {
    await resetApp();
    setShowResetConfirm(false);
  };

  const imageCount = Object.keys(receiptImages).length;

  return (
    <div className="space-y-5">
      {/* Export & Backup Card */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Export & Backup</h2>
            <p className="mt-1 text-xs text-slate-500">
              Download your transactions as a spreadsheet CSV or full JSON backup.
            </p>
          </div>
          <span className="rounded-xl bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            {transactions.length} entries • {imageCount} photos
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={handleExportJSON}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            <FileJson className="h-4 w-4" />
            <span>Download JSON Backup</span>
          </button>
        </div>

        <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={includeImagesInJson}
            onChange={(e) => setIncludeImagesInJson(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span>Include uploaded receipt photos in JSON backup</span>
        </label>
      </section>

      {/* Restore / Import Card */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">Restore from JSON Backup</h2>
        <p className="mt-1 text-xs text-slate-500">
          Import a previously exported JSON backup file. This will validate the file before
          replacing your current trip data.
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="mt-4">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
          >
            <Upload className="h-4 w-4" />
            <span>Select JSON Backup File</span>
          </button>
        </div>

        {importError && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{importError}</span>
          </div>
        )}

        {pendingRestore && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div className="flex-1 text-xs text-slate-700">
                <p className="text-sm font-semibold text-slate-900">Backup validated and ready</p>
                <ul className="mt-1.5 space-y-0.5">
                  <li>
                    Trip: <strong>{pendingRestore.settings.tripName}</strong> (
                    {pendingRestore.settings.destination})
                  </li>
                  <li>
                    Opening Balance:{' '}
                    <strong className="tabular-nums">
                      {formatINR(pendingRestore.settings.openingBalance)}
                    </strong>
                  </li>
                  <li>
                    Transactions: <strong>{pendingRestore.transactions.length}</strong> • Receipt
                    Photos: <strong>{Object.keys(pendingRestore.receiptImages).length}</strong>
                  </li>
                </ul>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={confirmImport}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Restore Data</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingRestore(null)}
                    className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Danger Zone: Reset */}
      <section className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-rose-900">Reset Trip Data</h2>
            <p className="mt-1 text-xs text-rose-700/80">
              Permanently erase all transactions, custom categories, trip settings, and uploaded
              receipt photos from this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-rose-700"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset App</span>
          </button>
        </div>
      </section>

      <ConfirmationDialog
        isOpen={showResetConfirm}
        title="Reset all trip data?"
        message="This will permanently delete every recorded receipt, payment, uploaded photo, and your trip budget settings. Consider downloading a JSON backup first."
        confirmLabel="Yes, Reset Everything"
        cancelLabel="Keep Data"
        variant="danger"
        onConfirm={confirmReset}
        onCancel={() => setShowResetConfirm(false)}
      />
    </div>
  );
}
