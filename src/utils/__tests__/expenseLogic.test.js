import { describe, expect, it } from 'vitest';
import {
  calculateAnalytics,
  calculateBalanceSummary,
  calculateBudgetProgress,
  filterTransactions,
} from '../calculations';
import { buildCSVContent, validateBackupJSON } from '../exportImport';
import { formatINR, getTripDaysCount, validateReceiptImageFile } from '../formatters';
import { sanitizeSettings, sanitizeTransaction } from '../../services/storage';

describe('Balance and Budget Calculations', () => {
  it('calculates current balance accurately from opening balance, receipts, and payments', () => {
    const txs = [
      { id: '1', type: 'receipt', amount: 2000, date: '2026-11-20', category: 'Budget Added' },
      { id: '2', type: 'payment', amount: 1500, date: '2026-11-20', category: 'Food' },
      { id: '3', type: 'payment', amount: 500, date: '2026-11-21', category: 'Local Transportation' },
    ];
    const summary = calculateBalanceSummary(txs, 10000);
    expect(summary.openingBalance).toBe(10000);
    expect(summary.totalReceipts).toBe(2000);
    expect(summary.totalPayments).toBe(2000);
    expect(summary.currentBalance).toBe(10000);
    expect(summary.isNegative).toBe(false);
  });

  it('recalculates properly when a transaction is edited or removed without double counting', () => {
    const initial = [
      { id: '1', type: 'receipt', amount: 2000, date: '2026-11-20' },
      { id: '2', type: 'payment', amount: 1500, date: '2026-11-21' },
    ];
    expect(calculateBalanceSummary(initial, 10000).currentBalance).toBe(10500);

    // Edit payment from 1500 to 2500
    const edited = initial.map((tx) => (tx.id === '2' ? { ...tx, amount: 2500 } : tx));
    expect(calculateBalanceSummary(edited, 10000).currentBalance).toBe(9500);

    // Delete receipt
    const afterDelete = edited.filter((tx) => tx.id !== '1');
    expect(calculateBalanceSummary(afterDelete, 10000).currentBalance).toBe(7500);
  });

  it('flags negative balance when payments exceed available funds', () => {
    const txs = [{ id: '1', type: 'payment', amount: 6500, date: '2026-11-20' }];
    const summary = calculateBalanceSummary(txs, 5000);
    expect(summary.currentBalance).toBe(-1500);
    expect(summary.isNegative).toBe(true);
    expect(formatINR(summary.currentBalance)).toBe('-₹1,500');
  });

  it('triggers budget warnings at 80% and exceeded state above 100%', () => {
    const ok = calculateBudgetProgress(25000, 0, 10000);
    expect(ok.percentageUsed).toBe(40);
    expect(ok.isWarning).toBe(false);
    expect(ok.isExceeded).toBe(false);

    const warning = calculateBudgetProgress(10000, 0, 8000);
    expect(warning.percentageUsed).toBe(80);
    expect(warning.isWarning).toBe(true);
    expect(warning.isExceeded).toBe(false);

    const exceeded = calculateBudgetProgress(10000, 2000, 13000);
    expect(exceeded.totalBudget).toBe(12000);
    expect(exceeded.remainingBudget).toBe(-1000);
    expect(exceeded.isWarning).toBe(false);
    expect(exceeded.isExceeded).toBe(true);
  });
});

