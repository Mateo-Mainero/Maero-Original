import React, { useState, useEffect } from 'react';
import { Sale } from '../types';
import { XIcon } from './icons';

interface EditSaleModalProps {
  sale: Sale;
  onClose: () => void;
  onSave: (updatedSale: Sale) => void;
}

const EditSaleModal: React.FC<EditSaleModalProps> = ({ sale, onClose, onSave }) => {
  const [kg, setKg] = useState(sale.kg.toString());
  const [pricePerKg, setPricePerKg] = useState(sale.pricePerKg.toString());
  const [payment, setPayment] = useState(sale.payment.toString());

  useEffect(() => {
    // Reset state if the sale prop changes
    setKg(sale.kg.toString());
    setPricePerKg(sale.pricePerKg.toString());
    setPayment(sale.payment.toString());
  }, [sale]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedSale: Sale = {
      ...sale,
      kg: parseFloat(kg) || 0,
      pricePerKg: parseFloat(pricePerKg) || 0,
      payment: parseFloat(payment) || 0,
    };
    onSave(updatedSale);
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="relative w-full max-w-lg p-8 rounded-3xl shadow-neumorphic bg-base-100" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full shadow-neumorphic hover:shadow-neumorphic-pressed transition-all">
          <XIcon className="h-5 w-5 text-slate-600" />
        </button>
        
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Editar Venta</h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">KG</label>
            <input 
              type="number" 
              step="0.01" 
              value={kg} 
              onChange={e => setKg(e.target.value)} 
              className="w-full p-3 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50" 
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Precio / KG</label>
            <input 
              type="number" 
              step="0.01" 
              value={pricePerKg} 
              onChange={e => setPricePerKg(e.target.value)} 
              className="w-full p-3 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50" 
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Pago Realizado</label>
            <input 
              type="number" 
              step="0.01" 
              value={payment} 
              onChange={e => setPayment(e.target.value)} 
              className="w-full p-3 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50" 
            />
          </div>

          <div className="flex justify-end gap-4 pt-4">
            <button 
              type="button" 
              onClick={onClose}
              className="py-2 px-6 rounded-lg shadow-neumorphic hover:shadow-neumorphic-pressed transition-all font-semibold text-slate-700"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="py-2 px-6 rounded-lg shadow-neumorphic hover:shadow-neumorphic-pressed transition-all font-semibold bg-primary text-white"
            >
              Guardar Cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditSaleModal;
