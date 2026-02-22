import { Link } from "react-router-dom"
import TransactionDrawer from "./TransactionDrawer"
import Button from "../UI/Button"
import Checkbox from "../UI/Checkbox"

const formatDate = (dateString) => {
    const [year, month, day] = dateString.split('-');
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
}

const TransactionsTable = ({
    transactions,
    loading,
    error,
    variant = "dashboard",
    onDataUpdate,
    // props del padre que vienen del hook useTransactionsManager
    isDrawerOpen,
    selectedTransaction,
    handleOpenDrawer,
    handleCloseDrawer,
    handleTransactionClick,
    handleCheckboxToggle,
    handleSelectAllCheckboxes,
    selectedIDs,
    selectAll,
}) => {

    if (loading) return <div className="bg-white rounded-lg shadow p-6 w-full h-full flex items-center justify-center">Cargando transacciones...</div>
    if (error) return <div className="bg-white rounded-lg shadow p-6 w-full h-full flex items-center justify-center">Error: {error}</div>

    return (
        <>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex-1 min-h-0 flex flex-col overflow-hidden">
                {transactions.length > 0 && variant === "dashboard" && (
                    <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="text-lg font-bold text-gray-800">Últimas transacciones</h3>
                        <div className="flex gap-4 items-center">
                            <Button onClick={() => handleOpenDrawer()}>Añadir</Button>
                            <Link to="/transacciones" className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors">
                                Ver todas
                            </Link>
                        </div>
                    </div>
                )}
                {transactions.length === 0 ? (
                    <div className="p-10 text-center flex-1 flex flex-col items-center justify-center gap-4">
                        <p className="text-gray-400 text-sm">No hay transacciones registradas aún.</p>
                        <Button variant="primary" onClick={() => handleOpenDrawer()}>Añadir</Button>
                    </div>
                ) : (
                    <div className="overflow-auto flex-1 min-h-0">
                        <table className="w-full text-left border-collapse">
                            {variant === "full" && <thead className="sticky top-0 bg-white z-10 shadow-sm">
                                <tr className="bg-gray-50/50">
                                    <th className="px-6 py-4">
                                        <Checkbox className="flex items-center justify-center" checked={selectAll || (selectedIDs.length === transactions.length && transactions.length > 0)} onChange={(e) => handleSelectAllCheckboxes(transactions, e)} />
                                    </th>
                                    <th className="px-6 py-4">Negocio</th>
                                    <th className="px-6 py-4">Fecha</th>
                                    <th className="px-6 py-4">Categoría</th>
                                    <th className="px-6 py-4 text-right">Monto</th>
                                </tr>
                            </thead>}
                            <tbody className="divide-y divide-gray-200">
                                {transactions.map((t) => (
                                    <tr
                                        key={t.id}
                                        className="hover:bg-gray-50 transition-colors duration-150 cursor-pointer group"
                                        onClick={() => handleTransactionClick(t)}
                                    >
                                        {variant === "full" && <td onClick={(e) => e.stopPropagation()}>
                                            <Checkbox
                                                className="flex items-center justify-center w-full h-full"
                                                checked={selectAll || selectedIDs.includes(t.id)}
                                                onChange={(e) => handleCheckboxToggle(t, e)}
                                            />
                                        </td>}
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="font-semibold text-gray-900 text-sm truncate max-w-[150px] sm:max-w-[200px]" title={t.negocio}>
                                                {t.negocio}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {formatDate(t.fecha)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                                                {t.categoria}
                                            </span>
                                        </td>
                                        <td className={`px-6 py-4 whitespace-nowrap text-right text-sm font-bold ${t.tipo === 'abono' ? 'text-green-600' : 'text-gray-900'}`}>
                                            {t.tipo === 'abono' ? '+' : ''}${t.monto}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            <TransactionDrawer
                isOpen={isDrawerOpen}
                onClose={handleCloseDrawer}
                transaction={selectedTransaction}
                onSuccess={onDataUpdate}
            />
        </>
    )
}

export default TransactionsTable