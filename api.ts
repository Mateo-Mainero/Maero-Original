// @/api.ts
// This file centralizes all API calls to the live MongoDB backend.

import { Role, User, Folder, Client, Sale, Approval, NewClientData } from './types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

// Common fetch options
const defaultOptions: RequestInit = {
  credentials: 'include', // This is important for cookies
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
};

const fetchWithRetry = async (url: RequestInfo, options?: RequestInit, retries = 5, delay = 500): Promise<Response> => {
  for (let i = 0; i < retries; i++) {
    try {
            const response = await fetch(url, options);
      if (response.status >= 500) { // Retry on server errors
        throw new Error(`Server error on attempt ${i + 1}: ${response.status}`);
      }
      return response;
    } catch (error) {
      if (i === retries - 1) {
        console.error('Fetch failed after all retries:', error);
        throw error;
      }
      await new Promise(res => setTimeout(res, delay * (i + 1)));
    }
  }
  throw new Error('Fetch failed after multiple retries');
};

// Helper para manejar las respuestas de fetch
const handleResponse = async (response: Response) => {
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'Error en la petición a la API');
  }
  
  // Transforma _id a id para compatibilidad con el frontend
  const transformData = (item: any) => {
      if (!item) return item;
      if (item._id) {
          item.id = item._id;
          delete item._id;
      }
      return item;
  }
  if (Array.isArray(data)) {
      return data.map(transformData);
  }
  return transformData(data);
};


// --- API FUNCTIONS ---

/**
 * Endpoint: POST /api/users/login
 */
export const login = async (username: string, password: string, role: Role): Promise<User> => {
  const response = await fetchWithRetry(`${API_URL}/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, role }),
  });
  return handleResponse(response);
};

/**
 * Endpoint: GET /api/folders
 */
export const getFolders = async (): Promise<Folder[]> => {
  const response = await fetchWithRetry(`${API_URL}/folders`);
  return handleResponse(response);
}

/**
 * Endpoint: POST /api/folders
 */
export const createFolder = async (name: string): Promise<Folder> => {
  const response = await fetchWithRetry(`${API_URL}/folders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  return handleResponse(response);
}

/**
 * Endpoint: GET /api/clients
 */
export const getClients = async (): Promise<Client[]> => {
  const response = await fetchWithRetry(`${API_URL}/clients`);
  return handleResponse(response);
}

/**
 * Endpoint: POST /api/clients
 */
export const createClient = async (clientData: NewClientData): Promise<Client> => {
  const response = await fetchWithRetry(`${API_URL}/clients`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(clientData),
  });
  return handleResponse(response);
};

/**
 * Endpoint: PUT /api/clients/:clientId
 */
export const updateClient = async (clientId: string, clientData: Partial<Client>): Promise<Client> => {
  const response = await fetchWithRetry(`${API_URL}/clients/${clientId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(clientData),
  });
  return handleResponse(response);
};

/**
 * Endpoint: DELETE /api/clients/:clientId
 */
export const deleteClient = async (clientId: string): Promise<{ success: boolean }> => {
  const response = await fetchWithRetry(`${API_URL}/clients/${clientId}`, {
    method: 'DELETE',
  });
  return handleResponse(response);
};

/**
 * Endpoint: GET /api/sales
 */
export const getSales = async (): Promise<Sale[]> => {
  const response = await fetchWithRetry(`${API_URL}/sales`);
  return handleResponse(response);
}

/**
 * Endpoint: POST /api/sales
 */
export const createSale = async (saleData: Omit<Sale, 'id'>): Promise<Sale> => {
  const response = await fetchWithRetry(`${API_URL}/sales`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(saleData),
  });
  return handleResponse(response);
}

/**
 * Endpoint: PUT /api/sales/:saleId
 */
export const updateSale = async (saleId: string, updatedData: Partial<Omit<Sale, 'id'>>): Promise<Sale> => {
  const response = await fetchWithRetry(`${API_URL}/sales/${saleId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updatedData),
  });
  return handleResponse(response);
}

/**
 * Endpoint: DELETE /api/sales/:saleId
 */
export const deleteSale = async (saleId: string): Promise<{ success: boolean }> => {
  const response = await fetchWithRetry(`${API_URL}/sales/${saleId}`, {
    method: 'DELETE',
  });
  return handleResponse(response);
}


/**
 * Endpoint: GET /api/approvals
 */
export const getApprovals = async (): Promise<Approval[]> => {
  const response = await fetchWithRetry(`${API_URL}/approvals`);
  return handleResponse(response);
}

/**
 * Endpoint: POST /api/approvals
 */
export const createApproval = async (data: { 
  clientId: string; 
  amount: number; 
  repartidor: string;
  imageData?: string; 
  weight?: number | null;
  paymentMethod?: 'efectivo' | 'cheque' | 'transferencia' | null;
}): Promise<Approval> => {
  const response = await fetchWithRetry(`${API_URL}/approvals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse(response);
};

/**
 * Endpoint: PUT /api/approvals/:approvalId
 */
export const updateApprovalStatus = async (approvalId: string, status: 'approved' | 'rejected', pricePerKg?: number, weight?: number | null): Promise<Approval> => {
  try {
    // Ensure the ID is a string and trim any whitespace
    const id = String(approvalId).trim();
    console.log('Updating approval status:', { id, status, pricePerKg, weight });

    const body: { status: 'approved' | 'rejected'; pricePerKg?: number; weight?: number | null } = { status };
    if (pricePerKg !== undefined) {
      body.pricePerKg = pricePerKg;
    }
    if (weight !== undefined) {
      body.weight = weight;
    }
    
    const response = await fetchWithRetry(`${API_URL}/approvals/${id}`, {
      ...defaultOptions,
      method: 'PUT',
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Error response from server:', { status: response.status, errorData });
      throw new Error(errorData.message || `Error ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log('Update successful:', data);
    return data;
  } catch (error) {
    console.error('Error updating approval status:', error);
    throw error;
  }
};

// --- USUARIOS ENDPOINTS ---

/**
 * Endpoint: GET /api/users
 */
export const getUsers = async (): Promise<User[]> => {
  const response = await fetchWithRetry(`${API_URL}/users`);
  return handleResponse(response);
};

/**
 * Endpoint: POST /api/users
 */
export const createUser = async (userData: Omit<User, 'id'>): Promise<User> => {
  const response = await fetchWithRetry(`${API_URL}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  return handleResponse(response);
};

/**
 * Endpoint: PUT /api/users/:userId
 */
export const updateUser = async (userId: string, userData: Partial<User>): Promise<User> => {
  const response = await fetchWithRetry(`${API_URL}/users/${userId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  return handleResponse(response);
};

/**
 * Endpoint: DELETE /api/users/:userId
 */
export const deleteUser = async (userId: string): Promise<{ success: boolean }> => {
  const response = await fetchWithRetry(`${API_URL}/users/${userId}`, {
    method: 'DELETE',
  });
  return handleResponse(response);
};
