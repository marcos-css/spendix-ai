import { useState, useEffect } from 'react';
import { XMarkIcon, TrashIcon } from '@heroicons/react/24/outline';
import Input from '../UI/Input';
import Select from '../UI/Select';
import Button from '../UI/Button';
import { useOutletContext } from 'react-router-dom';
import { useTransactionsMutations } from '../../hooks/useTransactionsMutations';
import Textarea from '../UI/Textarea';
import Checkbox from '../UI/Checkbox';


const categoriasOptions = [
    { value: 'Alimentos', label: 'Alimentos' },
    { value: 'Transporte', label: 'Transporte' },
    { value: 'Hogar', label: 'Hogar' },
    { value: 'Salud', label: 'Salud' },
    { value: 'Entretenimiento', label: 'Entretenimiento' },
    { value: 'Compras', label: 'Compras' },
    { value: 'Educacion', label: 'Educacion' },
    { value: 'Servicios', label: 'Servicios' },
    { value: 'Suscripciones', label: 'Suscripciones' },
    { value: 'Transferencias', label: 'Transferencias' },
    { value: 'Ingresos', label: 'Ingresos' },
    { value: 'Otros', label: 'Otros' }
];
const tiposOptions = [
    { value: 'cargo', label: 'Cargo' },
    { value: 'abono', label: 'Abono' }
];
const INITIAL_FORM = {
    titulo: '',
    monto: '',
    fecha: new Date().toISOString().split('T')[0],
    categoria: 'Otros',
    tipo: 'cargo',
    descripcion: '',
    negocio: '',
    es_recurrente: false,
};

