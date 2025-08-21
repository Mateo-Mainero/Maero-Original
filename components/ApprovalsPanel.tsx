import React, { useState } from 'react';
import { Approval, Client } from '../types';
import { CheckIcon, XIcon, ChevronRightIcon, EyeIcon, XCircleIcon } from './icons';

interface ApprovalsPanelProps {
    approvals: Approval[];
    clients: Client[];
    onApprove: (approval: Approval, pricePerKg: number, weight: number | null) => void;
    onReject: (approvalId: string) => void;
}

const ApprovalsPanel: React.FC<ApprovalsPanelProps> = ({ approvals, clients, onApprove, onReject }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [prices, setPrices] = useState<{ [key: string]: string }>({});
  const [weights, setWeights] = useState<{ [key: string]: string }>({});

    const pendingApprovals = approvals.filter(a => a.status === 'pending');

        
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(amount);
    };

    const handlePriceChange = (approvalId: string, value: string) => {
        setPrices(prev => ({ ...prev, [approvalId]: value }));
    };

    const handleWeightChange = (approvalId: string, value: string) => {
        setWeights(prev => ({ ...prev, [approvalId]: value }));
    };

    if (pendingApprovals.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center text-center p-8 rounded-2xl shadow-neumorphic bg-base-100 h-64">
                <div className="p-4 bg-base-100 rounded-full shadow-neumorphic-inset mb-4">
                    <CheckIcon className="h-10 w-10 text-success" />
                </div>
                <h3 className="text-xl font-bold text-slate-700">Todo al día</h3>
                <p className="text-slate-500 mt-2">No hay cobros pendientes de aprobación.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4 max-w-3xl mx-auto">
            {pendingApprovals.map(approval => (
                <div key={approval.id} className="p-5 rounded-2xl shadow-neumorphic bg-base-100 flex flex-col md:flex-row items-start md:items-center justify-between transition-shadow hover:shadow-neumorphic-pressed">
                    <div className="flex-1">
                        <div className="font-bold text-slate-800 text-lg">{(approval.clientId as any)?.name || 'Cliente Desconocido'}</div>
                        <div className="text-sm text-slate-500">Enviado por: <span className="font-medium text-slate-600">{approval.repartidor}</span></div>
                        <div className="text-sm text-slate-500">Fecha: {new Date(approval.date).toLocaleDateString('es-AR')}</div>
                        <div className="mt-2 grid grid-cols-2 md:grid-cols-3 gap-4">
                            <div>
                                <div className="text-xs text-slate-500">Monto</div>
                                <div className="text-2xl font-extrabold text-primary">{formatCurrency(approval.amount)}</div>
                            </div>
                                                        {approval.weight && (
                                <div>
                                    <div className="text-xs text-slate-500">Peso</div>
                                    <div className="text-2xl font-extrabold text-primary">{approval.weight} kg</div>
                                </div>
                            )}
                            {approval.paymentMethod && (
                                <div className="col-span-2 md:col-span-1">
                                    <div className="text-xs text-slate-500">Método de Pago</div>
                                    <div className="text-xl font-bold text-slate-700 capitalize">{approval.paymentMethod}</div>
                                </div>
                            )}
                        </div>
                        
                        {/* Weight Input */}
                        <div className="mt-4">
                            <label htmlFor={`weight-${approval.id}`} className="text-xs text-slate-500">PESO (KG)</label>
                            <input 
                                id={`weight-${approval.id}`}
                                type="text"
                                value={weights[approval.id] || ''}
                                onChange={(e) => {
                                    // Allow numbers, one decimal separator (comma or period), and up to 2 decimal places
                                    const value = e.target.value
                                        .replace(/[^0-9,.]/g, '') // Remove non-numeric characters except comma and period
                                        .replace(/([,.])[^,.]*$/, '$1') // Allow only one decimal separator
                                        .replace(/(\..*?)\..*/g, '$1') // Allow only one period
                                        .replace(/(\,.*?)\,.*/g, '$1'); // Allow only one comma
                                    
                                    handleWeightChange(approval.id, value);
                                }}
                                onBlur={(e) => {
                                    // Format the number with period as decimal separator and 2 decimal places
                                    const numValue = parseFloat(e.target.value.replace(',', '.'));
                                    if (!isNaN(numValue) && numValue >= 0) {
                                        handleWeightChange(approval.id, numValue.toFixed(2));
                                    }
                                }}
                                placeholder="0.00"
                                inputMode="decimal"
                                className="mt-1 block w-full p-2 text-lg font-bold rounded-md bg-base-100 border-2 border-slate-200 focus:ring-primary focus:border-primary shadow-neumorphic-inset"
                            />
                        </div>

                        {/* Price per KG Input */}
                        <div className="mt-4">
                            <label htmlFor={`price-${approval.id}`} className="text-xs text-slate-500">PRECIO POR KG</label>
                            <input 
                                id={`price-${approval.id}`}
                                type="number"
                                value={prices[approval.id] || ''}
                                onChange={(e) => handlePriceChange(approval.id, e.target.value)}
                                className="mt-1 block w-full p-2 text-lg font-bold rounded-md bg-base-100 border-2 border-slate-200 focus:ring-primary focus:border-primary shadow-neumorphic-inset"
                                placeholder="0.00"
                            />
                        </div>

                        {approval.imageUrl && (
                            <button 
                                type="button"
                                onClick={() => setSelectedImage(approval.imageUrl)}
                                className="mt-3 inline-flex items-center text-sm text-primary hover:underline"
                            >
                                <EyeIcon className="w-4 h-4 mr-1" />
                                Ver comprobante
                            </button>
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={() => onReject(approval.id)} 
                            className="p-3 rounded-full shadow-neumorphic hover:shadow-neumorphic-pressed transition-all text-danger"
                            aria-label="Rechazar"
                            title="Rechazar"
                        >
                            <XIcon className="h-6 w-6" />
                        </button>
                        <button 
                            onClick={() => onApprove(approval, parseFloat(prices[approval.id]), weights[approval.id] ? parseFloat(weights[approval.id]) : null)} 
                            className="p-4 rounded-full shadow-neumorphic hover:shadow-neumorphic-pressed transition-all bg-success text-white disabled:bg-slate-300 disabled:shadow-neumorphic-inset disabled:cursor-not-allowed"
                             aria-label="Aprobar"
                             title="Aprobar"
                             disabled={!prices[approval.id] || parseFloat(prices[approval.id]) <= 0}
                        >
                            <CheckIcon className="h-7 w-7" />
                        </button>
                    </div>
                </div>
            ))}
            
            {/* Image Preview Modal */}
            {selectedImage && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4" onClick={() => setSelectedImage(null)}>
                    <div className="relative max-w-4xl w-full max-h-[90vh]" onClick={e => e.stopPropagation()}>
                        <button 
                            onClick={() => setSelectedImage(null)}
                            className="absolute -top-10 right-0 text-white hover:text-gray-300 transition-colors"
                            aria-label="Cerrar"
                        >
                            <XCircleIcon className="w-8 h-8" />
                        </button>
                        <div className="bg-white rounded-lg overflow-hidden shadow-xl">
                            <img 
                                src={selectedImage} 
                                alt="Comprobante de pago" 
                                className="w-full h-auto max-h-[80vh] object-contain"
                            />
                            <div className="bg-gray-100 p-3 text-center">
                                <a 
                                    href={selectedImage} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-primary hover:underline"
                                    onClick={e => e.stopPropagation()}
                                >
                                    Abrir imagen en una nueva pestaña
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ApprovalsPanel;