import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useTransactionsMutations } from "./useTransactionsMutations";

export const useTransactionsManager = (onDataUpdate) => {
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [selectedIDs, setSelectedIDs] = useState([]);
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [selectAll, setSelectAll] = useState(false);
    const { token } = useOutletContext();
    const { bulkDeleteTransactions, deleteTransaction, bulkDeleteAllTransactions } = useTransactionsMutations(token);

    const handleOpenDrawer = (transaction = null) => {
        setSelectedTransaction(transaction);
        setIsDrawerOpen(true);
    }

    const handleCloseDrawer = () => {
        setIsDrawerOpen(false);
    }

    const handleTransactionClick = (transaction) => {
        handleOpenDrawer(transaction);
    }

    const handleCheckboxToggle = (transaction, e) => {
        if (e.target.checked) {
            setSelectedIDs(prev => [...prev, transaction.id]);
        } else {
            setSelectedIDs(prev => prev.filter((id) => id !== transaction.id));
        }
    }

    const handleSelectAllCheckboxes = (transactions, e) => {
        if (e.target.checked) {
            setSelectedIDs(transactions.map((t) => t.id));
        } else {
            setSelectedIDs([]);
            setSelectAll(false);
        }
    }

    const handleBulkDelete = async () => {
        try {

            if (selectedIDs.length === 0) return;

            if (selectAll) {
                await bulkDeleteAllTransactions();
            } else if (selectedIDs.length === 1) {
                await deleteTransaction(selectedIDs[0]);
            } else {
                await bulkDeleteTransactions(selectedIDs);
            }
            setSelectedIDs([]);
            setSelectAll(false);
            onDataUpdate();
        } catch (error) {
            console.error("Error al eliminar transacciones: ", error);
        }
    }


    return {
        isDrawerOpen,
        selectedIDs,
        selectedTransaction,
        handleOpenDrawer,
        handleCloseDrawer,
        handleTransactionClick,
        handleCheckboxToggle,
        handleSelectAllCheckboxes,
        handleBulkDelete,
        setSelectedIDs,
        selectAll,
        setSelectAll,
    }
}