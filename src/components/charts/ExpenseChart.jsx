import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatINR, formatShortDate } from '../../utils/formatters';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-lg">
      {label && <p className="mb-1.5 font-semibold text-slate-800">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-600">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: entry.color || entry.payload?.color }}
              />
              {entry.name}
            </span>
            <span className="tabular-nums font-bold text-slate-900">
              {formatINR(entry.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ExpenseChart({ totalReceipts, totalPayments, currentBalance }) {
  const data = [
    { name: 'Receipts', amount: totalReceipts, color: '#10b981' },
    { name: 'Payments', amount: totalPayments, color: '#f43f5e' },
    {
      name: 'Balance',
      amount: currentBalance,
      color: currentBalance < 0 ? '#ef4444' : '#4f46e5',
    },
  ];

  const hasAnyValue = totalReceipts > 0 || totalPayments > 0 || currentBalance !== 0;

  if (!hasAnyValue) {
    return (
      <div className="flex h-60 flex-col items-center justify-center rounded-xl bg-slate-50 p-6 text-center">
        <p className="text-sm font-medium text-slate-600">No financial activity yet</p>
        <p className="mt-1 text-xs text-slate-400">
          Set an opening balance or add a receipt/payment to view the overview chart.
        </p>
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#475569', fontSize: 12, fontWeight: 500 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            width={64}
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickFormatter={(val) =>
              Math.abs(val) >= 1000 ? `₹${(val / 1000).toFixed(1)}k` : `₹${val}`
            }
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f1f5f9' }} />
          <Bar dataKey="amount" name="Amount" radius={[10, 10, 0, 0]} maxBarSize={56}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DailyTrendChart({ dailyTrend = [] }) {
  if (!dailyTrend.length) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-xl bg-slate-50 p-6 text-center">
        <p className="text-sm font-medium text-slate-600">No daily data in this range</p>
        <p className="mt-1 text-xs text-slate-400">
          Adjust your date filter or add transactions to see daily spending trends.
        </p>
      </div>
    );
  }

  const chartData = dailyTrend.map((d) => ({
    ...d,
    label: formatShortDate(d.date),
  }));

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#475569', fontSize: 11 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            width={60}
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickFormatter={(val) => (val >= 1000 ? `₹${(val / 1000).toFixed(1)}k` : `₹${val}`)}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f1f5f9' }} />
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
          <Bar
            dataKey="receipts"
            name="Receipts"
            fill="#10b981"
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
          />
          <Bar
            dataKey="payments"
            name="Payments"
            fill="#f43f5e"
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default ExpenseChart;
