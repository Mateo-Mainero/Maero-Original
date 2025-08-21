import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';
import { User, Folder, Client, Sale, Approval } from '../types';
import * as api from '../api';
import NotificationSound from './NotificationSound';
import { HomeIcon, BellIcon, FolderIcon, FolderPlusIcon, LogOutIcon, UsersIcon, ShoppingBagIcon, ChevronLeftIcon, FileDownIcon, PlusIcon, MenuIcon, SearchIcon, EditIcon, Trash2Icon } from './icons';
import ClientTable from './ClientTable';
import SalesForm from './SalesForm';
import ApprovalsPanel from './ApprovalsPanel';
import UserManagementPanel from './UserManagementPanel';
import EditSaleModal from './EditSaleModal';
import EditClientModal from './EditClientModal';
import ConfirmationModal from './ConfirmationModal';
import AddClientModal from './AddClientModal';

interface AdminDashboardProps {
  user: User;
  onLogout: () => void;
}

type AdminView = 'dashboard' | 'clientes' | 'ventas' | 'aprobaciones' | 'usuarios';

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, onLogout }) => {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [activeView, setActiveView] = useState<AdminView>('dashboard');
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [activeClientId, setActiveClientId] = useState<string | null>(null);
  
  const [preselectedClientIdForSale, setPreselectedClientIdForSale] = useState<string | null>(null);
  const [preselectedPaymentForSale, setPreselectedPaymentForSale] = useState<number | null>(null);
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [saleToEdit, setSaleToEdit] = useState<Sale | null>(null);
  
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [saleToDeleteId, setSaleToDeleteId] = useState<string | null>(null);

  const [folderSearchTerm, setFolderSearchTerm] = useState('');
  const [clientSearchTerm, setClientSearchTerm] = useState('');

  const [isAddClientModalOpen, setIsAddClientModalOpen] = useState(false);
  const [isEditClientModalOpen, setIsEditClientModalOpen] = useState(false);
  const [clientToEdit, setClientToEdit] = useState<Client | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isDeleteClientConfirmOpen, setIsDeleteClientConfirmOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [playNotificationSound, setPlayNotificationSound] = useState(false);
  const prevPendingApprovalsCount = useRef(0);
  
  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3000);
  };
  
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [foldersResult, clientsResult, salesResult, approvalsResult] = await Promise.allSettled([
        api.getFolders(),
        api.getClients(),
        api.getSales(),
        api.getApprovals(),
      ]);

      if (foldersResult.status === 'fulfilled') setFolders(foldersResult.value);
      
      if (clientsResult.status === 'fulfilled') {
        // Normalizar los datos de los clientes para que coincidan con la estructura del frontend
        const normalizedClients = clientsResult.value.map((client: any) => ({
          ...client,
          folderId: client.folderId?._id || client.folderId, // Extraer ID
          folderName: client.folderId?.name, // Extraer nombre
        }));
        setClients(normalizedClients);
      }

      if (salesResult.status === 'fulfilled') {
        const normalizedSales = salesResult.value.map((sale: any) => ({
          ...sale,
          clientId: sale.clientId?._id || sale.clientId,
        }));
        setSales(normalizedSales);
      }

      if (approvalsResult.status === 'fulfilled') {
        const pendingApprovals = approvalsResult.value.filter((a: Approval) => a.status === 'pending');
        
        // Play sound if new pending approvals arrive
        if (pendingApprovals.length > prevPendingApprovalsCount.current) {
          setPlayNotificationSound(true);
          // Reset after sound plays
          setTimeout(() => setPlayNotificationSound(false), 1000);
        }
        
        prevPendingApprovalsCount.current = pendingApprovals.length;
        setApprovals(pendingApprovals);
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
      showNotification("Error: No se pudieron cargar los datos.", 'error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const loadPendingApprovals = async () => {
      try {
        const data = await api.getApprovals();
        const pending = data.filter((a: Approval) => a.status === 'pending');
        setApprovals(pending);
        prevPendingApprovalsCount.current = pending.length;
      } catch (error) {
        console.error('Error cargando aprobaciones pendientes:', error);
      }
    };

    loadPendingApprovals();
  }, []);

  // Handle WebSocket messages
  const handleWebSocketMessage = useCallback((message: { type: string; data: any }) => {
    if (message.type === 'NEW_APPROVAL') {
      // Play notification sound
      setPlayNotificationSound(true);
      setTimeout(() => setPlayNotificationSound(false), 1000);
      
      // Refresh approvals list
      fetchData();
    }
  }, [fetchData]);
  
  // Connect to WebSocket
  useWebSocket({
    url: `ws://localhost:5001`,
    onMessage: handleWebSocketMessage,
    onError: (error) => console.error('WebSocket error:', error),
    onClose: () => console.log('WebSocket connection closed'),
    onOpen: () => console.log('WebSocket connection established')
  });

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredFolders = useMemo(() => {
    if (!folderSearchTerm) return folders;
    return folders.filter(folder => 
      folder.name.toLowerCase().includes(folderSearchTerm.toLowerCase())
    );
  }, [folders, folderSearchTerm]);

  const filteredClients = useMemo(() => {
    if (!activeFolderId) return [];
    const clientsInFolder = clients.filter(c => c.folderId === activeFolderId);
    if (!clientSearchTerm) return clientsInFolder;
    return clientsInFolder.filter(client =>
      client.name.toLowerCase().includes(clientSearchTerm.toLowerCase())
    );
  }, [clients, activeFolderId, clientSearchTerm]);
  
  const activeClient = useMemo(() => {
    return clients.find(c => c.id === activeClientId)
  }, [clients, activeClientId]);

  const activeClientSales = useMemo(() => {
    if (!activeClientId) return [];
    return sales.filter(s => s.clientId === activeClientId).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [sales, activeClientId]);

  const pendingApprovalCount = useMemo(() => approvals.filter(a => a.status === 'pending').length, [approvals]);

      const handleRegisterSale = useCallback(async (newSaleData: Omit<Sale, 'id' | 'date'>) => {
    try {
      const newSale = await api.createSale(newSaleData);
      // Normalizar el objeto de venta devuelto para que coincida con la estructura del estado
      const normalizedSale: Sale = {
        ...newSale,
        clientId: typeof newSale.clientId === 'object' && newSale.clientId !== null ? newSale.clientId._id : newSale.clientId,
      };
      setSales(prevSales => [...prevSales, normalizedSale]);
      showNotification('Venta registrada con éxito!', 'success');
    } catch (error) {
      showNotification('Error al registrar la venta.', 'error');
    }
  }, []);

  const handleOpenEditModal = (sale: Sale) => {
    setSaleToEdit(sale);
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setSaleToEdit(null);
  };

  const handleUpdateSale = async (updatedSale: Sale) => {
    try {
        const result = await api.updateSale(updatedSale.id, updatedSale);
        setSales(prevSales => prevSales.map(s => s.id === updatedSale.id ? result : s));
        showNotification('Venta actualizada con éxito.', 'success');
        handleCloseEditModal();
    } catch (error) {
        showNotification('Error al actualizar la venta.', 'error');
    }
  };

  const handleDeleteSale = useCallback((saleId: string) => {
    setSaleToDeleteId(saleId);
    setIsConfirmModalOpen(true);
  }, []);
  
  const confirmDeleteSale = useCallback(async () => {
    if (!saleToDeleteId) return;
    try {
      await api.deleteSale(saleToDeleteId);
      setSales(prevSales => prevSales.filter(s => s.id !== saleToDeleteId));
      showNotification('Venta eliminada con éxito.', 'success');
    } catch (error) {
      showNotification('Error al eliminar la venta.', 'error');
    } finally {
      setIsConfirmModalOpen(false);
      setSaleToDeleteId(null);
    }
  }, [saleToDeleteId]);

  const handleApprove = useCallback(async (approval: Approval, pricePerKg: number, weight: number | null) => {
    try {
        await api.updateApprovalStatus(approval.id, 'approved', pricePerKg, weight);
        // Actualizar el estado local para remover la aprobación de la lista de pendientes
        setApprovals(prev => prev.filter(a => a.id !== approval.id));
        // Refrescar los datos de ventas para mostrar el nuevo registro
        const salesResult = await api.getSales();
        const normalizedSales = salesResult.map((sale: any) => ({
          ...sale,
          clientId: sale.clientId?._id || sale.clientId,
        }));
        setSales(normalizedSales);
        
        showNotification('Aprobación procesada y venta registrada.', 'success');
    } catch (error) {
        showNotification('Error al aprobar el cobro.', 'error');
    }
  }, []);
  
  const handleReject = useCallback(async (approvalId: string) => {
    try {
        await api.updateApprovalStatus(approvalId, 'rejected');
        setApprovals(prev => prev.map(a => a.id === approvalId ? { ...a, status: 'rejected' } : a));
        showNotification(`Cobro rechazado.`, 'success');
    } catch (error) {
        showNotification('Error al rechazar el cobro.', 'error');
    }
  }, []);
  
  const handleCreateFolder = async () => {
    const folderName = prompt("Ingrese el nombre de la nueva carpeta:");
    if (folderName) {
      try {
        const newFolder = await api.createFolder(folderName);
        setFolders(prev => [...prev, newFolder]);
        showNotification('Carpeta creada con éxito.', 'success');
      } catch (error) {
        showNotification('Error al crear la carpeta.', 'error');
      }
    }
  };
  
  const handleClientCreated = (newClient: any) => {
    // El backend devuelve el cliente con `folderId` como un objeto populado.
    // Necesitamos normalizarlo para que coincida con la estructura del estado del frontend.
    const normalizedClient: Client = {
      ...newClient,
      id: newClient.id || newClient._id, // Asegurar que el id esté presente
      folderId: newClient.folderId._id, // Corregido: usar _id
      folderName: newClient.folderId.name, // Extraer el nombre de la carpeta
    };

    setClients(prev => [...prev, normalizedClient]);
    showNotification("Cliente creado con éxito.", 'success');
    setIsAddClientModalOpen(false); // Cerrar el modal
  };

  const handleClientUpdated = (updatedClient: Client) => {
    setClients(clients.map(c => c.id === updatedClient.id ? updatedClient : c));
    showNotification('Cliente actualizado correctamente');
  };

  const handleDeleteClient = (client: Client) => {
    setClientToDelete(client);
    setIsDeleteClientConfirmOpen(true);
  };

  const confirmDeleteClient = async () => {
    if (!clientToDelete) return;

    console.log('Intentando eliminar cliente:', clientToDelete);
    console.log('ID a eliminar:', clientToDelete.id);

    try {
      await api.deleteClient(clientToDelete.id);
      setClients(prevClients => prevClients.filter(c => c.id !== clientToDelete.id));
      showNotification('Cliente eliminado con éxito.', 'success');
    } catch (error) {
      showNotification('Error al eliminar el cliente.', 'error');
    } finally {
      setIsDeleteClientConfirmOpen(false);
      setClientToDelete(null);
    }
  };

  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !activeFolderId) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = await import('xlsx').then(xlsx => xlsx.read(data, { type: 'array' }));
        const sheetNames = workbook.SheetNames;

        if (sheetNames.length === 0) {
          showNotification('El archivo no contiene hojas para importar.', 'error');
          return;
        }

        showNotification(`Importando ${sheetNames.length} clientes...`, 'success');

        const creationPromises = sheetNames.map(name => 
          api.createClient({ name, folderId: activeFolderId, taxStatus: 'Consumidor Final' })
        );

        await Promise.all(creationPromises);

        showNotification('Todos los clientes han sido importados con éxito.', 'success');
        fetchData(); // Recargar la lista de clientes
      } catch (error) {
        console.error("Error al importar el archivo:", error);
        showNotification('Ocurrió un error al importar los clientes.', 'error');
      }
    };
    reader.readAsArrayBuffer(file);

    // Reset file input
    if(fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerFileImport = () => {
    fileInputRef.current?.click();
  };

  const handleExportCSV = useCallback(() => {
    if (!activeClientSales.length || !activeClient) return;

    let runningBalance = 0;
    const processedData = activeClientSales.map(sale => {
      const subtotal = sale.pricePerKg * sale.kg;
      const previousBalance = runningBalance;
      runningBalance = (previousBalance + subtotal) - sale.payment;
      return { ...sale, subtotal, previousBalance, finalBalance: runningBalance };
    });

    const headers = ['Fecha', 'Precio/KG', 'KG', 'Subtotal', 'Saldo Anterior', 'Pagos', 'Saldo Final'];
    const csvContent = [
        headers.join(';'),
        ...processedData.map(row => [
            new Date(row.date).toLocaleString('es-AR'),
            row.pricePerKg.toFixed(2).replace('.', ','),
            row.kg.toFixed(2).replace('.', ','),
            row.subtotal.toFixed(2).replace('.', ','),
            row.previousBalance.toFixed(2).replace('.', ','),
            row.payment.toFixed(2).replace('.', ','),
            row.finalBalance.toFixed(2).replace('.', ',')
        ].join(';'))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `estado_cuenta_${activeClient.name.replace(/\s/g, '_')}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    showNotification("Exportación iniciada.", 'success');

  }, [activeClientSales, activeClient]);

  const handleBackToFolders = () => {
    setActiveFolderId(null);
    setActiveClientId(null);
    setClientSearchTerm('');
  };

  const handleBackToClients = () => {
      setActiveClientId(null);
  }
  
  const handleClearPreselections = useCallback(() => {
    setPreselectedClientIdForSale(null);
    setPreselectedPaymentForSale(null);
  }, []);

  const handleViewChange = (view: AdminView) => {
      setActiveView(view);
      handleBackToFolders();
      setFolderSearchTerm('');
      handleClearPreselections();
      setIsMobileMenuOpen(false);
  }
  
  const handleSelectFolder = (folderId: string) => {
    setActiveFolderId(folderId);
    setClientSearchTerm('');
  }

  const handleNewSaleForClient = (clientId: string) => {
      const client = clients.find(c => c.id === clientId);
      if(client) {
          handleClearPreselections();
          setPreselectedClientIdForSale(clientId);
          setActiveView('ventas');
      }
  }

  const handleEditClient = (client: Client) => {
    setClientToEdit(client);
    setIsEditClientModalOpen(true);
  };

  const renderHeaderTitle = () => {
    switch(activeView) {
      case 'dashboard': return `Bienvenido, ${user.username}`;
      case 'clientes': 
        if(activeClientId) return `${activeClient?.name}`;
        if(activeFolderId) return `${folders.find(f => f.id === activeFolderId)?.name}`;
        return 'Carpetas de Clientes';
      case 'ventas': return 'Nueva Venta Directa';
      case 'aprobaciones': return 'Aprobaciones Pendientes';
      case 'usuarios': return 'Gestión de Usuarios';
      default: return 'Panel de Administrador';
    }
  };
  
  const NavButton = ({ view, label, icon }: { view: AdminView, label: string, icon: React.ReactNode }) => (
     <button
        onClick={() => handleViewChange(view)}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 text-sm font-semibold w-full text-left ${
          activeView === view ? 'shadow-neumorphic-inset text-primary' : 'hover:shadow-neumorphic-pressed'
        }`}
      >
        {icon}
        <span>{label}</span>
      </button>
  );

  const StatCard = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string | number }) => (
    <div className="p-6 rounded-2xl shadow-neumorphic bg-base-100 flex items-center gap-6">
        <div className="p-4 rounded-full shadow-neumorphic-inset flex-shrink-0">
            {icon}
        </div>
        <div>
            <div className="text-3xl font-bold text-slate-800">{value}</div>
            <div className="text-sm font-semibold text-slate-500">{label}</div>
        </div>
    </div>
  );

  const renderDashboardContent = () => {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            <StatCard 
                icon={<BellIcon className="h-8 w-8 text-primary"/>}
                label="Aprobaciones Pendientes"
                value={pendingApprovalCount}
            />
            <StatCard 
                icon={<UsersIcon className="h-8 w-8 text-secondary"/>}
                label="Clientes Totales"
                value={clients.length}
            />
            <StatCard 
                icon={<FolderIcon className="h-8 w-8 text-accent"/>}
                label="Carpetas de Clientes"
                value={folders.length}
            />
        </div>
    );
  }

  const renderClientContent = () => {
    if(activeClientId && activeClient) {
        return (
            <div>
                 <div className="flex justify-between items-center mb-6">
                    <button onClick={handleBackToClients} className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-primary p-2 rounded-lg hover:shadow-neumorphic-pressed">
                      <ChevronLeftIcon className="h-4 w-4" />
                      Volver a la lista de clientes
                    </button>
                    <div className="flex items-center gap-4">
                        <button onClick={() => handleNewSaleForClient(activeClientId)} className="flex items-center gap-2 py-2 px-4 rounded-lg shadow-neumorphic hover:shadow-neumorphic-pressed transition-all text-sm font-semibold bg-primary text-white hover:bg-primary/90">
                            <PlusIcon className="h-4 w-4"/>
                            Nueva Venta
                        </button>
                        <button onClick={handleExportCSV} className="flex items-center gap-2 py-2 px-4 rounded-lg shadow-neumorphic hover:shadow-neumorphic-pressed transition-all text-sm font-semibold">
                            <FileDownIcon className="h-4 w-4"/>
                            Exportar Vista
                        </button>
                    </div>
                </div>
                <ClientTable sales={activeClientSales} onEditSale={handleOpenEditModal} onDeleteSale={handleDeleteSale} />
            </div>
        );
    }
    
    if (activeFolderId) {
        return (
            <div>
                <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
                    <button onClick={handleBackToFolders} className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-primary p-2 rounded-lg hover:shadow-neumorphic-pressed">
                        <ChevronLeftIcon className="h-4 w-4" />
                        Volver a Carpetas
                    </button>
                    <div className="flex items-center gap-4 flex-grow justify-end">
                        <div className="relative w-full sm:w-64">
                            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                            <input
                              type="text"
                              placeholder="Buscar cliente..."
                              value={clientSearchTerm}
                              onChange={(e) => setClientSearchTerm(e.target.value)}
                              className="w-full pl-12 pr-4 py-3 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50"
                            />
                        </div>
                         <button onClick={() => setIsAddClientModalOpen(true)} className="flex items-center gap-2 py-3 px-4 rounded-lg shadow-neumorphic-inset hover:shadow-neumorphic-pressed transition-all text-sm font-semibold text-slate-600">
                            <PlusIcon className="h-4 w-4"/>
                            Nuevo Cliente
                        </button>
                        <button onClick={triggerFileImport} className="flex items-center gap-2 py-3 px-4 rounded-lg shadow-neumorphic-inset hover:shadow-neumorphic-pressed transition-all text-sm font-semibold text-slate-600">
                            <FileDownIcon className="h-4 w-4"/>
                            Importar Clientes
                        </button>
                        <input 
                          type="file" 
                          ref={fileInputRef} 
                          onChange={handleFileImport}
                          className="hidden"
                          accept=".xlsx, .xls"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                    {filteredClients.map(client => (
                        <div key={client.id} className="relative group">
                            <div 
                                onClick={() => setActiveClientId(client.id)} 
                                className="p-3 rounded-xl shadow-neumorphic text-center hover:shadow-neumorphic-pressed transition-all duration-200 aspect-square flex flex-col justify-center items-center cursor-pointer"
                            >
                                <UsersIcon className="h-10 w-10 mx-auto mb-3 text-secondary"/>
                                <h3 className="font-semibold text-center text-base text-slate-700">{client.name}</h3>
                            </div>
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleEditClient(client);
                                }} 
                                className="absolute top-1 right-1 p-1 text-slate-500 hover:text-primary rounded-full hover:bg-slate-100 transition-colors" 
                                title="Editar cliente"
                            >
                                <EditIcon className="h-3 w-3"/>
                            </button>
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleNewSaleForClient(client.id);
                                }} 
                                className="absolute bottom-1 right-1 p-1 text-secondary hover:text-secondary/80 rounded-full hover:bg-slate-100 transition-colors" 
                                title="Nueva venta"
                            >
                                <PlusIcon className="h-3 w-3"/>
                            </button>
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteClient(client);
                                }} 
                                className="absolute top-1 left-1 p-1 text-slate-500 hover:text-danger rounded-full hover:bg-slate-100 transition-colors" 
                                title="Eliminar cliente"
                            >
                                <Trash2Icon className="h-3 w-3"/>
                            </button>
                        </div>
                    ))}
                </div>
                {filteredClients.length === 0 && clientSearchTerm && (
                    <div className="text-center py-12 text-slate-500">
                        No se encontraron clientes con ese nombre.
                    </div>
                )}
            </div>
        )
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-8 flex-wrap gap-4">
                 <div className="relative w-full sm:w-72">
                    <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Buscar carpeta..."
                      value={folderSearchTerm}
                      onChange={(e) => setFolderSearchTerm(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                </div>
                 <button onClick={handleCreateFolder} className="flex items-center gap-2 py-3 px-4 rounded-lg shadow-neumorphic-inset hover:shadow-neumorphic-pressed transition-all text-sm font-semibold text-slate-600">
                    <FolderPlusIcon className="h-4 w-4"/>
                    Nueva Carpeta
                </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {filteredFolders.map(folder => (
                    <button key={folder.id} onClick={() => handleSelectFolder(folder.id)} className="p-3 rounded-xl shadow-neumorphic hover:shadow-neumorphic-pressed transition-all duration-300 flex flex-col items-center justify-center gap-2 aspect-square">
                        <FolderIcon className="h-12 w-12 text-accent"/>
                        <h3 className="font-semibold text-center text-base text-slate-700">{folder.name}</h3>
                    </button>
                ))}
            </div>
            {filteredFolders.length === 0 && folderSearchTerm && (
                <div className="text-center py-12 text-slate-500">
                    No se encontraron carpetas con ese nombre.
                </div>
            )}
        </div>
    )
  }

  const mobileNav = (
    <div className="absolute top-full right-0 mt-2 w-64 p-4 rounded-2xl shadow-neumorphic bg-base-100 md:hidden">
        <nav className="flex flex-col gap-2">
            <NavButton view="dashboard" label="Inicio" icon={<HomeIcon className="h-5 w-5" />} />
            <NavButton view="clientes" label="Clientes" icon={<UsersIcon className="h-5 w-5" />} />
            <NavButton view="ventas" label="Nueva Venta" icon={<ShoppingBagIcon className="h-5 w-5" />} />
            <NavButton view="aprobaciones" label="Aprobaciones" icon={
                <div className="relative">
                    <BellIcon className="h-5 w-5"/>
                    {pendingApprovalCount > 0 && (
                        <span className="absolute -top-1 -right-1 flex h-3 w-3 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                        </span>
                    )}
                </div>
            } />
        </nav>
    </div>
  );

  if (isLoading) {
      return (
          <div className="flex items-center justify-center min-h-screen">
              <div className="text-lg font-bold text-slate-800">Cargando...</div>
          </div>
      )
  }

  return (
    <div className="flex flex-col min-h-screen bg-base-100 font-sans text-slate-800">
      <NotificationSound play={playNotificationSound} />
      <header className="w-full px-6 lg:px-8 py-4 bg-base-100 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
            <img src="/LOGOMAERO.png" alt="Logo Maero" className="h-10 w-auto" />
            <div>
              <div className="text-2xl font-bold text-slate-800">Abasto J-MAC</div>
              <p className="text-xs text-slate-500 -mt-1">B&G Systems</p>
            </div>
            <nav className="hidden md:flex items-center gap-4 ml-4">
                <NavButton view="dashboard" label="Inicio" icon={<HomeIcon className="h-5 w-5" />} />
                <NavButton view="clientes" label="Clientes" icon={<UsersIcon className="h-5 w-5" />} />
                <NavButton view="ventas" label="Nueva Venta" icon={<ShoppingBagIcon className="h-5 w-5" />} />
                <NavButton view="usuarios" label="Usuarios" icon={<UsersIcon className="h-5 w-5" />} />
                <NavButton view="aprobaciones" label="Aprobaciones" icon={
                    <div className="relative">
                        <BellIcon className="h-5 w-5"/>
                        {pendingApprovalCount > 0 && (
                            <span className="absolute -top-2 -right-2 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                                {pendingApprovalCount}
                            </span>
                        )}
                    </div>
                } />
            </nav>
        </div>
        <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
                <div className="font-semibold text-slate-800">{user.username}</div>
                <div className="text-sm text-slate-500">{user.role}</div>
            </div>
            <button onClick={onLogout} className="p-3 rounded-full shadow-neumorphic hover:shadow-neumorphic-pressed transition-all" title="Cerrar Sesión">
                <LogOutIcon className="h-5 w-5 text-danger"/>
            </button>
            <div className="md:hidden relative">
                <button onClick={() => setIsMobileMenuOpen(prev => !prev)} className="p-3 rounded-full shadow-neumorphic hover:shadow-neumorphic-pressed transition-all" title="Menú">
                    <MenuIcon className="h-5 w-5" />
                </button>
                {isMobileMenuOpen && mobileNav}
            </div>
        </div>
      </header>

      <main className="flex-1 p-6 lg:p-8">
        <div className="p-6 lg:p-8 rounded-2xl shadow-neumorphic bg-base-100">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-slate-800">{renderHeaderTitle()}</h1>
            </header>

            <div className="flex-1">
              {activeView === 'dashboard' && renderDashboardContent()}
              {activeView === 'clientes' && renderClientContent()}
              {activeView === 'ventas' && <SalesForm folders={folders} clients={clients} onRegisterSale={handleRegisterSale} preselectedClientId={preselectedClientIdForSale} preselectedPayment={preselectedPaymentForSale} onClearPreselections={handleClearPreselections} />}
              {activeView === 'aprobaciones' && <ApprovalsPanel approvals={approvals} clients={clients} onApprove={(approval, pricePerKg, weight) => handleApprove(approval, pricePerKg, weight)} onReject={handleReject} />}
              {activeView === 'usuarios' && <UserManagementPanel />}
            </div>
        </div>
      </main>
      
      {isEditModalOpen && saleToEdit && (
          <EditSaleModal
            sale={saleToEdit}
            onClose={handleCloseEditModal}
            onSave={handleUpdateSale}
          />
      )}

      <ConfirmationModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={confirmDeleteSale}
        title="Confirmar Eliminación"
        message="¿Está seguro de que desea eliminar este registro de venta? Esta acción no se puede deshacer."
      />

      <AddClientModal 
        isOpen={isAddClientModalOpen}
        onClose={() => setIsAddClientModalOpen(false)}
        onClientCreated={handleClientCreated}
      />

      {isEditClientModalOpen && clientToEdit && (
        <EditClientModal
          isOpen={isEditClientModalOpen}
          onClose={() => setIsEditClientModalOpen(false)}
          client={clientToEdit}
          onClientUpdated={handleClientUpdated}
        />
      )}

      <ConfirmationModal
        isOpen={isDeleteClientConfirmOpen}
        onClose={() => setIsDeleteClientConfirmOpen(false)}
        onConfirm={confirmDeleteClient}
        title="Confirmar Eliminación de Cliente"
        message={`¿Está seguro de que desea eliminar a ${clientToDelete?.name}? Esta acción eliminará también todas las ventas asociadas y no se puede deshacer.`}
      />

       {notification && (
          <div className={`fixed bottom-6 right-6 py-3 px-5 rounded-xl shadow-neumorphic ${notification.type === 'success' ? 'bg-success' : 'bg-danger'} text-white font-semibold animate-fade-in-out z-20`}>
              {notification.message}
          </div>
      )}
    </div>
  );
};

export default AdminDashboard;