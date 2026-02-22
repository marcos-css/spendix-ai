import { useState, useEffect } from 'react';
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/solid';
import Checkbox from '../UI/Checkbox';
import api from '../../api/axios';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { ChevronDownIcon } from '@heroicons/react/24/solid';
import { ArrowDownTrayIcon } from '@heroicons/react/24/solid';
import Button from '../UI/Button';
import { RiFileExcel2Fill } from "react-icons/ri";
import { FaFileCsv } from "react-icons/fa6";
import { TrashIcon } from '@heroicons/react/24/outline';

const TIPO_OPTIONS = [
    { value: 'cargo', label: 'Cargo' },
    { value: 'abono', label: 'Abono' },
];

const TransactionsManager = ({ onFilterChange, token, count, handleOpenDrawer, selectedIDs, handleBulkDelete, selectAll, setSelectAll, transactions, pageSize, setSelectedIDs }) => {
    const [search, setSearch] = useState('');
    const [tipos, setTipos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [fechaInicio, setFechaInicio] = useState('');
    const [fechaFin, setFechaFin] = useState('');
    const [categoriaOptions, setCategoriaOptions] = useState([]);

    // se obtienen las categorias que tiene el usuario
    useEffect(() => {
        const fetchCategories = async () => {
            if (!token) return;
            try {
                const response = await api.get('transacciones/categorias/', {
                    headers: { 'Authorization': `Token ${token}` }
                });
                setCategoriaOptions(response.data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchCategories();
    }, [token]);

    // agrega y quita valores del arreglo de filtros
    const toggleSelectionFilters = (setSelected, value) => {
        setSelected(prev => {
            const isSelected = prev.includes(value);
            return isSelected
                ? prev.filter(item => item !== value)
                : [...prev, value];
        });
    };

    // al cambiar cualquier filtro se espera 400ms para ejecutar la peticion 
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            onFilterChange({
                search,
                tipo: tipos.join(','),
                categoria: categorias.join(','),
                fecha_inicio: fechaInicio,
                fecha_fin: fechaFin,
            });
        }, 400);

        return () => clearTimeout(timeoutId);
    }, [search, tipos, categorias, fechaInicio, fechaFin]);

    // Verificar si hay filtros activos
    const hasActiveFilters = tipos.length > 0 || categorias.length > 0 || fechaInicio || fechaFin;

    const handleExport = async (filter = 'csv') => {
        try {
            const response = await api.get('transacciones/export/', {
                headers: { 'Authorization': `Token ${token}` },
                params: {
                    search,
                    tipo: tipos.join(','),
                    categoria: categorias.join(','),
                    fecha_inicio: fechaInicio,
                    fecha_fin: fechaFin,
                    file_format: filter,
                },
                responseType: 'blob',
            });

            const contentDisposition = response.headers['content-disposition'];
            const filename = contentDisposition
                ? contentDisposition.split('filename=')[1].replace(/"/g, '')
                : 'transacciones.csv'; // si no se encuentra el nombre del archivo se le asigna uno por defecto

            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error(error);
        }
    }

    const handleSelectAllTransactions = () => {
        if (selectAll) {
            setSelectAll(false);
            setSelectedIDs([]);
        } else {
            setSelectAll(true);
        }
    }
    if (count === 0) return;
    return (
        <div className="flex flex-col gap-3">
            {/* Fila 1: Buscador + Fechas */}
            <div className="flex flex-wrap gap-3 items-center">
                <div className="relative flex-1 min-w-[200px]">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <MagnifyingGlassIcon className="size-5 text-gray-400" />
                    </div>
                    <input
                        type="text"
                        placeholder="Buscar transacciones..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="block w-full pl-10 p-3 border border-gray-300 rounded-lg bg-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm transition"
                    />
                </div>
                <Menu>
                    <MenuButton disabled={!count} className="p-3 border border-gray-300 rounded-lg text-sm outline-none flex items-center gap-2 bg-white cursor-pointer hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white">
                        Exportar
                        <ArrowDownTrayIcon className="size-5 text-gray-400" />
                    </MenuButton>
                    <MenuItems className="bg-white border border-gray-300 rounded-lg outline-none z-10 shadow-md divide divide-y divide-gray-200 " transition anchor="bottom start">
                        <MenuItem>

                            <button className="w-full flex flex-row items-center py-4 px-6 hover:bg-gray-100 cursor-pointer transition-colors gap-2" onClick={() => handleExport('csv')}>  <FaFileCsv size={20} className="text-gray-600" /> Exportar CSV</button>
                        </MenuItem>
                        <MenuItem>
                            <button className="w-full flex flex-row items-center py-4 px-6 hover:bg-gray-100 cursor-pointer transition-colors gap-2" onClick={() => handleExport('excel')}> <RiFileExcel2Fill size={20} className="text-gray-600" /> Exportar Excel</button>
                        </MenuItem>
                    </MenuItems>
                </Menu>

                <Button variant="primary" onClick={() => handleOpenDrawer()}>Añadir</Button>

            </div>

            {/* dropdowns, input de fecha y contador de transacciones*/}
            <div className="flex flex-wrap gap-6 items-center">
                {/* Tipo */}
                <div className="flex items-center">
                    <Menu>
                        <MenuButton className="p-3 border border-gray-300 rounded-lg text-sm outline-none flex items-center gap-2 bg-white cursor-pointer hover:bg-gray-100 transition-colors">
                            Tipo
                            <ChevronDownIcon className="h-5 w-5 text-gray-400" />
                        </MenuButton>
                        <MenuItems className="bg-white border border-gray-300 rounded-lg outline-none z-10 shadow-md divide divide-y divide-gray-200" transition anchor="bottom start">
                            {TIPO_OPTIONS.map(opt => (
                                <Checkbox
                                    key={opt.value}
                                    name={`tipo-${opt.value}`}
                                    label={opt.label}
                                    checked={tipos.includes(opt.value)}
                                    onChange={() => toggleSelectionFilters(setTipos, opt.value)}
                                    className="py-4 px-6 hover:bg-gray-100 cursor-pointer transition-colors"
                                />
                            ))}
                        </MenuItems>
                    </Menu>
                </div>

                {/* Categoría */}
                {categoriaOptions.length > 0 && (
                    <div className="flex items-center">
                        <Menu>
                            <MenuButton className="p-3 border border-gray-300 rounded-lg text-sm outline-none flex items-center gap-2 bg-white cursor-pointer hover:bg-gray-100 transition-colors">
                                Categoría
                                <ChevronDownIcon className="h-5 w-5 text-gray-400" />
                            </MenuButton>
                            <MenuItems className="bg-white border border-gray-300 rounded-lg outline-none z-10 shadow-md divide divide-y divide-gray-200" transition anchor="bottom start">
                                {categoriaOptions.map(cat => (
                                    <Checkbox
                                        key={cat}
                                        name={`cat-${cat}`}
                                        label={cat}
                                        checked={categorias.includes(cat)}
                                        onChange={() => toggleSelectionFilters(setCategorias, cat)}
                                        className="py-4 px-6 hover:bg-gray-100 cursor-pointer transition-colors"
                                    />
                                ))}
                            </MenuItems>
                        </Menu>
                    </div>
                )}

                {/* inputs de fecha */}
                <div className="flex flex-row items-center gap-2 ">
                    <label htmlFor="fechaInicio">Desde:</label>
                    <input
                        type="date"
                        value={fechaInicio}
                        onChange={(e) => setFechaInicio(e.target.value)}
                        className="p-3 border border-gray-300 rounded-lg text-sm outline-none flex items-center gap-2 bg-white cursor-pointer hover:bg-gray-100 transition-colors"
                        title="Desde"
                    />
                </div>

                <div className="flex flex-row items-center gap-2">
                    <label htmlFor="fechaFin">Hasta: </label>
                    <input
                        type="date"
                        value={fechaFin}
                        onChange={(e) => setFechaFin(e.target.value)}
                        className="p-3 border border-gray-300 rounded-lg text-sm outline-none flex items-center gap-2 bg-white"
                        title="Hasta"
                    />
                </div>

                <div className="flex items-center gap-4">
                    {selectedIDs.length > 0 && (
                        <>
                            <Button variant="danger" className="!p-3" onClick={handleBulkDelete}> <TrashIcon className="size-5 text-white" /> </Button>
                        </>
                    )}
                </div>

                {/* Contador de resultados */}
                {count !== undefined && (
                    <span className="text-sm text-gray-500 self-center ml-auto">
                        {count} {count === 1 ? 'resultado' : 'resultados'}
                    </span>
                )}
            </div>

            {/* Fila 3: Chips de filtros activos */}
            {hasActiveFilters && (
                <div className="flex flex-wrap gap-2 items-center">
                    {tipos.map(tipo => (
                        <span
                            key={`chip-tipo-${tipo}`}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                        >
                            {tipo === 'cargo' ? 'Cargo' : 'Abono'}
                            <button
                                onClick={() => toggleSelectionFilters(setTipos, tipo)}
                                className="hover:bg-blue-200 rounded-full p-0.5 transition-colors cursor-pointer"
                            >
                                <XMarkIcon className="h-3.5 w-3.5" />
                            </button>
                        </span>
                    ))}

                    {categorias.map(cat => (
                        <span
                            key={`chip-cat-${cat}`}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800"
                        >
                            {cat}
                            <button
                                onClick={() => toggleSelectionFilters(setCategorias, cat)}
                                className="hover:bg-purple-200 rounded-full p-0.5 transition-colors cursor-pointer"
                            >
                                <XMarkIcon className="h-3.5 w-3.5" />
                            </button>
                        </span>
                    ))}

                    {fechaInicio && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                            Desde: {fechaInicio}
                            <button
                                onClick={() => setFechaInicio('')}
                                className="hover:bg-green-200 rounded-full p-0.5 transition-colors cursor-pointer"
                            >
                                <XMarkIcon className="h-3.5 w-3.5" />
                            </button>
                        </span>
                    )}

                    {fechaFin && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                            Hasta: {fechaFin}
                            <button
                                onClick={() => setFechaFin('')}
                                className="hover:bg-green-200 rounded-full p-0.5 transition-colors cursor-pointer"
                            >
                                <XMarkIcon className="h-3.5 w-3.5" />
                            </button>
                        </span>
                    )}
                </div>
            )}


            {selectedIDs.length === transactions.length && !selectAll && count > pageSize &&
                (
                    <span className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-base font-normal text-slate-600">
                        Las {selectedIDs.length} transacciones de esta página están seleccionadas.
                        <button
                            onClick={() => handleSelectAllTransactions()}
                            className="rounded-lg transition-colors cursor-pointer text-blue-600 underline"
                        >
                            Seleccionar las {count} transacciones en total.
                        </button>
                    </span>
                )
            }

            {selectAll && (
                <span className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-base font-normal text-slate-600">
                    Las {count} transacciones en total están seleccionadas.
                    <button
                        onClick={(e) => { handleSelectAllTransactions(); }}
                        className="rounded-lg transition-colors cursor-pointer text-blue-600 underline"
                    >
                        Anular la selección.
                    </button>
                </span>
            )}
        </div>
    );
};

export default TransactionsManager;