import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Camera,
  Check,
  ImagePlus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { PAYMENT_METHODS } from '../../constants/defaults';
import { useExpense } from '../../context/ExpenseContext';
import { fileToDataUrl } from '../../services/imageDb';
import {
  getCurrentTimeHHMM,
  getTodayISO,
  validateReceiptImageFile,
} from '../../utils/formatters';

export function TransactionModal({
  isOpen,
  mode = 'add',
  initialType = 'payment',
  transaction = null,
  onClose,
}) {
  const {
    categories,
    receiptImages,
    addTransaction,
    updateTransaction,
    addCustomCategory,
  } = useExpense();

  const fileInputRef = useRef(null);
  const isEditing = mode === 'edit' && Boolean(transaction);

  const [type, setType] = useState(initialType);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [time, setTime] = useState(getCurrentTimeHHMM());
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[1]); // Default UPI
  const [description, setDescription] = useState('');

  // Custom category inline state
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categoryError, setCategoryError] = useState('');

  // Receipt image state
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [imageAction, setImageAction] = useState('keep'); // 'keep' | 'replace' | 'remove'

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Initialize form when modal opens
  useEffect(() => {
    if (!isOpen) return;

    if (isEditing && transaction) {
      setType(transaction.type);
      setAmount(String(transaction.amount));
      setCategory(transaction.category);
      setDate(transaction.date || getTodayISO());
      setTime(transaction.time || '');
      setPaymentMethod(transaction.paymentMethod || PAYMENT_METHODS[0]);
      setDescription(transaction.description || '');

      const existingImg = receiptImages[transaction.id];
      setPreviewUrl(existingImg?.dataUrl || '');
      setSelectedFile(null);
      setImageAction('keep');
    } else {
      const startType = initialType === 'receipt' ? 'receipt' : 'payment';
      const defaultCats = categories[startType] || [];
      setType(startType);
      setAmount('');
      setCategory(defaultCats[0] || '');
      setDate(getTodayISO());
      setTime(getCurrentTimeHHMM());
      setPaymentMethod(startType === 'receipt' ? 'Bank Transfer' : 'UPI');
      setDescription('');
      setPreviewUrl('');
      setSelectedFile(null);
      setImageAction('keep');
    }

    setErrors({});
    setShowNewCategory(false);
    setNewCategoryName('');
    setCategoryError('');
    setSubmitting(false);
  }, [isOpen, isEditing, transaction, initialType, categories, receiptImages]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const availableCategories = categories[type] || [];

  const handleTypeSwitch = (nextType) => {
    if (nextType === type) return;
    setType(nextType);
    const nextCats = categories[nextType] || [];
    if (!nextCats.includes(category)) {
      setCategory(nextCats[0] || '');
    }
    setShowNewCategory(false);
    setCategoryError('');
  };

  const handleAddCustomCategory = () => {
    const res = addCustomCategory(type, newCategoryName);
    if (!res.ok) {
      setCategoryError(res.error);
      return;
    }
    setCategory(res.category);
    setNewCategoryName('');
    setCategoryError('');
    setShowNewCategory(false);
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateReceiptImageFile(file);
    if (!validation.valid) {
      setErrors((prev) => ({ ...prev, image: validation.error }));
      e.target.value = '';
      return;
    }

    try {
      const dataUrl = await fileToDataUrl(file);
      setSelectedFile(file);
      setPreviewUrl(dataUrl);
      setImageAction('replace');
      setErrors((prev) => {
        const next = { ...prev };
        delete next.image;
        return next;
      });
    } catch {
      setErrors((prev) => ({ ...prev, image: 'Could not read the selected image.' }));
    }
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setImageAction('remove');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validateForm = () => {
    const nextErrors = {};
    const numAmount = Number(amount);

    if (!amount || Number.isNaN(numAmount) || numAmount <= 0) {
      nextErrors.amount = 'Enter a valid amount greater than ₹0.';
    }
    if (!category || !category.trim()) {
      nextErrors.category = 'Please select a category.';
    }
    if (!date) {
      nextErrors.date = 'Transaction date is required.';
    }
    if (!paymentMethod) {
      nextErrors.paymentMethod = 'Please select a payment method.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validateForm()) return;

    setSubmitting(true);
    const payload = {
      type,
      amount: Number(amount),
      category,
      date,
      time,
      paymentMethod,
      description,
    };

    try {
      if (isEditing && transaction) {
        await updateTransaction(transaction.id, payload, {
          status: imageAction,
          file: selectedFile,
        });
      } else {
        await addTransaction(payload, selectedFile);
      }
      onClose?.();
    } finally {
      setSubmitting(false);
    }
  };

  const isReceipt = type === 'receipt';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-lg sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 id="tx-modal-title" className="text-lg font-bold text-slate-900">
            {isEditing ? 'Edit Transaction' : 'New Transaction'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {/* Type Switcher */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => handleTypeSwitch('receipt')}
              className={`flex min-h-[42px] items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all ${
                isReceipt
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowDownLeft className="h-4 w-4" />
              <span>Receipt (In)</span>
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch('payment')}
              className={`flex min-h-[42px] items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all ${
                !isReceipt
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowUpRight className="h-4 w-4" />
              <span>Payment (Out)</span>
            </button>
          </div>

          {/* Amount */}
          <div>
            <label htmlFor="tx-amount" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Amount (INR) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-400">
                ₹
              </span>
              <input
                id="tx-amount"
                type="number"
                inputMode="decimal"
                step="any"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (errors.amount) setErrors((p) => ({ ...p, amount: undefined }));
                }}
                className={`tabular-nums h-12 w-full rounded-2xl border bg-slate-50 pl-10 pr-4 text-xl font-bold text-slate-900 placeholder:text-slate-300 focus:bg-white focus:outline-none focus:ring-2 ${
                  errors.amount
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                }`}
              />
            </div>
            {errors.amount && <p className="mt-1 text-xs font-medium text-rose-600">{errors.amount}</p>}
          </div>

          {/* Category + Custom Category Builder */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="tx-category" className="text-xs font-semibold text-slate-700">
                Category <span className="text-rose-500">*</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setShowNewCategory((v) => !v);
                  setCategoryError('');
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{showNewCategory ? 'Cancel' : 'Custom category'}</span>
              </button>
            </div>

            {showNewCategory && (
              <div className="mb-2.5 flex gap-2 rounded-xl border border-indigo-100 bg-indigo-50/50 p-2">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => {
                    setNewCategoryName(e.target.value);
                    setCategoryError('');
                  }}
                  placeholder={`New ${isReceipt ? 'receipt' : 'payment'} category...`}
                  className="h-9 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddCustomCategory}
                  className="inline-flex h-9 items-center gap-1 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
            )}
            {categoryError && (
              <p className="mb-1.5 text-xs font-medium text-rose-600">{categoryError}</p>
            )}

            <select
              id="tx-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                if (errors.category) setErrors((p) => ({ ...p, category: undefined }));
              }}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.category}</p>
            )}
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="tx-date" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Date <span className="text-rose-500">*</span>
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (errors.date) setErrors((p) => ({ ...p, date: undefined }));
                }}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
              {errors.date && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.date}</p>
              )}
            </div>

            <div>
              <label htmlFor="tx-time" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Time <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="tx-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Payment Method <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PAYMENT_METHODS.map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`min-h-[38px] rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    paymentMethod === method
                      ? 'border-indigo-600 bg-indigo-50 font-semibold text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="tx-desc" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Description / Notes
            </label>
            <textarea
              id="tx-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={
                isReceipt
                  ? 'e.g., Added extra travel budget via UPI'
                  : 'e.g., Metro card recharge at Rajiv Chowk'
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Receipt Photo Attachment */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Receipt Photo <span className="font-normal text-slate-400">(JPG, PNG, WebP)</span>
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleImageSelect}
              className="hidden"
            />

            {previewUrl ? (
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <img
                  src={previewUrl}
                  alt="Receipt preview"
                  className="h-16 w-16 shrink-0 rounded-xl border border-slate-200 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-slate-800">
                    {selectedFile?.name || 'Attached receipt photo'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Stored locally in IndexedDB
                  </p>
                  <div className="mt-2 flex gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      <span>Replace</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-4 text-xs font-medium text-slate-600 transition-colors hover:border-indigo-400 hover:bg-indigo-50/40 hover:text-indigo-700"
              >
                <ImagePlus className="h-4 w-4" />
                <span>Tap to upload receipt photo</span>
              </button>
            )}
            {errors.image && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.image}</p>
            )}
          </div>

          {/* Footer Submit */}
          <div className="flex gap-2.5 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] flex-1 rounded-2xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`min-h-[46px] flex-[2] rounded-2xl px-4 text-sm font-semibold text-white shadow-xs transition-all active:scale-[0.99] disabled:opacity-60 ${
                isReceipt
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              {submitting
                ? 'Saving...'
                : isEditing
                ? 'Save Changes'
                : isReceipt
                ? 'Save Receipt'
                : 'Save Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AddTransactionModal(props) {
  return <TransactionModal {...props} mode="add" />;
}

export function EditTransactionModal(props) {
  return <TransactionModal {...props} mode="edit" />;
}

export default TransactionModal;
