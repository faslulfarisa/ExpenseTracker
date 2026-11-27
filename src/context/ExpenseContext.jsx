import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_PAYMENT_CATEGORIES,
  DEFAULT_RECEIPT_CATEGORIES,
  DEFAULT_TRIP_SETTINGS,
} from '../constants/defaults';
import {
  clearAllReceiptImages,
  deleteReceiptImage,
  getAllReceiptImages,
  saveReceiptImage,
} from '../services/imageDb';
import {
  clearAllLocalStorage,
  loadCategories,
  loadPreferences,
  loadSettings,
  loadTransactions,
  sanitizeCategories,
  sanitizeSettings,
  saveCategories,
  savePreferences,
  saveSettings,
  saveTransactions,
} from '../services/storage';
import { calculateBalanceSummary, calculateBudgetProgress } from '../utils/calculations';
import { generateId } from '../utils/formatters';

const ExpenseContext = createContext(null);

export function ExpenseProvider({ children }) {
  const [transactions, setTransactions] = useState(() => loadTransactions());
  const [settings, setSettings] = useState(() => loadSettings());
  const [categories, setCategories] = useState(() => loadCategories());
  const [preferences, setPreferences] = useState(() => loadPreferences());
  const [receiptImages, setReceiptImages] = useState({});
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [toast, setToast] = useState(null);

  // Load receipt images from IndexedDB on mount
  useEffect(() => {
    let active = true;
    getAllReceiptImages().then((map) => {
      if (active) {
        setReceiptImages(map);
        setImagesLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist LocalStorage slices
  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveCategories(categories);
  }, [categories]);

  useEffect(() => {
    savePreferences(preferences);
  }, [preferences]);

  const showToast = useCallback((message, tone = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3200);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const summary = useMemo(
    () => calculateBalanceSummary(transactions, settings.openingBalance),
    [transactions, settings.openingBalance]
  );

  const budgetProgress = useMemo(
    () =>
      calculateBudgetProgress(
        settings.openingBalance,
        summary.totalReceipts,
        summary.totalPayments
      ),
    [settings.openingBalance, summary.totalReceipts, summary.totalPayments]
  );

  const addTransaction = useCallback(
    async (txInput, imageFile = null) => {
      const id = generateId();
      const now = new Date().toISOString();
      let hasReceiptImage = false;

      if (imageFile) {
        try {
          const savedRecord = await saveReceiptImage(id, imageFile);
          setReceiptImages((prev) => ({ ...prev, [id]: savedRecord }));
          hasReceiptImage = true;
        } catch (err) {
          showToast(err?.message || 'Could not save receipt photo, but transaction was recorded.', 'warning');
        }
      }

      const newTx = {
        id,
        type: txInput.type,
        amount: Math.round(Number(txInput.amount) * 100) / 100,
        category: txInput.category,
        date: txInput.date,
        time: txInput.time || '',
        description: (txInput.description || '').trim(),
        paymentMethod: txInput.paymentMethod,
        hasReceiptImage,
        createdAt: now,
        updatedAt: now,
      };

      setTransactions((prev) => [newTx, ...prev]);
      showToast(
        `${txInput.type === 'receipt' ? 'Receipt' : 'Payment'} added successfully`
      );
      return newTx;
    },
    [showToast]
  );

  const updateTransaction = useCallback(
    async (id, txInput, imageAction = { status: 'keep', file: null }) => {
      let updatedImageFlag;

      if (imageAction.status === 'replace' && imageAction.file) {
        try {
          const savedRecord = await saveReceiptImage(id, imageAction.file);
          setReceiptImages((prev) => ({ ...prev, [id]: savedRecord }));
          updatedImageFlag = true;
        } catch (err) {
          showToast(err?.message || 'Failed to update receipt photo.', 'error');
        }
      } else if (imageAction.status === 'remove') {
        await deleteReceiptImage(id);
        setReceiptImages((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
        updatedImageFlag = false;
      }

      setTransactions((prev) =>
        prev.map((tx) => {
          if (tx.id !== id) return tx;
          return {
            ...tx,
            type: txInput.type,
            amount: Math.round(Number(txInput.amount) * 100) / 100,
            category: txInput.category,
            date: txInput.date,
            time: txInput.time || '',
            description: (txInput.description || '').trim(),
            paymentMethod: txInput.paymentMethod,
            hasReceiptImage:
              typeof updatedImageFlag === 'boolean' ? updatedImageFlag : tx.hasReceiptImage,
            updatedAt: new Date().toISOString(),
          };
        })
      );

      showToast('Transaction updated');
    },
    [showToast]
  );

  const deleteTransaction = useCallback(
    async (id) => {
      await deleteReceiptImage(id);
      setReceiptImages((prev) => {
        if (!prev[id]) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
      setTransactions((prev) => prev.filter((tx) => tx.id !== id));
      showToast('Transaction deleted', 'info');
    },
    [showToast]
  );

  const updateSettings = useCallback(
    (nextSettings) => {
      const sanitized = sanitizeSettings(nextSettings);
      setSettings(sanitized);
      showToast('Trip settings saved');
      return sanitized;
    },
    [showToast]
  );

  const addCustomCategory = useCallback(
    (type, categoryName) => {
      const trimmed = (categoryName || '').trim();
      if (!trimmed) return { ok: false, error: 'Category name is required.' };
      const list = categories[type] || [];
      if (list.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
        return { ok: false, error: 'This category already exists.' };
      }

      setCategories((prev) => ({
        ...prev,
        [type]: [...(prev[type] || []), trimmed],
      }));
      showToast(`Added "${trimmed}" category`);
      return { ok: true, category: trimmed };
    },
    [categories, showToast]
  );

  const removeCustomCategory = useCallback(
    (type, categoryName) => {
      const defaults =
        type === 'receipt' ? DEFAULT_RECEIPT_CATEGORIES : DEFAULT_PAYMENT_CATEGORIES;
      if (defaults.includes(categoryName)) {
        showToast('Default categories cannot be removed.', 'warning');
        return false;
      }
      setCategories((prev) => ({
        ...prev,
        [type]: (prev[type] || []).filter((c) => c !== categoryName),
      }));
      showToast(`Removed "${categoryName}" category`, 'info');
      return true;
    },
    [showToast]
  );

  const importBackupData = useCallback(
    async (validatedData) => {
      await clearAllReceiptImages();
      const restoredImages = {};

      for (const [txId, imgRecord] of Object.entries(validatedData.receiptImages || {})) {
        try {
          const saved = await saveReceiptImage(txId, imgRecord.dataUrl);
          restoredImages[txId] = saved;
        } catch {
          // Skip individual image failure without aborting restore
        }
      }

      setReceiptImages(restoredImages);
      setSettings(sanitizeSettings(validatedData.settings));
      setCategories(sanitizeCategories(validatedData.categories));
      setPreferences(validatedData.preferences || {});
      setTransactions(validatedData.transactions);
      showToast('Backup restored successfully');
    },
    [showToast]
  );

  const resetApp = useCallback(async () => {
    clearAllLocalStorage();
    await clearAllReceiptImages();
    setTransactions([]);
    setSettings({ ...DEFAULT_TRIP_SETTINGS });
    setCategories({
      receipt: [...DEFAULT_RECEIPT_CATEGORIES],
      payment: [...DEFAULT_PAYMENT_CATEGORIES],
    });
    setPreferences({});
    setReceiptImages({});
    showToast('All trip data has been reset', 'info');
  }, [showToast]);

  const value = useMemo(
    () => ({
      transactions,
      settings,
      categories,
      preferences,
      receiptImages,
      imagesLoaded,
      summary,
      budgetProgress,
      toast,
      showToast,
      dismissToast,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      updateSettings,
      addCustomCategory,
      removeCustomCategory,
      importBackupData,
      resetApp,
      setPreferences,
    }),
    [
      transactions,
      settings,
      categories,
      preferences,
      receiptImages,
      imagesLoaded,
      summary,
      budgetProgress,
      toast,
      showToast,
      dismissToast,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      updateSettings,
      addCustomCategory,
      removeCustomCategory,
      importBackupData,
      resetApp,
    ]
  );

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
}

export function useExpense() {
  const ctx = useContext(ExpenseContext);
  if (!ctx) {
    throw new Error('useExpense must be used within an ExpenseProvider');
  }
  return ctx;
}
