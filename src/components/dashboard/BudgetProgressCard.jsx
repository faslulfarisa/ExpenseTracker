import React from 'react';
import { AlertCircle, AlertTriangle, Calendar, MapPin, ShieldCheck } from 'lucide-react';
import { formatDateDisplay, formatINR, getTripDaysCount } from '../../utils/formatters';

export default function BudgetProgressCard({ settings, budgetProgress }) {
  const {
    totalBudget,
    spent,
    remainingBudget,
    percentageUsed,
    clampedPercentage,
    isWarning,
    isExceeded,
  } = budgetProgress;

  const tripDays = getTripDaysCount(settings.startDate, settings.endDate);

  let barColor = 'bg-indigo-600';
  let statusBadge = (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
      <ShieldCheck className="h-3.5 w-3.5" />
      On Track
    </span>
  );

  if (isExceeded) {
    barColor = 'bg-rose-600';
    statusBadge = (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
        <AlertCircle className="h-3.5 w-3.5" />
        Budget Exceeded
      </span>
    );
  } else if (isWarning) {
    barColor = 'bg-amber-500';
    statusBadge = (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
        <AlertTriangle className="h-3.5 w-3.5" />
        Near Limit ({percentageUsed.toFixed(0)}%)
      </span>
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Trip Budget & Progress</h2>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-indigo-500" />
              {settings.destination || 'Delhi, India'}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-indigo-500" />
              {formatDateDisplay(settings.startDate)} – {formatDateDisplay(settings.endDate)}
              {tripDays > 0 ? ` (${tripDays} ${tripDays === 1 ? 'day' : 'days'})` : ''}
            </span>
          </div>
        </div>
        {statusBadge}
      </div>

      {/* Progress Bar */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
          <span className="text-slate-600">
            Budget used:{' '}
            <span className="tabular-nums font-bold text-slate-900">
              {percentageUsed.toFixed(1)}%
            </span>
          </span>
          <span className="tabular-nums text-slate-500">
            {formatINR(spent)} / {formatINR(totalBudget)}
          </span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-500 ${barColor}`}
            style={{ width: `${clampedPercentage}%` }}
            role="progressbar"
            aria-valuenow={Math.round(percentageUsed)}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>
      </div>

      {/* Metric Pills */}
      <div className="mt-4 grid grid-cols-3 gap-2.5 rounded-xl bg-slate-50 p-3">
        <div>
          <p className="text-[11px] font-medium text-slate-500">Trip Funds</p>
          <p className="tabular-nums mt-0.5 text-sm font-bold text-slate-900 sm:text-base">
            {formatINR(totalBudget)}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-slate-500">Spent</p>
          <p className="tabular-nums mt-0.5 text-sm font-bold text-rose-600 sm:text-base">
            {formatINR(spent)}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-slate-500">Remaining</p>
          <p
            className={`tabular-nums mt-0.5 text-sm font-bold sm:text-base ${
              remainingBudget < 0 ? 'text-rose-600' : 'text-emerald-600'
            }`}
          >
            {formatINR(remainingBudget)}
          </p>
        </div>
      </div>

      {/* Budget Alerts */}
      {isExceeded && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>
            <strong>Budget exceeded!</strong> You have spent{' '}
            <strong className="tabular-nums">{formatINR(Math.abs(remainingBudget))}</strong> more
            than your available trip budget.
          </span>
        </div>
      )}

      {isWarning && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>
            <strong>Budget alert:</strong> You have used {percentageUsed.toFixed(0)}% of your trip
            funds. Remaining budget is{' '}
            <strong className="tabular-nums">{formatINR(remainingBudget)}</strong>.
          </span>
        </div>
      )}
    </section>
  );
}
