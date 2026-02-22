import { useState } from 'react'
import api from '../api/axios';

export const useTransactionsMutations = (token) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const baseURL = 'transacciones/';

    // funcion de peticion generica
    const performRequest = async (url, method, body = null) => {
        setLoading(true);
        setError(null);
        try {
            const config = {
                method,
                headers: {
                    'Authorization': `Token ${token}`,
                },
            };

            if (body) {
                config.data = body;
            }
            const response = await api(url, config);

            if (method === 'DELETE') return true;

            return response.data;
        } catch (err) {
            const errorMessage = err.response?.data ? JSON.stringify(err.response.data) : err.message;
            setError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    };
    // funciones de creacion, actualizacion y eliminacion
    const createTransaction = (data) => {
        return performRequest(`${baseURL}`, 'POST', data);
    };

    const updateTransaction = (id, data) => {
        return performRequest(`${baseURL}${id}/`, 'PATCH', data);
    };

    const deleteTransaction = (id) => {
        return performRequest(`${baseURL}${id}/`, 'DELETE');
    };

    const bulkDeleteTransactions = (ids) => {
        return performRequest(`${baseURL}bulk-delete/`, 'POST', { ids });
    };
    const bulkDeleteAllTransactions = () => {
        return performRequest(`${baseURL}bulk-delete/`, 'POST', { selectAll: true })
    }

    return {
        loading,
        error,
        createTransaction,
        updateTransaction,
        deleteTransaction,
        bulkDeleteTransactions,
        bulkDeleteAllTransactions
    };
}