import React, { useState, useMemo, useEffect, useRef } from 'react';
import { User, Folder, Client } from '../types';
import * as api from '../api';
import { TruckIcon, SendIcon, LogOutIcon } from './icons';

interface RepartidorDashboardProps {
  user: User;
  onLogout: () => void;
}

const RepartidorDashboard: React.FC<RepartidorDashboardProps> = ({ user, onLogout }) => {
  const [view, setView] = useState<'main' | 'form' | 'success'>('main');
  const [folders, setFolders] = useState<Folder[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedFolder, setSelectedFolder] = useState('');
  const [selectedClient, setSelectedClient] = useState('');
  const [clientSearchTerm, setClientSearchTerm] = useState('');
  const [isClientListOpen, setIsClientListOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const [imageData, setImageData] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'efectivo' | 'cheque' | 'transferencia' | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
      const fetchData = async () => {
          setIsLoading(true);
          try {
              const [foldersData, clientsData] = await Promise.all([
                  api.getFolders(),
                  api.getClients(),
              ]);
              
              // Normalize client data
              const normalizedClients = clientsData.map((client: any) => ({
                  ...client,
                  folderId: client.folderId?._id || client.folderId,
                  folderName: client.folderId?.name,
              }));
              
              setFolders(foldersData);
              setClients(normalizedClients);
          } catch (err) {
              setError("No se pudieron cargar los datos. Intente recargar.");
          } finally {
              setIsLoading(false);
          }
      };
      fetchData();
  }, []);

  const clientsInFolder = useMemo(() => clients.filter(c => c.folderId === selectedFolder), [clients, selectedFolder]);

  const filteredClients = useMemo(() => {
    if (!clientSearchTerm) {
        return clientsInFolder;
    }
    return clientsInFolder.filter(c => 
        c.name.toLowerCase().includes(clientSearchTerm.toLowerCase())
    );
  }, [clientsInFolder, clientSearchTerm]);

  const startCamera = async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                facingMode: 'environment',
                width: { ideal: 1280 },
                height: { ideal: 720 }
            } 
        });
        if (videoRef.current) {
            videoRef.current.srcObject = stream;
        }
        setShowCamera(true);
    } catch (err) {
        console.error("Error accessing camera:", err);
        setError("No se pudo acceder a la cámara. Asegúrese de haber otorgado los permisos necesarios.");
    }
  };

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        
        if (context) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            
            const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8);
            setImageData(imageDataUrl);
            
            // Stop all video tracks
            if (video.srcObject) {
                const stream = video.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
            }
            
            setShowCamera(false);
        }
    }
  };

  const removePhoto = () => {
    setImageData(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient || !amount || !paymentMethod) {
      setError('Por favor complete todos los campos requeridos');
      return;
    }
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      // Validate amount
      const amountValue = parseFloat(amount);
      if (isNaN(amountValue) || amountValue <= 0) {
        throw new Error('El monto debe ser un número mayor a cero');
      }
      
      // Get the selected client
      const client = clients.find(c => c.id === selectedClient);
      if (!client) {
        throw new Error('Cliente no encontrado');
      }

      // Prepare the approval data
      const approvalData: any = {
        clientId: selectedClient,
        amount: amountValue,
        repartidor: user.username,
        paymentMethod: paymentMethod
      };
      
      // Add image data if available
      if (imageData) {
        // Ensure the image data is in the correct format
        if (typeof imageData === 'string' && imageData.startsWith('data:image/')) {
          approvalData.imageData = imageData;
        } else {
          console.warn('Formato de imagen no válido, omitiendo...');
        }
      }
      
      // Submit the approval
      await api.createApproval(approvalData);
      
      // Reset form and show success
      setView('success');
      setImageData(null);
    } catch (err: any) {
      console.error('Error al enviar el cobro:', err);
      setError(err.message || 'Error al enviar el cobro. Intente de nuevo.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setSelectedFolder('');
    setSelectedClient('');
    setClientSearchTerm('');
    setAmount('');
    setPaymentMethod(null);
    setError(null);
    setView('main');
  }

  const renderContent = () => {
    if (isLoading) {
        return <div className="text-center p-8">Cargando datos...</div>
    }

    switch (view) {
      case 'success':
        return (
            <div className="text-center space-y-6">
                <div className="mx-auto h-20 w-20 flex items-center justify-center rounded-full bg-success/10 shadow-neumorphic">
                    <SendIcon className="h-10 w-10 text-success" />
                </div>
                <h2 className="text-2xl font-bold">¡Enviado con éxito!</h2>
                <p className="text-slate-600">El administrador revisará el cobro registrado.</p>
                <button
                    onClick={resetForm}
                    className="w-full py-4 px-4 bg-primary text-white font-bold rounded-xl shadow-neumorphic hover:bg-primary/90 active:shadow-neumorphic-pressed transition-all duration-200"
                >
                    Registrar Otro Cobro
                </button>
            </div>
        );
      case 'form':
        return (
          <form onSubmit={handleSubmit} className="w-full space-y-6">
            <h2 className="text-2xl font-bold text-center">Registrar Cobro</h2>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Seleccionar Carpeta</label>
              <select
                value={selectedFolder}
                onChange={(e) => {
                    setSelectedFolder(e.target.value);
                    setSelectedClient('');
                    setClientSearchTerm('');
                }}
                className="w-full p-4 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50 text-lg"
              >
                <option value="" disabled>-- Elija una carpeta --</option>
                {folders.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
            <div className="relative">
              <label className="block text-sm font-medium text-slate-700 mb-2">Buscar Cliente</label>
              <input
                type="text"
                value={clientSearchTerm}
                onChange={(e) => {
                    setClientSearchTerm(e.target.value);
                    setSelectedClient('');
                    setIsClientListOpen(true);
                }}
                onFocus={() => setIsClientListOpen(true)}
                onBlur={() => setTimeout(() => setIsClientListOpen(false), 100)}
                disabled={!selectedFolder}
                placeholder={selectedFolder ? "Escriba para buscar..." : "Seleccione una carpeta primero"}
                className="w-full p-4 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50 text-lg disabled:opacity-50"
              />
              {isClientListOpen && selectedFolder && filteredClients.length > 0 && (
                  <ul className="absolute z-10 w-full mt-1 bg-base-100 border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {filteredClients.map(client => (
                          <li 
                              key={client.id}
                              className="p-3 hover:bg-primary/10 cursor-pointer text-lg"
                              onMouseDown={() => {
                                  setSelectedClient(client.id);
                                  setClientSearchTerm(client.name);
                                  setIsClientListOpen(false);
                              }}
                          >
                              {client.name}
                          </li>
                      ))}
                  </ul>
              )}
            </div>
            <div className="grid grid-cols-1 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Monto Cobrado</label>
                    <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="$ 0.00"
                        className="w-full p-4 bg-base-100 rounded-lg shadow-neumorphic-inset focus:outline-none focus:ring-2 focus:ring-primary/50 text-2xl font-bold text-center"
                        required
                    />
                </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Método de Pago</label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('efectivo')}
                  className={`p-4 rounded-lg font-bold text-lg transition-all duration-200 ${
                    paymentMethod === 'efectivo'
                      ? 'bg-primary text-white shadow-neumorphic-pressed'
                      : 'bg-base-100 shadow-neumorphic'
                  }`}
                >
                  Efectivo
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cheque')}
                  className={`p-4 rounded-lg font-bold text-lg transition-all duration-200 ${
                    paymentMethod === 'cheque'
                      ? 'bg-primary text-white shadow-neumorphic-pressed'
                      : 'bg-base-100 shadow-neumorphic'
                  }`}
                >
                  Cheque
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('transferencia')}
                  className={`p-4 rounded-lg font-bold text-lg transition-all duration-200 ${
                    paymentMethod === 'transferencia'
                      ? 'bg-primary text-white shadow-neumorphic-pressed'
                      : 'bg-base-100 shadow-neumorphic'
                  }`}
                >
                  Transferencia
                </button>
              </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Foto del comprobante (opcional)</label>
                {!imageData ? (
                    <button
                        type="button"
                        onClick={startCamera}
                        className="w-full p-4 border-2 border-dashed border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                        <span className="text-primary">📸 Tomar foto</span>
                    </button>
                ) : (
                    <div className="relative">
                        <img 
                            src={imageData} 
                            alt="Comprobante" 
                            className="w-full h-48 object-cover rounded-lg border border-slate-200"
                        />
                        <button
                            type="button"
                            onClick={removePhoto}
                            className="absolute top-2 right-2 bg-danger/90 text-white rounded-full p-1"
                            title="Eliminar foto"
                        >
                            ✕
                        </button>
                    </div>
                )}
            </div>
            {error && <p className="text-sm text-center text-danger">{error}</p>}
            <button
                type="submit"
                disabled={isSubmitting || !selectedClient || !amount || !paymentMethod}
                className="w-full py-4 px-4 bg-primary text-white font-bold rounded-xl shadow-neumorphic hover:bg-primary/90 active:shadow-neumorphic-pressed transition-all duration-200 flex items-center justify-center gap-2 text-lg disabled:opacity-70 disabled:cursor-wait"
            >
                {isSubmitting ? 'Enviando...' : 'Enviar para Aprobación'} <SendIcon className="h-5 w-5"/>
            </button>
            <button
                type="button"
                onClick={() => setView('main')}
                className="w-full py-3 text-center text-slate-600 font-semibold"
            >
                Cancelar
            </button>
          </form>
        );
      case 'main':
      default:
        return (
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-bold">Bienvenido, {user.username}</h2>
            <p className="text-slate-600">¿Listo para registrar una entrega?</p>
            <button
              onClick={() => setView('form')}
              className="w-full py-8 px-6 bg-primary text-white font-bold rounded-2xl shadow-neumorphic hover:bg-primary/90 active:shadow-neumorphic-pressed transition-all duration-200 flex flex-col items-center justify-center gap-4 text-xl"
            >
              <TruckIcon className="h-12 w-12" />
              <span>Registrar Cobro de Entrega</span>
            </button>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
       <button onClick={onLogout} className="absolute top-4 right-4 p-3 rounded-full shadow-neumorphic hover:shadow-neumorphic-pressed transition-all" title="Cerrar Sesión">
            <LogOutIcon className="h-6 w-6 text-danger"/>
        </button>
      <div className="w-full max-w-lg p-8 rounded-3xl shadow-neumorphic bg-base-100">
        {renderContent()}
      </div>
      
      {/* Camera Modal */}
      {showCamera && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex flex-col items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg overflow-hidden w-full max-w-md">
                  <div className="relative w-full" style={{ paddingBottom: '75%' }}>
                      <video 
                          ref={videoRef} 
                          autoPlay 
                          playsInline
                          className="absolute inset-0 w-full h-full object-cover"
                      />
                      <canvas ref={canvasRef} className="hidden" />
                  </div>
                  <div className="p-4 flex justify-center gap-4 bg-white">
                      <button
                          onClick={() => {
                              if (videoRef.current?.srcObject) {
                                  const stream = videoRef.current.srcObject as MediaStream;
                                  stream.getTracks().forEach(track => track.stop());
                              }
                              setShowCamera(false);
                          }}
                          className="px-6 py-2 bg-danger text-white rounded-lg"
                      >
                          Cancelar
                      </button>
                      <button
                          onClick={takePhoto}
                          className="px-6 py-2 bg-primary text-white rounded-lg"
                      >
                          Tomar foto
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default RepartidorDashboard;
