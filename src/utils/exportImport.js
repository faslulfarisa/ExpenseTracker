import { sanitizeCategories, sanitizeSettings, sanitizeTransaction } from '../services/storage';

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCSVContent(transactions = []) {
  const headers = [
    'Date',
    'Time',
    'Transaction Type',
    'Category',
    'Amount',
    'Payment Method',
    'Description',
  ];

  const rows = transactions.map((tx) => [
    tx.date || '',
    tx.time || '',
    tx.type === 'receipt' ? 'Receipt' : 'Payment',
    tx.category || '',
    Number(tx.amount || 0).toFixed(2),
    tx.paymentMethod || '',
    tx.description || '',
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');
}

export function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportTransactionsToCSV(transactions, tripName = 'delhi-trip') {
  const csv = buildCSVContent(transactions);
  const slug = tripName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'delhi-trip';
  const dateStr = new Date().toISOString().split('T')[0];
  downloadFile(csv, `${slug}-transactions-${dateStr}.csv`, 'text/csv;charset=utf-8;');
}

export function exportBackupToJSON({
  settings,
  transactions,
  categories,
  preferences = {},
  receiptImages = {},
  includeImages = true,
}) {
  const payload = {
    app: 'Delhi Trip Expense Tracker',
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    categories,
    preferences,
    transactions,
    receiptImages: includeImages ? receiptImages : {},
  };

  const json = JSON.stringify(payload, null, 2);
  const dateStr = new Date().toISOString().split('T')[0];
  downloadFile(json, `delhi-trip-backup-${dateStr}.json`, 'application/json;charset=utf-8;');
}

export function validateBackupJSON(rawData) {
  if (!rawData || typeof rawData !== 'object' || Array.isArray(rawData)) {
    return { valid: false, error: 'Backup file must be a valid JSON object.' };
  }

  if (!Array.isArray(rawData.transactions)) {
    return { valid: false, error: 'Backup file is missing a valid transactions array.' };
  }

  if (!rawData.settings || typeof rawData.settings !== 'object') {
    return { valid: false, error: 'Backup file is missing trip settings.' };
  }

  const sanitizedTransactions = [];
  for (let i = 0; i < rawData.transactions.length; i += 1) {
    const rawTx = rawData.transactions[i];
    const cleanTx = sanitizeTransaction(rawTx);
    if (!cleanTx) {
      return {
        valid: false,
        error: `Transaction #${i + 1} is invalid (requires valid type and amount > 0).`,
      };
    }
    sanitizedTransactions.push(cleanTx);
  }

  const sanitizedSettings = sanitizeSettings(rawData.settings);
  const sanitizedCategories = sanitizeCategories(rawData.categories);

  const validImages = {};
  if (rawData.receiptImages && typeof rawData.receiptImages === 'object') {
    for (const [txId, img] of Object.entries(rawData.receiptImages)) {
      if (
        img &&
        typeof img === 'object' &&
        typeof img.dataUrl === 'string' &&
        img.dataUrl.startsWith('data:image/')
      ) {
        validImages[txId] = {
          id: txId,
          dataUrl: img.dataUrl,
          name: typeof img.name === 'string' ? img.name : `receipt-${txId}.jpg`,
          type: typeof img.type === 'string' ? img.type : 'image/jpeg',
          size: Number(img.size) || img.dataUrl.length,
          updatedAt: typeof img.updatedAt === 'string' ? img.updatedAt : new Date().toISOString(),
        };
      }
    }
  }

  // Ensure hasReceiptImage matches restored images
  const normalizedTransactions = sanitizedTransactions.map((tx) => ({
    ...tx,
    hasReceiptImage: Boolean(validImages[tx.id]),
  }));

  return {
    valid: true,
    data: {
      settings: sanitizedSettings,
      categories: sanitizedCategories,
      preferences:
        rawData.preferences && typeof rawData.preferences === 'object' ? rawData.preferences : {},
      transactions: normalizedTransactions,
      receiptImages: validImages,
    },
  };
}
