import React, { useMemo } from 'react';
import { Sale } from '../types';
import { EditIcon, Trash2Icon } from './icons';

interface ClientTableProps {
  sales: Sale[];
  onEditSale: (sale: Sale) => void;
  onDeleteSale: (saleId: string) => void;
}

interface ProcessedSale extends Sale {
  subtotal: number;
  previousBalance: number;
  finalBalance: number;
}

const ClientTable: React.FC<ClientTableProps> = ({ sales, onEditSale, onDeleteSale }) => {
    
  const processedSales = useMemo((): ProcessedSale[] => {
    let runningBalance = 0;
    return sales.map(sale => {
      // Use the pricePerKg from the sale if available, otherwise default to 0
      const price = sale.pricePerKg || 0;
      const subtotal = price * sale.kg;
      const previousBalance = runningBalance;
      runningBalance = previousBalance - subtotal + sale.payment;
      return {
        ...sale,
        pricePerKg: price, // Ensure we have a valid price
        subtotal,
        previousBalance,
        finalBalance: runningBalance,
      };
    });
  }, [sales]);

  const totals = useMemo(() => {
    const totalKg = processedSales.reduce((acc, s) => acc + s.kg, 0);
    const totalSubtotal = processedSales.reduce((acc, s) => acc + s.subtotal, 0);
    const totalPayments = processedSales.reduce((acc, s) => acc + s.payment, 0);
    const finalBalance = processedSales.length > 0 ? processedSales[processedSales.length - 1].finalBalance : 0;
    
    // Calculate average price per kg (weighted average)
    const totalKgValue = processedSales.reduce((acc, s) => {
      if (s.kg > 0 && s.pricePerKg) {
        return acc + (s.kg * s.pricePerKg);
      }
      return acc;
    }, 0);
    
    const averagePricePerKg = totalKg > 0 ? totalKgValue / totalKg : 0;
    
    return { 
      totalKg, 
      totalSubtotal, 
      totalPayments, 
      finalBalance,
      averagePricePerKg
    };
  }, [processedSales]);
  
  const formatCurrency = (amount: number) => {
    const options: Intl.NumberFormatOptions = { style: 'currency', currency: 'ARS', minimumFractionDigits: 2 };
    const formatted = new Intl.NumberFormat('es-AR', options).format(Math.abs(amount));
    return amount < 0 ? `- ${formatted}` : formatted;
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('es-AR');
  };

  if (sales.length === 0) {
    return (
        <div className="flex-1 flex items-center justify-center p-6 rounded-2xl shadow-neumorphic bg-base-100 h-64">
            <p className="text-slate-500">Este cliente no tiene ventas registradas.</p>
        </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col p-6 rounded-2xl shadow-neumorphic bg-base-100 overflow-hidden">
        <div className="flex-1 overflow-x-auto overflow-y-auto">
            <table className="min-w-full text-sm text-left text-slate-600">
                <thead className="text-xs text-slate-700 uppercase bg-base-100 sticky top-0">
                    <tr>
                        {['Fecha', 'Precio/KG', 'KG', 'Subtotal', 'Saldo Anterior', 'Pagos', 'Método de Pago', 'Saldo Final', 'Acciones'].map(header => (
                            <th key={header} scope="col" className="px-4 py-3">{header}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {processedSales.map((sale) => (
                        <tr key={sale.id} className="border-b border-slate-300/50 hover:bg-slate-200/50">
                            <td className="px-4 py-3">{formatDate(sale.date)}</td>
                            <td className="px-4 py-3">{formatCurrency(sale.pricePerKg)}</td>
                            <td className="px-4 py-3">{sale.kg.toFixed(2)}</td>
                            <td className="px-4 py-3 font-medium">{formatCurrency(sale.subtotal)}</td>
                            <td className="px-4 py-3 text-slate-500">{formatCurrency(sale.previousBalance)}</td>
                            <td className="px-4 py-3 text-success font-medium">{formatCurrency(sale.payment)}</td>
                            <td className="px-4 py-3 capitalize">{sale.paymentMethod || '-'}</td>
                            <td className={`px-4 py-3 font-bold ${sale.finalBalance < 0 ? 'text-danger' : 'text-slate-800'}`}>{formatCurrency(sale.finalBalance)}</td>
                            <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                    <button onClick={() => onEditSale(sale)} className="p-1 text-secondary hover:text-secondary/80"><EditIcon className="h-4 w-4"/></button>
                                    <button onClick={() => onDeleteSale(sale.id)} className="p-1 text-danger hover:text-danger/80"><Trash2Icon className="h-4 w-4"/></button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        <div className="mt-4 pt-4 border-t border-slate-300/50">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center mb-4">
              <div>
                  <div className="text-xs text-slate-500 uppercase">Total KG</div>
                  <div className="text-lg font-bold">{totals.totalKg.toFixed(2)}</div>
              </div>
              <div>
                  <div className="text-xs text-slate-500 uppercase">Precio Promedio/KG</div>
                  <div className="text-lg font-bold">{formatCurrency(totals.averagePricePerKg)}</div>
              </div>
              <div>
                  <div className="text-xs text-slate-500 uppercase">Total Ventas</div>
                  <div className="text-lg font-bold text-slate-700">{formatCurrency(totals.totalSubtotal)}</div>
              </div>
              <div>
                  <div className="text-xs text-slate-500 uppercase">Total Pagos</div>
                  <div className="text-lg font-bold text-success">{formatCurrency(totals.totalPayments)}</div>
              </div>
          </div>
          <div className="text-center">
              <div className="text-xs text-slate-500 uppercase">Saldo Final General</div>
              <div className={`text-2xl font-extrabold ${totals.finalBalance < 0 ? 'text-danger' : 'text-primary'}`}>
                  {formatCurrency(totals.finalBalance)}
              </div>
          </div>
        </div>
    </div>
  );
};

export default ClientTable;
