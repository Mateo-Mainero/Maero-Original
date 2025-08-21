// components/AddClientModal.tsx
import React, { useState, useEffect } from 'react';
import { Folder, Client, NewClientData } from '../types';
import { getFolders, createClient } from '../api';

interface AddClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClientCreated: (newClient: Client) => void;
}

const AddClientModal: React.FC<AddClientModalProps> = ({ isOpen, onClose, onClientCreated }) => {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [name, setName] = useState('');
  const [folderId, setFolderId] = useState('');
  const [taxStatus, setTaxStatus] = useState<'Responsable Inscripto' | 'Monotributista' | 'Exento' | 'Consumidor Final'>('Consumidor Final');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Reset form on open
      setName('');
      setFolderId('');
      setTaxStatus('Consumidor Final');
      setAddress('');
      setNotes('');
      setError(null);

      // Fetch folders for the selector
      getFolders()
        .then(data => {
          setFolders(data);
          if (data.length > 0) {
            setFolderId(data[0].id); // Default to first folder
          }
        })
        .catch(() => setError('No se pudieron cargar las carpetas.'));
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !folderId || !taxStatus) {
      setError('Nombre, localidad y situación fiscal son campos obligatorios.');
      return;
    }
    setIsLoading(true);
    setError(null);

    const newClientData: NewClientData = {
      name,
      folderId,
      taxStatus,
      address,
      notes,
    };

    try {
      const newClient = await createClient(newClientData);
      onClientCreated(newClient);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ocurrió un error inesperado.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-2xl font-bold mb-4">Añadir Nuevo Cliente</h2>
        <form onSubmit={handleSubmit}>
          {/* Nombre Completo */}
          <div className="mb-4">
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">Nombre Completo *</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              required
            />
          </div>

          {/* Localidad / Carpeta */}
          <div className="mb-4">
            <label htmlFor="folderId" className="block text-sm font-medium text-gray-700">Localidad / Grupo *</label>
            <select
              id="folderId"
              value={folderId}
              onChange={(e) => setFolderId(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              required
            >
              <option value="" disabled>Seleccione una localidad</option>
              {folders.map(folder => (
                <option key={folder.id} value={folder.id}>{folder.name}</option>
              ))}
            </select>
          </div>

          {/* Situación Fiscal */}
          <div className="mb-4">
            <label htmlFor="taxStatus" className="block text-sm font-medium text-gray-700">Situación Fiscal *</label>
            <select
              id="taxStatus"
              value={taxStatus}
              onChange={(e) => setTaxStatus(e.target.value as any)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              required
            >
              <option>Responsable Inscripto</option>
              <option>Monotributista</option>
              <option>Exento</option>
              <option>Consumidor Final</option>
            </select>
          </div>

          {/* Dirección */}
          <div className="mb-4">
            <label htmlFor="address" className="block text-sm font-medium text-gray-700">Dirección (Opcional)</label>
            <input
              type="text"
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          {/* Notas */}
          <div className="mb-4">
            <label htmlFor="notes" className="block text-sm font-medium text-gray-700">Notas (Opcional)</label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

          <div className="flex justify-end gap-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
              Cancelar
            </button>
            <button type="submit" disabled={isLoading} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-300">
              {isLoading ? 'Guardando...' : 'Guardar Cliente'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddClientModal;
