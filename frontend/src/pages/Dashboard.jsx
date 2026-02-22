import FileUpload from '../components/Dashboard/FileUpload.jsx'
import TransactionsTable from '../components/Transactions/TransactionsTable.jsx'
import SpendingsChart from '../components/Dashboard/SpendingsChart.jsx'
import { useOutletContext } from 'react-router-dom'
import { useTransactions } from '../hooks/useTransactions.js'
import { useSpendings } from '../hooks/useSpendings.js'
import { useTransactionsManager } from '../hooks/useTransactionsManager.js'

function Dashboard() {
    const { token } = useOutletContext();
    const { transactions, loading, error, refetch } = useTransactions(token);

    const recentTransactions = transactions.slice(0, 5);
    const { chartData, loading: chartLoading, refetch: refetchChart } = useSpendings(token);

    const refreshAll = () => {
        refetch();
        refetchChart();
    };

    const manager = useTransactionsManager(refreshAll);

    return (
        <div className="w-full px-4 flex flex-col h-full">
            <header className="mb-6 flex-none">
                <h2 className="text-3xl font-bold text-slate-800">Dashboard</h2>
            </header>

            {/* Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-3 grid-rows-[auto_1fr] gap-6 flex-1 min-h-0 pb-2">

                <div className="md:col-span-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col justify-center">
                    <h3 className="text-gray-500 text-sm font-medium">Balance Total</h3>
                    <p className="text-3xl font-bold text-slate-800 mt-2">$24,500.00</p>
                    <span className="text-green-500 text-xs font-medium">+2.5% vs mes anterior</span>
                </div>

                <div className="md:col-span-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col justify-center">
                    <h3 className="text-gray-500 text-sm font-medium">Ingresos Mensuales</h3>
                    <p className="text-3xl font-bold text-slate-800 mt-2">$12,000.00</p>
                </div>

                <div className="md:col-span-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col justify-center">
                    <FileUpload token={token} onUploadSuccess={refreshAll} />
                </div>

                <div className="md:col-span-2 md:row-span-1 overflow-hidden flex flex-col">
                    <TransactionsTable
                        transactions={recentTransactions}
                        variant="dashboard"
                        loading={loading}
                        error={error}
                        onDataUpdate={refreshAll}
                        {...manager}
                    />
                </div>

                <div className="md:col-span-1 md:row-span-1 overflow-hidden flex flex-col h-full bg-white rounded-2xl shadow-sm border border-gray-100">
                    <SpendingsChart chartData={chartData} loading={chartLoading} />
                </div>
            </div>
        </div>
    )
}

export default Dashboard
