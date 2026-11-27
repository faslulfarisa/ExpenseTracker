import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Compass,
  Home,
  ListOrdered,
  MapPin,
  Plus,
  Settings,
} from 'lucide-react';
import { useExpense } from '../../context/ExpenseContext';
import { formatINR } from '../../utils/formatters';
import MobileBottomNav from './MobileBottomNav';
import Toast from '../common/Toast';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: Home, end: true },
  { to: '/transactions', label: 'Transactions', icon: ListOrdered },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function AppLayout({ children, onQuickAdd }) {
  const { settings, summary, toast, dismissToast } = useExpense();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-xs">
              <Compass className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                {settings.tripName || 'Delhi Trip'}
              </h1>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                <span className="truncate">{settings.destination || 'Delhi, India'}</span>
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Header Right Balance Chip + Add CTA */}
          <div className="flex items-center gap-2.5">
            <div className="hidden flex-col items-end sm:flex">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Balance
              </span>
              <span
                className={`tabular-nums text-sm font-bold ${
                  summary.isNegative ? 'text-red-600' : 'text-slate-900'
                }`}
              >
                {formatINR(summary.currentBalance)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onQuickAdd('payment')}
              className="hidden items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition-all hover:bg-indigo-700 active:scale-[0.98] md:inline-flex"
            >
              <Plus className="h-4 w-4" />
              <span>Add Entry</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 md:pb-12 md:pt-6">
        {children}
      </main>

      {/* Mobile Floating Action Button */}
      <button
        type="button"
        onClick={() => onQuickAdd('payment')}
        aria-label="Add transaction"
        className="fixed bottom-20 right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 transition-transform hover:bg-indigo-700 active:scale-95 md:hidden"
      >
        <Plus className="h-6 w-6" />
      </button>

      <MobileBottomNav />
      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
