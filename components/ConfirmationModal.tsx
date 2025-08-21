import React from 'react';
import { XIcon } from './icons';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="relative w-full max-w-lg p-8 rounded-3xl shadow-neumorphic bg-base-100" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full shadow-neumorphic hover:shadow-neumorphic-pressed transition-all">
          <XIcon className="h-5 w-5 text-slate-600" />
        </button>
        
        <h2 className="text-2xl font-bold text-slate-800 mb-4">{title}</h2>
        
        <p className="text-slate-600 mb-8">{message}</p>

        <div className="flex justify-end gap-4">
          <button 
            type="button" 
            onClick={onClose}
            className="py-2 px-6 rounded-lg shadow-neumorphic hover:shadow-neumorphic-pressed transition-all font-semibold text-slate-700"
          >
            Cancelar
          </button>
          <button 
            type="button"
            onClick={onConfirm}
            className="py-2 px-6 rounded-lg shadow-neumorphic hover:shadow-neumorphic-pressed transition-all font-semibold bg-danger text-white"
          >
            Confirmar Eliminación
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
