
import { Folder, Client, Sale, Approval } from './types';

export const MOCK_FOLDERS: Folder[] = [
  { id: 'f1', name: 'Clientes Minoristas' },
  { id: 'f2', name: 'Restaurantes Zona Centro' },
  { id: 'f3', name: 'Carnicerías Asociadas' },
];

export const MOCK_CLIENTS: Client[] = [
  { id: 'c1', name: 'Juan Pérez', folderId: 'f1' },
  { id: 'c2', name: 'Supermercado La Familia', folderId: 'f1' },
  { id: 'c3', name: 'Restaurante El Buen Sabor', folderId: 'f2' },
  { id: 'c4', name: 'Parrilla Don José', folderId: 'f2' },
  { id: 'c5', name: 'Carnicería El Gaucho', folderId: 'f3' },
];

export const MOCK_SALES: Sale[] = [
  // Sales for Juan Pérez
  { id: 's1', clientId: 'c1', date: '2023-10-01', pricePerKg: 1500, kg: 10, payment: 0 },
  { id: 's2', clientId: 'c1', date: '2023-10-05', pricePerKg: 1550, kg: 5, payment: 20000 },
  { id: 's3', clientId: 'c1', date: '2023-10-10', pricePerKg: 1550, kg: 8, payment: 0 },
  // Sales for El Buen Sabor
  { id: 's4', clientId: 'c3', date: '2023-10-02', pricePerKg: 1300, kg: 50, payment: 50000 },
  { id: 's5', clientId: 'c3', date: '2023-10-09', pricePerKg: 1350, kg: 60, payment: 96500 },
];

export const MOCK_APPROVALS: Approval[] = [
    { id: 'a1', repartidor: 'Carlos (Repartidor)', clientId: 'c2', amount: 15000, date: '2023-10-26', status: 'pending' },
    { id: 'a2', repartidor: 'Luis (Repartidor)', clientId: 'c5', amount: 35000, date: '2023-10-26', status: 'pending' }
];