describe('Filtering, Sorting, and Analytics', () => {
  const sampleTxs = [
    {
      id: '1',
      type: 'payment',
      amount: 1200,
      category: 'Food',
      paymentMethod: 'UPI',
      date: '2026-11-20',
      time: '12:30',
      description: 'Lunch at Connaught Place',
    },
    {
      id: '2',
      type: 'receipt',
      amount: 5000,
      category: 'Family Contribution',
      paymentMethod: 'Bank Transfer',
      date: '2026-11-21',
      time: '09:00',
      description: 'Extra trip funds',
    },
    {
      id: '3',
      type: 'payment',
      amount: 3500,
      category: 'Hotel / Accommodation',
      paymentMethod: 'Credit Card',
      date: '2026-11-21',
      time: '15:00',
      description: 'Hotel booking',
    },
  ];

  it('filters by search, type, category, payment method, and date range', () => {
    expect(filterTransactions(sampleTxs, { type: 'payment' })).toHaveLength(2);
    expect(filterTransactions(sampleTxs, { search: 'connaught' })).toHaveLength(1);
    expect(filterTransactions(sampleTxs, { paymentMethod: 'Credit Card' })).toHaveLength(1);
    expect(
      filterTransactions(sampleTxs, { startDate: '2026-11-21', endDate: '2026-11-21' })
    ).toHaveLength(2);
  });

  it('sorts newest to oldest and oldest to newest', () => {
    const newest = filterTransactions(sampleTxs, { sort: 'newest' });
    expect(newest.map((t) => t.id)).toEqual(['3', '2', '1']);

    const oldest = filterTransactions(sampleTxs, { sort: 'oldest' });
    expect(oldest.map((t) => t.id)).toEqual(['1', '2', '3']);
  });

  it('computes analytics correctly', () => {
    const analytics = calculateAnalytics(sampleTxs, 10000);
    expect(analytics.totalPayments).toBe(4700);
    expect(analytics.totalReceipts).toBe(5000);
    expect(analytics.highestExpense?.id).toBe('3');
    expect(analytics.averageDailyExpense).toBe(2350);
    expect(analytics.categoryBreakdown[0].name).toBe('Hotel / Accommodation');
    expect(analytics.paymentMethodBreakdown).toHaveLength(2);
    expect(analytics.dailyTrend).toHaveLength(2);
  });
});

describe('Export, Import Validation, and Helpers', () => {
  it('builds escaped CSV with required columns', () => {
    const csv = buildCSVContent([
      {
        date: '2026-11-22',
        time: '14:15',
        type: 'payment',
        category: 'Food',
        amount: 450,
        paymentMethod: 'Cash',
        description: 'Chole Bhature, Old Delhi',
      },
    ]);
    const lines = csv.split('\r\n');
    expect(lines[0]).toBe('Date,Time,Transaction Type,Category,Amount,Payment Method,Description');
    expect(lines[1]).toBe('2026-11-22,14:15,Payment,Food,450.00,Cash,"Chole Bhature, Old Delhi"');
  });

  it('validates JSON backup files strictly', () => {
    const invalid = validateBackupJSON({ transactions: 'bad' });
    expect(invalid.valid).toBe(false);

    const invalidTx = validateBackupJSON({
      settings: { tripName: 'Delhi Trip' },
      transactions: [{ type: 'payment', amount: -50 }],
    });
    expect(invalidTx.valid).toBe(false);

    const valid = validateBackupJSON({
      settings: { tripName: 'Delhi Trip', destination: 'Delhi, India', openingBalance: 15000 },
      transactions: [
        {
          id: 'tx-1',
          type: 'payment',
          amount: 500,
          category: 'Food',
          date: '2026-11-22',
          paymentMethod: 'UPI',
          description: 'Snacks',
        },
      ],
    });
    expect(valid.valid).toBe(true);
    expect(valid.data.settings.openingBalance).toBe(15000);
    expect(valid.data.transactions).toHaveLength(1);
  });

  it('validates supported receipt image formats and sanitizes corrupted storage data', () => {
    expect(
      validateReceiptImageFile({ name: 'bill.jpg', type: 'image/jpeg', size: 1024 }).valid
    ).toBe(true);
    expect(
      validateReceiptImageFile({ name: 'bill.webp', type: 'image/webp', size: 1024 }).valid
    ).toBe(true);
    expect(
      validateReceiptImageFile({ name: 'doc.pdf', type: 'application/pdf', size: 1024 }).valid
    ).toBe(false);

    expect(sanitizeTransaction({ type: 'payment', amount: -10 })).toBeNull();
    expect(sanitizeSettings(null).tripName).toBe('Delhi Trip');
    expect(getTripDaysCount('2026-11-20', '2026-11-24')).toBe(5);
  });
});
