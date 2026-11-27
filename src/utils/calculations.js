import { CATEGORY_COLORS, PAYMENT_METHOD_COLORS } from '../constants/defaults';
import { getTodayISO } from './formatters';

export function calculateBalanceSummary(transactions = [], openingBalance = 0) {
  const safeOpening = Number(openingBalance) || 0;
  let totalReceipts = 0;
  let totalPayments = 0;

  for (const tx of transactions) {
    const amount = Number(tx.amount) || 0;
    if (tx.type === 'receipt') {
      totalReceipts += amount;
    } else if (tx.type === 'payment') {
      totalPayments += amount;
    }
  }

  const currentBalance = safeOpening + totalReceipts - totalPayments;

  return {
    openingBalance: safeOpening,
    totalReceipts,
    totalPayments,
    currentBalance,
    isNegative: currentBalance < 0,
  };
}

export function calculateBudgetProgress(openingBalance = 0, totalReceipts = 0, totalPayments = 0) {
  const safeOpening = Number(openingBalance) || 0;
  const safeReceipts = Number(totalReceipts) || 0;
  const safePayments = Number(totalPayments) || 0;

  const totalBudget = safeOpening + safeReceipts;
  const remainingBudget = totalBudget - safePayments;

  let percentageUsed = 0;
  if (totalBudget > 0) {
    percentageUsed = (safePayments / totalBudget) * 100;
  } else if (safePayments > 0) {
    percentageUsed = 100;
  }

  const isExceeded = remainingBudget < 0 || (totalBudget <= 0 && safePayments > 0);
  const isWarning = !isExceeded && percentageUsed >= 80;

  return {
    totalBudget,
    spent: safePayments,
    remainingBudget,
    percentageUsed,
    clampedPercentage: Math.min(Math.max(percentageUsed, 0), 100),
    isWarning,
    isExceeded,
  };
}

export function getDateRangeForPreset(preset, customStart = '', customEnd = '') {
  const today = getTodayISO();

  if (preset === 'today') {
    return { startDate: today, endDate: today };
  }

  if (preset === 'week') {
    const now = new Date(`${today}T00:00:00`);
    const day = now.getDay(); // 0 = Sunday
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diffToMonday);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    return {
      startDate: monday.toISOString().split('T')[0],
      endDate: sunday.toISOString().split('T')[0],
    };
  }

  if (preset === 'month') {
    const [year, month] = today.split('-');
    const lastDay = new Date(Number(year), Number(month), 0).getDate();
    return {
      startDate: `${year}-${month}-01`,
      endDate: `${year}-${month}-${String(lastDay).padStart(2, '0')}`,
    };
  }

  if (preset === 'custom') {
    return { startDate: customStart || '', endDate: customEnd || '' };
  }

  return { startDate: '', endDate: '' };
}

export function filterTransactions(transactions = [], filters = {}) {
  const {
    search = '',
    type = 'all',
    category = 'all',
    paymentMethod = 'all',
    startDate = '',
    endDate = '',
    sort = 'newest',
  } = filters;

  const query = search.trim().toLowerCase();

  const filtered = transactions.filter((tx) => {
    if (type !== 'all' && tx.type !== type) return false;
    if (category !== 'all' && tx.category !== category) return false;
    if (paymentMethod !== 'all' && tx.paymentMethod !== paymentMethod) return false;
    if (startDate && tx.date < startDate) return false;
    if (endDate && tx.date > endDate) return false;

    if (query) {
      const searchable = [
        tx.description || '',
        tx.category || '',
        tx.paymentMethod || '',
        String(tx.amount || ''),
        tx.date || '',
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(query)) return false;
    }

    return true;
  });

  filtered.sort((a, b) => {
    const aKey = `${a.date || ''}T${a.time || '00:00'}`;
    const bKey = `${b.date || ''}T${b.time || '00:00'}`;
    if (aKey !== bKey) {
      return sort === 'oldest' ? aKey.localeCompare(bKey) : bKey.localeCompare(aKey);
    }
    const aCreated = a.createdAt || '';
    const bCreated = b.createdAt || '';
    return sort === 'oldest'
      ? aCreated.localeCompare(bCreated)
      : bCreated.localeCompare(aCreated);
  });

  return filtered;
}

export function calculateAnalytics(transactions = [], openingBalance = 0) {
  const summary = calculateBalanceSummary(transactions, openingBalance);
  const payments = transactions.filter((tx) => tx.type === 'payment');
  const receipts = transactions.filter((tx) => tx.type === 'receipt');

  let highestExpense = null;
  for (const tx of payments) {
    if (!highestExpense || Number(tx.amount) > Number(highestExpense.amount)) {
      highestExpense = tx;
    }
  }

  // Unique days with payments or total span of days in filtered payments
  const paymentDates = new Set(payments.map((tx) => tx.date).filter(Boolean));
  let daySpan = paymentDates.size;
  if (paymentDates.size > 1) {
    const sortedDates = Array.from(paymentDates).sort();
    const first = new Date(`${sortedDates[0]}T00:00:00`);
    const last = new Date(`${sortedDates[sortedDates.length - 1]}T00:00:00`);
    const diff = Math.round((last - first) / (1000 * 60 * 60 * 24)) + 1;
    if (diff > 0) daySpan = diff;
  }
  const averageDailyExpense = daySpan > 0 ? summary.totalPayments / daySpan : 0;

  // Expense breakdown by category
  const categoryTotals = {};
  for (const tx of payments) {
    const cat = tx.category || 'Other';
    categoryTotals[cat] = (categoryTotals[cat] || 0) + (Number(tx.amount) || 0);
  }
  const categoryBreakdown = Object.entries(categoryTotals)
    .map(([name, value], idx) => ({
      name,
      value,
      percentage: summary.totalPayments > 0 ? (value / summary.totalPayments) * 100 : 0,
      color: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
    }))
    .sort((a, b) => b.value - a.value);

  // Expense breakdown by payment method
  const methodTotals = {};
  for (const tx of payments) {
    const method = tx.paymentMethod || 'Other';
    methodTotals[method] = (methodTotals[method] || 0) + (Number(tx.amount) || 0);
  }
  const paymentMethodBreakdown = Object.entries(methodTotals)
    .map(([name, value]) => ({
      name,
      value,
      percentage: summary.totalPayments > 0 ? (value / summary.totalPayments) * 100 : 0,
      color: PAYMENT_METHOD_COLORS[name] || '#64748b',
    }))
    .sort((a, b) => b.value - a.value);

  // Daily trend (both payments and receipts)
  const dailyMap = {};
  for (const tx of transactions) {
    const date = tx.date;
    if (!date) continue;
    if (!dailyMap[date]) {
      dailyMap[date] = { date, payments: 0, receipts: 0 };
    }
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'payment') {
      dailyMap[date].payments += amt;
    } else if (tx.type === 'receipt') {
      dailyMap[date].receipts += amt;
    }
  }
  const dailyTrend = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date));

  return {
    ...summary,
    paymentCount: payments.length,
    receiptCount: receipts.length,
    highestExpense,
    averageDailyExpense,
    activeExpenseDays: daySpan,
    categoryBreakdown,
    paymentMethodBreakdown,
    dailyTrend,
  };
}
