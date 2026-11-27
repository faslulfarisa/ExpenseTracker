import React, { useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ExpenseProvider, useExpense } from './context/ExpenseContext';
import AppLayout from './components/layout/AppLayout';
import DashboardPage from './pages/DashboardPage';
import TransactionsPage from './pages/TransactionsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import {
  AddTransactionModal,
  EditTransactionModal,
} from './components/transactions/TransactionModal';
import ReceiptViewer from './components/transactions/ReceiptViewer';
import ConfirmationDialog from './components/common/ConfirmationDialog';
import { formatINR } from './utils/formatters';

function AppShell() {
  const { receiptImages, deleteTransaction } = useExpense();

  const [addModal, setAddModal] = useState({ open: false, type: 'payment' });
  const [editTx, setEditTx] = useState(null);
  const [viewerTx, setViewerTx] = useState(null);
  const [deleteTx, setDeleteTx] = useState(null);

  const openAddModal = (type = 'payment') => setAddModal({ open: true, type });
  const closeAddModal = () => setAddModal((prev) => ({ ...prev, open: false }));

  const handleConfirmDelete = async () => {
    if (!deleteTx) return;
    await deleteTransaction(deleteTx.id);
    setDeleteTx(null);
  };

  return (
    <AppLayout onQuickAdd={openAddModal}>
      <Routes>
        <Route
          path="/"
          element={
            <DashboardPage
              onAddTransaction={openAddModal}
              onEditTransaction={(tx) => setEditTx(tx)}
              onDeleteTransaction={(tx) => setDeleteTx(tx)}
              onViewReceipt={(tx) => setViewerTx(tx)}
            />
          }
        />
        <Route
          path="/transactions"
          element={
            <TransactionsPage
              onAddTransaction={openAddModal}
              onEditTransaction={(tx) => setEditTx(tx)}
              onDeleteTransaction={(tx) => setDeleteTx(tx)}
              onViewReceipt={(tx) => setViewerTx(tx)}
            />
          }
        />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Add Transaction Modal */}
      <AddTransactionModal
        isOpen={addModal.open}
        initialType={addModal.type}
        onClose={closeAddModal}
      />

      {/* Edit Transaction Modal */}
      <EditTransactionModal
        isOpen={Boolean(editTx)}
        transaction={editTx}
        onClose={() => setEditTx(null)}
      />

      {/* Receipt Photo Viewer */}
      <ReceiptViewer
        isOpen={Boolean(viewerTx)}
        transaction={viewerTx}
        imageRecord={viewerTx ? receiptImages[viewerTx.id] : null}
        onClose={() => setViewerTx(null)}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={Boolean(deleteTx)}
        title="Delete transaction?"
        message={
          deleteTx
            ? `Are you sure you want to delete this ${deleteTx.type} (${deleteTx.category} — ${formatINR(
                deleteTx.amount
              )})? Your balance will be recalculated immediately.`
            : ''
        }
        confirmLabel="Delete Transaction"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTx(null)}
      />
    </AppLayout>
  );
}

export default function App() {
  return (
    <HashRouter>
      <ExpenseProvider>
        <AppShell />
      </ExpenseProvider>
    </HashRouter>
  );
}
