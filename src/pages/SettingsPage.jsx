import React, { useEffect, useState } from 'react';
import { Calendar, Check, Landmark, MapPin, Plus, Tag, Trash2 } from 'lucide-react';
import {
  DEFAULT_PAYMENT_CATEGORIES,
  DEFAULT_RECEIPT_CATEGORIES,
} from '../constants/defaults';
import { useExpense } from '../context/ExpenseContext';
import { getTripDaysCount } from '../utils/formatters';
import ExportImportSection from '../components/settings/ExportImportSection';

export default function SettingsPage() {
  const {
    settings,
    categories,
    updateSettings,
    addCustomCategory,
    removeCustomCategory,
  } = useExpense();

  const [tripName, setTripName] = useState(settings.tripName);
  const [destination, setDestination] = useState(settings.destination);
  const [openingBalance, setOpeningBalance] = useState(String(settings.openingBalance));
  const [startDate, setStartDate] = useState(settings.startDate);
  const [endDate, setEndDate] = useState(settings.endDate);
  const [formErrors, setFormErrors] = useState({});

  const [catType, setCatType] = useState('payment');
  const [newCategory, setNewCategory] = useState('');
  const [catError, setCatError] = useState('');

  // Sync local form state if settings change (e.g., after JSON restore or reset)
  useEffect(() => {
    setTripName(settings.tripName);
    setDestination(settings.destination);
    setOpeningBalance(String(settings.openingBalance));
    setStartDate(settings.startDate);
    setEndDate(settings.endDate);
  }, [settings]);

  const handleSaveTripSettings = (e) => {
    e.preventDefault();
    const nextErrors = {};
    const numBalance = Number(openingBalance);

    if (!tripName.trim()) {
      nextErrors.tripName = 'Trip name is required.';
    }
    if (!destination.trim()) {
      nextErrors.destination = 'Destination is required.';
    }
    if (openingBalance === '' || Number.isNaN(numBalance) || numBalance < 0) {
      nextErrors.openingBalance = 'Opening balance must be ₹0 or greater.';
    }
    if (!startDate) {
      nextErrors.startDate = 'Start date is required.';
    }
    if (!endDate) {
      nextErrors.endDate = 'End date is required.';
    }
    if (startDate && endDate && endDate < startDate) {
      nextErrors.endDate = 'End date cannot be earlier than start date.';
    }

    setFormErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    updateSettings({
      tripName: tripName.trim(),
      destination: destination.trim(),
      openingBalance: numBalance,
      startDate,
      endDate,
    });
  };

  const handleAddCategory = (e) => {
    e.preventDefault();
    const res = addCustomCategory(catType, newCategory);
    if (!res.ok) {
      setCatError(res.error);
      return;
    }
    setNewCategory('');
    setCatError('');
  };

  const defaultList =
    catType === 'receipt' ? DEFAULT_RECEIPT_CATEGORIES : DEFAULT_PAYMENT_CATEGORIES;
  const activeCategories = categories[catType] || [];
  const tripDays = getTripDaysCount(startDate, endDate);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Trip Setup & Settings
        </h2>
        <p className="text-xs text-slate-500">
          Configure your Delhi trip budget, dates, custom categories, and local backups
        </p>
      </div>

      {/* Trip Setup & Opening Balance */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Landmark className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Trip Details & Opening Balance
            </h3>
            <p className="text-xs text-slate-500">
              Opening balance sets your initial funds without counting as a receipt transaction.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveTripSettings} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="trip-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Trip Name
              </label>
              <input
                id="trip-name"
                type="text"
                value={tripName}
                onChange={(e) => setTripName(e.target.value)}
                placeholder="Delhi Trip"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {formErrors.tripName && (
                <p className="mt-1 text-xs font-medium text-rose-600">{formErrors.tripName}</p>
              )}
            </div>

            <div>
              <label htmlFor="trip-dest" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Destination
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="trip-dest"
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Delhi, India"
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              {formErrors.destination && (
                <p className="mt-1 text-xs font-medium text-rose-600">{formErrors.destination}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="opening-balance" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Opening Balance / Initial Budget (₹)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                  ₹
                </span>
                <input
                  id="opening-balance"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="any"
                  value={openingBalance}
                  onChange={(e) => setOpeningBalance(e.target.value)}
                  placeholder="0"
                  className="tabular-nums h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-8 pr-3.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              {formErrors.openingBalance && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {formErrors.openingBalance}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="trip-start" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Trip Start Date
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="trip-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
              {formErrors.startDate && (
                <p className="mt-1 text-xs font-medium text-rose-600">{formErrors.startDate}</p>
              )}
            </div>

            <div>
              <label htmlFor="trip-end" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Trip End Date {tripDays > 0 ? `(${tripDays} days)` : ''}
              </label>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="trip-end"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
              {formErrors.endDate && (
                <p className="mt-1 text-xs font-medium text-rose-600">{formErrors.endDate}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 sm:w-auto"
            >
              <Check className="h-4 w-4" />
              <span>Save Trip Settings</span>
            </button>
          </div>
        </form>
      </section>

      {/* Custom Category Manager */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Tag className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">Manage Categories</h3>
              <p className="text-xs text-slate-500">
                Add custom categories for your Delhi trip receipts or payments
              </p>
            </div>
          </div>

          <div className="flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setCatType('payment');
                setCatError('');
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                catType === 'payment'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Payment Categories
            </button>
            <button
              type="button"
              onClick={() => {
                setCatType('receipt');
                setCatError('');
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                catType === 'receipt'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Receipt Categories
            </button>
          </div>
        </div>

        <form onSubmit={handleAddCategory} className="flex gap-2">
          <input
            type="text"
            value={newCategory}
            onChange={(e) => {
              setNewCategory(e.target.value);
              setCatError('');
            }}
            placeholder={`Add custom ${catType} category (e.g., Street Food, Metro Card)...`}
            className="h-11 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            <span>Add</span>
          </button>
        </form>
        {catError && <p className="mt-1.5 text-xs font-medium text-rose-600">{catError}</p>}

        <div className="mt-4 flex flex-wrap gap-2">
          {activeCategories.map((cat) => {
            const isDefault = defaultList.includes(cat);
            return (
              <span
                key={cat}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
              >
                <span>{cat}</span>
                {!isDefault && (
                  <button
                    type="button"
                    onClick={() => removeCustomCategory(catType, cat)}
                    className="rounded-md p-0.5 text-slate-400 transition-colors hover:bg-rose-100 hover:text-rose-600"
                    aria-label={`Remove ${cat}`}
                    title="Remove custom category"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </span>
            );
          })}
        </div>
      </section>

      {/* Export / Import / Reset */}
      <ExportImportSection />
    </div>
  );
}
