import { useState, useEffect, useCallback, useRef } from "react";
import api from '../api/axios';


export const useTransactions = (token) => {

    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [count, setCount] = useState(0);
    const [hasNext, setHasNext] = useState(false);
    const [hasPrevious, setHasPrevious] = useState(false);
    const [filters, setFilters] = useState({
        search: '',
        tipo: '',
        categoria: '',
        fecha_inicio: '',
        fecha_fin: '',
    });
    const [pageSize, setPageSize] = useState(1);

    const totalPages = Math.ceil(count / pageSize);

    // Ref para guardar los filtros actuales y evitar loops
    const filtersRef = useRef(filters);

    // Cuando cambian los filtros, resetear a página 1
    const updateFilters = useCallback((newFilters) => {
        filtersRef.current = newFilters;
        setFilters(prev => {
            const hasChanges = Object.keys(newFilters).some(key => prev[key] !== newFilters[key]);
            return hasChanges ? newFilters : prev;
        });
        setPage(1);
    }, []);

    const fetchTransactions = useCallback(async () => {
        if (!token) return;
        try {
            setLoading(true);

            // Construir params limpiando valores vacíos
            const params = { page };
            Object.entries(filtersRef.current).forEach(([key, value]) => {
                if (value !== "" && value !== null && value !== undefined) {
                    params[key] = value;
                }
            });

            const response = await api.get('transacciones/', {
                headers: {
                    'Authorization': `Token ${token}`
                },
                params
            });
            setTransactions(response.data.results);
            setCount(response.data.count);
            setHasNext(response.data.next !== null);
            setHasPrevious(response.data.previous !== null);
            setError(null);
            setPageSize(response.data.page_size);
        } catch (err) {
            setError(err.message || 'Error al obtener transacciones');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [token, page, filters]);

    useEffect(() => {
        fetchTransactions();
    }, [fetchTransactions]);

    return {
        transactions,
        loading,
        error,
        refetch: fetchTransactions,
        count,
        totalPages,
        page,
        setPage,
        hasNext,
        hasPrevious,
        filters,
        updateFilters,
        pageSize,
    };
}