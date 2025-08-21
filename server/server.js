import path from 'path';
import { fileURLToPath } from 'url';
// Since __dirname is not available in ES modules by default, we create it.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import connectDB from './config/db.js';
import folderRoutes from './routes/folderRoutes.js';
import clientRoutes from './routes/clientRoutes.js';
import saleRoutes from './routes/saleRoutes.js';
import approvalRoutes from './routes/approvalRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { wss, setupWebSocketServer, notifyNewApproval } from './websocket.js';

const app = express();
const PORT = process.env.PORT || 5001;
const HOST = process.env.HOST || 'localhost'; // Obtener el host desde .env
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'; // Obtener la URL del frontend desde .env

// Middlewares
const corsOptions = {
  // Ahora el origen incluye la URL de tu frontend con la IP del VPS
  // También se incluye la propia URL del backend para peticiones internas si fuera necesario.
  origin: [FRONTEND_URL, `http://${HOST}:${PORT}`, `http://localhost:${PORT}`],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions)); // Enable pre-flight for all routes
app.use(express.json()); // Permite al servidor entender JSON

// Servir archivos estáticos desde la carpeta public
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// --- Conexión a la Base de Datos ---
connectDB();

// --- Rutas de la API ---
app.get('/', (req, res) => {
  res.send('MAERO Backend API is running!');
});

// Usar rutas
app.use('/api/folders', folderRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/approvals', approvalRoutes);
app.use('/api/users', userRoutes);

// Create HTTP server
const server = createServer(app);

// Setup WebSocket server
setupWebSocketServer(server);

// Log WebSocket server ready
wss.on('listening', () => {
  console.log('WebSocket server is ready');
});

// Start the server
// Ahora usa la variable HOST para escuchar
server.listen(PORT, HOST, () => {
  console.log(`Server running on ${HOST}:${PORT}`); // Muestra la IP/Host real
  console.log(`Mode: ${process.env.NODE_ENV || 'development'}`);
  console.log(`HTTP server: http://${HOST}:${PORT}`); // Muestra la IP/Host real
  console.log(`WebSocket server: ws://${HOST}:${PORT}`); // Muestra la IP/Host real
});