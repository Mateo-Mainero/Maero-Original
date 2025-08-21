import React, { useState, useMemo, useEffect } from 'react';
import { Folder, Client, Sale } from '../types';
import { DollarSignIcon, ShoppingBagIcon, ChevronRightIcon } from './icons';

interface SalesFormProps {
    folders: Folder[];
    clients: Client[];
    onRegisterSale: (newSale: Omit<Sale, 'id' | 'date'>) => void;
    preselectedClientId: string | null;
    preselectedPayment: number | null;
    onClearPreselections: () => void;
}

const SalesForm: React.FC<SalesFormProps> = ({ folders, clients, onRegisterSale, preselectedClientId, preselectedPayment, onClearPreselections }) => {
    const [selectedFolderId, setSelectedFolderId] = useState('');
    const [selectedClientId, setSelectedClientId] = useState('');
    const [clientSearchTerm, setClientSearchTerm] = useState('');
    const [isClientListOpen, setIsClientListOpen] = useState(false);
    const [kg, setKg] = useState('');
    const [pricePerKg, setPricePerKg] = useState('');
    const [payment, setPayment] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<'efectivo' | 'cheque' | 'transferencia' | null>('efectivo');

    useEffect(() => {
        if (preselectedClientId) {
            const client = clients.find(c => c.id === preselectedClientId);
            if (client) {
                setSelectedFolderId(client.folderId);
                setSelectedClientId(client.id);
                setClientSearchTerm(client.name);
            }
        } else {
            // Solo limpiar si no hay preselección
            if (!selectedFolderId && !selectedClientId) {
                setSelectedFolderId('');
                setSelectedClientId('');
            }
        }

        if (preselectedPayment !== null) {
            setPayment(preselectedPayment.toString());
        } else {
            setPayment('');
        }
    }, [preselectedClientId, preselectedPayment, clients, selectedFolderId, selectedClientId]);

    // Mostrar mensaje si no hay carpetas o clientes
    const hasData = folders.length > 0 && clients.length > 0;
    const hasPreselectedData = preselectedClientId && preselectedPayment !== null;

    const clientsInFolder = useMemo(() => {
        if (!selectedFolderId) return [];
        return clients.filter(c => c.folderId === selectedFolderId);
    }, [clients, selectedFolderId]);

    const filteredClients = useMemo(() => {
        if (!clientSearchTerm) {
            return clientsInFolder;
        }
        return clientsInFolder.filter(c => 
            c.name.toLowerCase().includes(clientSearchTerm.toLowerCase())
        );
    }, [clientsInFolder, clientSearchTerm]);

    const subtotal = useMemo(() => {
        const kgNum = parseFloat(kg);
        const priceNum = parseFloat(pricePerKg);
        if (!isNaN(kgNum) && !isNaN(priceNum)) {
            return kgNum * priceNum;
        }
        return 0;
    }, [kg, pricePerKg]);

    const handleSubtotalAsPayment = () => {
        if(subtotal > 0 && preselectedPayment === null) {
            setPayment(subtotal.toFixed(2));
        }
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedClientId || !kg || !pricePerKg) {
            alert('Por favor complete todos los campos requeridos.');
            return;
        }
        onRegisterSale({
            clientId: selectedClientId,
            kg: parseFloat(kg),
            pricePerKg: parseFloat(pricePerKg),
            payment: parseFloat(payment) || 0,
            paymentMethod: paymentMethod,
        });
        
        setKg('');
        setPricePerKg('');
        
        if (preselectedClientId || preselectedPayment !== null) {
            setSelectedFolderId('');
            setSelectedClientId('');
            setPayment('');
            setPaymentMethod('efectivo');
            onClearPreselections();
        } else {
            // Clear fields for a normal sale
            setClientSearchTerm('');
            setSelectedClientId('');
            setPayment('');
            setPaymentMethod('efectivo');
        }
    };
    
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(amount);
    };

    // Si no hay datos y no hay preselección, mostrar mensaje
    if (!hasData && !hasPreselectedData) {
        return (
            <div className="p-8 rounded-2xl shadow-neumorphic bg-base-100 max-w-4xl mx-auto text-center">
                <div className="p-6 bg-blue-50 rounded-xl mb-6">
                    <h3 className="text-lg font-semibold text-blue-800 mb-2">No hay datos disponibles</h3>
                    <p className="text-blue-600">
                        Para crear ventas, primero debes crear carpetas y clientes.
                    </p>
                </div>
                <div className="space-y-4">
                    <p className="text-slate-600">
                        • Ve a <strong>Clientes</strong> para crear carpetas y clientes
                    </p>
                    <p className="text-slate-600">
                        • O espera a que un repartidor envíe una aprobación
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 rounded-2xl shadow-neumorphic bg-base-100 max-w-4xl mx-auto">
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                
                {/* Left Column: Sale Details */}
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">1. Seleccionar Carpeta</label>
                        {preselectedClientId && (
                            <p className="text-sm text-blue-600 mb-2">
                                📋 Carpeta preseleccionada desde la aprobación
                            </p>
                        )}
                        <select
                            value={selectedFolderId}
                            onChange={(e) => {
                                setSelectedFolderId(e.target.value);
                                setSelectedClientId('');
                            }}
                            disabled={false}
                            className="w-full p-3 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50"
                        >
                            <option value="" disabled>-- Elija una carpeta --</option>
                            {folders.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                        </select>
                        {folders.length === 0 && !preselectedClientId && (
                            <p className="text-sm text-orange-600 mt-1">
                                No hay carpetas disponibles. Crea una carpeta primero.
                            </p>
                        )}
                    </div>

                    <div className="relative">
                        <label className="block text-sm font-medium text-slate-700 mb-2">2. Buscar Cliente</label>
                        {preselectedClientId && (
                            <p className="text-sm text-blue-600 mb-2">
                                👤 Cliente preseleccionado desde la aprobación
                            </p>
                        )}
                        <input
                            type="text"
                            value={clientSearchTerm}
                            onChange={(e) => {
                                setClientSearchTerm(e.target.value);
                                setSelectedClientId('');
                                setIsClientListOpen(true);
                            }}
                            onFocus={() => setIsClientListOpen(true)}
                            onBlur={() => setTimeout(() => setIsClientListOpen(false), 100)} // Delay to allow click on list
                            disabled={!selectedFolderId || !!preselectedClientId}
                            placeholder={selectedFolderId ? "Escriba para buscar..." : "Seleccione una carpeta primero"}
                            className="w-full p-3 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-70 disabled:cursor-not-allowed"
                        />
                        {isClientListOpen && selectedFolderId && filteredClients.length > 0 && (
                            <ul className="absolute z-10 w-full mt-1 bg-base-100 border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                {filteredClients.map(client => (
                                    <li 
                                        key={client.id}
                                        className="p-3 hover:bg-primary/10 cursor-pointer"
                                        onMouseDown={() => { // use onMouseDown to fire before onBlur
                                            setSelectedClientId(client.id);
                                            setClientSearchTerm(client.name);
                                            setIsClientListOpen(false);
                                        }}
                                    >
                                        {client.name}
                                    </li>
                                ))}
                            </ul>
                        )}
                        {selectedFolderId && clientsInFolder.length === 0 && !preselectedClientId && (
                            <p className="text-sm text-orange-600 mt-1">
                                No hay clientes en esta carpeta. Crea un cliente primero.
                            </p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                           <label className="block text-sm font-medium text-slate-700 mb-2">KG</label>
                           <input type="number" step="0.01" value={kg} onChange={e => setKg(e.target.value)} placeholder="0.00" className="w-full p-3 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50" />
                        </div>
                         <div>
                           <label className="block text-sm font-medium text-slate-700 mb-2">Precio / KG</label>
                           <input type="number" step="0.01" value={pricePerKg} onChange={e => setPricePerKg(e.target.value)} placeholder="$ 0.00" className="w-full p-3 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50" />
                        </div>
                    </div>
                </div>

                {/* Right Column: Payment & Summary */}
                <div className="space-y-6">
                    <div className="p-6 rounded-2xl shadow-neumorphic-inset bg-base-100/70">
                        <h3 className="font-bold text-lg mb-4 text-slate-800">Resumen de Venta</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-slate-600">Subtotal</span>
                                <span className="font-bold text-xl text-primary">{formatCurrency(subtotal)}</span>
                            </div>
                             <button type="button" onClick={handleSubtotalAsPayment} className="text-xs text-primary/80 hover:underline disabled:opacity-50 disabled:cursor-not-allowed" disabled={preselectedPayment !== null}>Usar subtotal como pago</button>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Método de Pago</label>
                        <select 
                            value={paymentMethod || ''} 
                            onChange={e => setPaymentMethod(e.target.value as 'efectivo' | 'cheque' | 'transferencia')}
                            className="w-full p-3 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50"
                        >
                            <option value="efectivo">Efectivo</option>
                            <option value="cheque">Cheque</option>
                            <option value="transferencia">Transferencia</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Entrega Cliente (Paga con)</label>
                        {preselectedPayment !== null && (
                            <p className="text-sm text-blue-600 mb-2">
                                💰 Pago preseleccionado desde la aprobación
                            </p>
                        )}
                         <div className="relative">
                            <DollarSignIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                            <input 
                                type="number"
                                step="0.01"
                                value={payment}
                                onChange={e => setPayment(e.target.value)}
                                placeholder="0.00"
                                disabled={preselectedPayment !== null}
                                className="w-full pl-10 p-3 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-70 disabled:cursor-not-allowed" />
                        </div>
                    </div>
                </div>

                {/* Submit Button */}
                <div className="md:col-span-2 mt-4">
                    <button
                        type="submit"
                        disabled={!selectedClientId || subtotal <= 0 || !kg || !pricePerKg}
                        className="w-full py-4 px-4 bg-primary text-white font-bold rounded-lg shadow-neumorphic hover:bg-primary/90 active:shadow-neumorphic-pressed transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <ShoppingBagIcon className="h-5 w-5" />
                        Registrar Venta
                    </button>
                    {(!kg || !pricePerKg) && (
                        <p className="text-sm text-orange-600 text-center">
                            Complete los campos KG y Precio/KG para habilitar el registro
                        </p>
                    )}
                </div>

            </form>
        </div>
    );
};

export default SalesForm;