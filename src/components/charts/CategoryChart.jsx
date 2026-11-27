import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatINR } from '../../utils/formatters';

function CategoryTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-lg">
      <div className="flex items-center gap-2 font-semibold text-slate-800">
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
        <span>{item.name}</span>
      </div>
      <div className="mt-1 flex items-center justify-between gap-4 text-slate-600">
        <span className="tabular-nums font-bold text-slate-900">{formatINR(item.value)}</span>
        <span className="tabular-nums font-medium">{item.percentage.toFixed(1)}%</span>
      </div>
    </div>
  );
}

export function CategoryChart({ data = [], emptyMessage = 'No payment data to display yet.' }) {
  if (!data.length) {
    return (
      <div className="flex h-60 flex-col items-center justify-center rounded-xl bg-slate-50 p-6 text-center">
        <p className="text-sm font-medium text-slate-600">{emptyMessage}</p>
        <p className="mt-1 text-xs text-slate-400">
          Record payments to visualize spending across categories.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-2">
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={82}
              paddingAngle={2}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip content={<CategoryTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="max-h-60 space-y-2.5 overflow-y-auto pr-1">
        {data.map((item) => (
          <div key={item.name} className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="flex min-w-0 items-center gap-2 font-medium text-slate-700">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="truncate">{item.name}</span>
              </span>
              <span className="tabular-nums shrink-0 font-semibold text-slate-900">
                {formatINR(item.value)}{' '}
                <span className="font-normal text-slate-400">({item.percentage.toFixed(0)}%)</span>
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.min(item.percentage, 100)}%`,
                  backgroundColor: item.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PaymentMethodChart({ data = [] }) {
  if (!data.length) {
    return (
      <div className="flex h-60 flex-col items-center justify-center rounded-xl bg-slate-50 p-6 text-center">
        <p className="text-sm font-medium text-slate-600">No payment method breakdown yet</p>
        <p className="mt-1 text-xs text-slate-400">
          Add payments using Cash, UPI, or Cards to compare spending channels.
        </p>
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 6, right: 18, left: 6, bottom: 6 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
          <XAxis
            type="number"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#64748b', fontSize: 11 }}
            tickFormatter={(val) => (val >= 1000 ? `₹${(val / 1000).toFixed(1)}k` : `₹${val}`)}
          />
          <YAxis
            type="category"
            dataKey="name"
            axisLine={false}
            tickLine={false}
            width={92}
            tick={{ fill: '#334155', fontSize: 12, fontWeight: 500 }}
          />
          <Tooltip content={<CategoryTooltip />} cursor={{ fill: '#f1f5f9' }} />
          <Bar dataKey="value" radius={[0, 8, 8, 0]} maxBarSize={26}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default CategoryChart;
