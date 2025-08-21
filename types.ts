export enum Role {
  ADMIN = 'admin',
  REPARTIDOR = 'repartidor',
}

export interface User {
  id: string;
  username: string;
  role: Role;
  password?: string; // Opcional: solo para creación/actualización
}

export interface Folder {
  id: string;
  name: string;
}

export interface Client {
  id: string;
  name: string;
  folderId: string; // Este es el ID de la carpeta
  folderName?: string; // El backend ahora puede popular esto
  taxStatus: 'Responsable Inscripto' | 'Monotributista' | 'Exento' | 'Consumidor Final';
  address?: string;
  notes?: string;
  pricePerKg?: number;
}

// Tipo para los datos que se enviarán al crear un cliente
export type NewClientData = Omit<Client, 'id' | 'folderName'>;

export interface Sale {
  id: string;
  clientId: string | { _id: string; name: string }; // Puede ser string o un objeto populado
  date?: string;
  pricePerKg: number;
  kg: number;
  payment: number;
  paymentMethod?: 'efectivo' | 'cheque' | 'transferencia';
}

export interface Approval {
  id: string;
  repartidor: string;
  clientId: string;
  amount: number;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  imageUrl?: string;
  weight?: number;
  paymentMethod?: 'efectivo' | 'cheque' | 'transferencia';
}

export interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  timestamp: Date;
  read: boolean;
}
