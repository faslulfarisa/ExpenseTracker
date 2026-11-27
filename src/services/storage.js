import {
  DEFAULT_PAYMENT_CATEGORIES,
  DEFAULT_RECEIPT_CATEGORIES,
  DEFAULT_TRIP_SETTINGS,
  PAYMENT_METHODS,
} from '../constants/defaults';
import { generateId, getTodayISO } from '../utils/formatters';

const KEYS = {
  TRANSACTIONS: 'delhi_trip_transactions_v1',
  SETTINGS: 'delhi_trip_settings_v1',
  CATEGORIES: 'delhi_trip_categories_v1',
  PREFERENCES: 'delhi_trip_preferences_v1',
};

function safeReadJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function sanitizeTransaction(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const type = raw.type === 'receipt' || raw.type === 'payment' ? raw.type : null;
  const amount = Number(raw.amount);
  if (!type || !Number.isFinite(amount) || amount <= 0) return null;

  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : generateId(),
    type,
    amount: Math.round(amount * 100) / 100,
    category:
      typeof raw.category === 'string' && raw.category.trim()
        ? raw.category.trim()
        : type === 'receipt'
        ? 'Other Receipt'
        : 'Other',
    date:
      typeof raw.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.date)
        ? raw.date
        : getTodayISO(),
    time:
      typeof raw.time === 'string' && /^\d{2}:\d{2}$/.test(raw.time) ? raw.time : '',
    description: typeof raw.description === 'string' ? raw.description : '',
    paymentMethod:
      typeof raw.paymentMethod === 'string' && raw.paymentMethod.trim()
        ? raw.paymentMethod.trim()
        : PAYMENT_METHODS[0],
    hasReceiptImage: Boolean(raw.hasReceiptImage),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
  };
}

export function sanitizeSettings(raw) {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_TRIP_SETTINGS };
  const opening = Number(raw.openingBalance);
  return {
    tripName:
      typeof raw.tripName === 'string' && raw.tripName.trim()
        ? raw.tripName.trim()
        : DEFAULT_TRIP_SETTINGS.tripName,
    destination:
      typeof raw.destination === 'string' && raw.destination.trim()
        ? raw.destination.trim()
        : DEFAULT_TRIP_SETTINGS.destination,
    openingBalance: Number.isFinite(opening) && opening >= 0 ? Math.round(opening * 100) / 100 : 0,
    startDate:
      typeof raw.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.startDate)
        ? raw.startDate
        : DEFAULT_TRIP_SETTINGS.startDate,
    endDate:
      typeof raw.endDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.endDate)
        ? raw.endDate
        : DEFAULT_TRIP_SETTINGS.endDate,
  };
}

export function sanitizeCategories(raw) {
  const defaultCats = {
    receipt: [...DEFAULT_RECEIPT_CATEGORIES],
    payment: [...DEFAULT_PAYMENT_CATEGORIES],
  };
  if (!raw || typeof raw !== 'object') return defaultCats;

  const normalizeList = (arr, defaults) => {
    if (!Array.isArray(arr)) return [...defaults];
    const clean = arr
      .filter((item) => typeof item === 'string' && item.trim())
      .map((item) => item.trim());
    const merged = Array.from(new Set([...defaults, ...clean]));
    return merged.length > 0 ? merged : [...defaults];
  };

  return {
    receipt: normalizeList(raw.receipt, DEFAULT_RECEIPT_CATEGORIES),
    payment: normalizeList(raw.payment, DEFAULT_PAYMENT_CATEGORIES),
  };
}

export function loadTransactions() {
  const raw = safeReadJSON(KEYS.TRANSACTIONS, []);
  if (!Array.isArray(raw)) return [];
  return raw.map(sanitizeTransaction).filter(Boolean);
}

export function saveTransactions(transactions) {
  return safeWriteJSON(KEYS.TRANSACTIONS, transactions);
}

export function loadSettings() {
  const raw = safeReadJSON(KEYS.SETTINGS, null);
  return sanitizeSettings(raw);
}

export function saveSettings(settings) {
  return safeWriteJSON(KEYS.SETTINGS, sanitizeSettings(settings));
}

export function loadCategories() {
  const raw = safeReadJSON(KEYS.CATEGORIES, null);
  return sanitizeCategories(raw);
}

export function saveCategories(categories) {
  return safeWriteJSON(KEYS.CATEGORIES, sanitizeCategories(categories));
}

export function loadPreferences() {
  const raw = safeReadJSON(KEYS.PREFERENCES, {});
  return raw && typeof raw === 'object' ? raw : {};
}

export function savePreferences(preferences) {
  return safeWriteJSON(KEYS.PREFERENCES, preferences);
}

export function clearAllLocalStorage() {
  try {
    Object.values(KEYS).forEach((key) => window.localStorage.removeItem(key));
    return true;
  } catch {
    return false;
  }
}