const TransactionDrawer = ({ isOpen, onClose, transaction, onSuccess }) => {

    const { token } = useOutletContext();
    const { createTransaction, updateTransaction, deleteTransaction, loading } = useTransactionsMutations(token);
    const isEditMode = Boolean(transaction?.id);

    const [formData, setFormData] = useState(INITIAL_FORM);
    const [visible, setVisible] = useState(false);


    // Cada vez que abrimos una transacción diferente, actualizamos el formulario
    useEffect(() => {
        if (isEditMode) {
            setFormData({
                titulo: transaction.titulo || '',
                negocio: transaction.negocio || '',
                monto: transaction.monto || 0,
                fecha: transaction.fecha || '',
                categoria: transaction.categoria || 'Otros',
                tipo: transaction.tipo || 'cargo',
                descripcion: transaction.descripcion || '',
                es_recurrente: transaction.es_recurrente || false,
            });
        } else {
            setFormData(INITIAL_FORM);
        }
    }, [transaction, isEditMode]);

    useEffect(() => {
        if (isOpen) {
            setVisible(true);
        } else {

            const timer = setTimeout(() => setVisible(false), 300);
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        // Copiamos el estado actual
        let updatedFormData = {
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        };

        // Si cambiamos la categoría
        if (name === 'categoria') {
            if (value === 'Ingresos') {
                updatedFormData.tipo = 'abono';
            } else {
                updatedFormData.tipo = 'cargo';
            }
        }

        setFormData(updatedFormData);
    };

    const handleClose = () => {
        setVisible(false);
        setTimeout(onClose, 300); // 300ms debe coincidir con duration-300
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditMode) {
                await updateTransaction(transaction.id, formData);
            } else {
                await createTransaction(formData);
            }
            handleClose(); // cerramos el drawer
            setTimeout(onSuccess, 300); // refrescamos la lista de atras
        } catch (error) {
            console.error('Error al guardar la transacción:', error);
        }
    };

    const handleDelete = async () => {
        if (!transaction?.id) return;
        if (!confirm('¿Seguro que quieres borrarlo?')) return;
        try {
            await deleteTransaction(transaction.id);
            handleClose();
            // Esperamos a que se cierre el drawer para actualizar la lista y evitar saltos visuales
            setTimeout(() => {
                onSuccess();
                setFormData(INITIAL_FORM); // Limpiamos el formulario también
            }, 300);
        } catch (error) {
            console.error('Error al eliminar la transacción:', error);
        }
    }

    if (!isOpen && !visible) return null;

    return (
        <div className="relative z-50">
            {/* backdrop */}
            <div
                className={`fixed inset-0 bg-black/30 transition-opacity duration-300 ease-in-out ${visible ? 'opacity-100' : 'opacity-0'}`}
                onClick={handleClose}
            ></div>

            {/* drawer */}
            <div className={`fixed inset-y-0 right-0 z-50  w-screen max-w-md transform transition-transform duration-300 ease-in-out bg-white shadow-xl ${visible ? 'translate-x-0' : 'translate-x-full'}`}>

                {/* header del drawer */}
                <div className="flex h-full flex-col overflow-y-scroll py-6 shadow-xl bg-white">
                    <button
                        type="button"
                        className="rounded-md bg-white text-gray-400 hover:text-gray-500 z-10 focus:outline-none cursor-pointer absolute top-4 right-4"
                        onClick={handleClose}
                    >
                        <span className="sr-only">Cerrar</span>
                        <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                    </button>


                    {/* form */}
                    <div className="relative flex-1 px-4 sm:px-6">
                        <form onSubmit={handleSubmit} className="space-y-6">

                            {/* input titulo */}
                            <Input
                                name="titulo"
                                label="Título"
                                value={formData.titulo}
                                placeholder={"Escribe un título..."}
                                onChange={handleChange}
                                className="!shadow-none border-none !text-2xl !px-0 !pt-0 font-semibold"
                            />

                            {/* input negocio */}
                            <Input
                                label="Negocio / Concepto"
                                name="negocio"
                                value={formData.negocio}
                                onChange={handleChange}
                            />

                            {/* input monto y fecha */}
                            <div className="grid grid-cols-2 gap-4">
                                <Input
                                    label="Monto"
                                    name="monto"
                                    type="number"
                                    prefix="$"
                                    placeholder="0.00"
                                    value={formData.monto}
                                    onChange={handleChange}
                                />
                                <Input
                                    label="Fecha"
                                    name="fecha"
                                    type="date"
                                    value={formData.fecha}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* input categoria */}

                            <div className="grid grid-cols-2 gap-4">
                                <Select
                                    label="Categoría"
                                    name="categoria"
                                    value={formData.categoria}
                                    onChange={handleChange}
                                    options={categoriasOptions}
                                />


                                {/* input tipo */}
                                <Select
                                    label="Tipo"
                                    name="tipo"
                                    value={formData.tipo}
                                    onChange={handleChange}
                                    options={tiposOptions}
                                    disabled={formData.categoria === 'Ingresos'}
                                />
                            </div>


                            <Textarea
                                label="Descripción"
                                name="descripcion"
                                value={formData.descripcion}
                                onChange={handleChange}
                            />

                            {/* input es_recurrente */}
                            <div>
                                <Checkbox
                                    label="Es Recurrente"
                                    name="es_recurrente"
                                    checked={formData.es_recurrente}
                                    onChange={handleChange}
                                />
                            </div>

                            {/* botones de accion */}
                            <div className="pt-4 flex justify-end gap-3">
                                <Button onClick={handleClose} variant="secondary">
                                    Cancelar
                                </Button>
                                <Button type="submit" variant="primary" isLoading={loading}>
                                    {loading ? 'Guardando...' : 'Guardar Cambios'}
                                </Button>
                            </div>
                        </form>

                        {/* borrar transaccion*/}
                        {isEditMode && <div className="mt-10 pt-6">
                            <h3 className="text-sm font-medium text-gray-900">Zona de Peligro</h3>
                            <div className="mt-4 flex items-center justify-between">
                                <span className="text-sm text-gray-500">Esta acción no se puede deshacer.</span>
                                <Button
                                    type="button"
                                    onClick={handleDelete}
                                    variant="danger"
                                >
                                    <TrashIcon className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
                                    Eliminar
                                </Button>
                            </div>
                        </div>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TransactionDrawer;