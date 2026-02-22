import React from 'react'
import { useOutletContext } from 'react-router-dom'
import TransactionsTable from '../components/Transactions/TransactionsTable.jsx'
import { useTransactions } from '../hooks/useTransactions.js'
import { useTransactionsManager } from '../hooks/useTransactionsManager.js'
import Button from '../components/UI/Button.jsx'
import Pagination from '../components/UI/Pagination.jsx'
import TransactionsManager from '../components/Transactions/TransactionsManager.jsx'

const Transacciones = () => {

    const { token } = useOutletContext();
    const { transactions, loading, error, refetch, page, setPage, hasNext, hasPrevious, totalPages, updateFilters, count, pageSize } = useTransactions(token);
    const manager = useTransactionsManager(refetch);

    return (
        <div className='h-full flex flex-col gap-4'>
            <header className="flex-none space-y-4">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold">Transacciones</h1>
                </div>
                <TransactionsManager onFilterChange={updateFilters} token={token} count={count} {...manager} transactions={transactions} pageSize={pageSize} />
            </header>

            <TransactionsTable
                transactions={transactions}
                loading={loading}
                error={error}
                onDataUpdate={refetch}
                variant="full"
                {...manager}

            />
            {count > pageSize && <Pagination
                page={page}
                setPage={setPage}
                hasNext={hasNext}
                hasPrevious={hasPrevious}
                totalPages={totalPages}
            />}
        </div>
    )
}

export default Transacciones