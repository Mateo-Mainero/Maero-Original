import { WebSocketServer } from 'ws';

const clients = new Set();
const wss = new WebSocketServer({ 
  noServer: true,
  clientTracking: true,
  // Increase max payload size if needed
  maxPayload: 10 * 1024 * 1024 // 10MB
});

// Handle new WebSocket connections
wss.on('connection', (ws, request) => {
  // Add client to tracking
  clients.add(ws);
  console.log(`New WebSocket connection. Total clients: ${clients.size}`);

  // Set up ping/pong for connection health
  const pingInterval = setInterval(() => {
    if (ws.readyState === ws.OPEN) {
      ws.ping();
    }
  }, 30000); // Send ping every 30 seconds

  // Send a welcome message
  if (ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify({
      type: 'CONNECTION_ESTABLISHED',
      message: 'Connected to WebSocket server',
      timestamp: new Date().toISOString()
    }));
  }

  ws.on('pong', () => {
    // Client responded to ping, connection is alive
  });

  ws.on('close', (code, reason) => {
    clearInterval(pingInterval);
    clients.delete(ws);
    console.log(`WebSocket client disconnected. Code: ${code}, Reason: ${reason}. Remaining clients: ${clients.size}`);
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
    ws.close();
  });

  // Handle incoming messages
  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data);
      console.log('Received message:', message);
      // Handle different message types here if needed
    } catch (error) {
      console.error('Error parsing WebSocket message:', error);
    }
  });
});

/**
 * Setup WebSocket server to handle HTTP upgrade requests
 * @param {http.Server} server - HTTP server instance
 */
function setupWebSocketServer(server) {
  // Handle HTTP -> WebSocket upgrade
  server.on('upgrade', (request, socket, head) => {
    // Optional: Add authentication/validation here
    console.log('Received WebSocket upgrade request');
    
    // Handle the WebSocket handshake
    wss.handleUpgrade(request, socket, head, (ws) => {
      console.log('WebSocket upgrade successful');
      wss.emit('connection', ws, request);
    });
    
    // Handle upgrade errors
    socket.on('error', (error) => {
      console.error('WebSocket upgrade error:', error);
      socket.destroy();
    });
  });
  
  console.log('WebSocket server setup complete');
}

/**
 * Notify all connected clients about a new approval
 * @param {Object} approval - The approval data to send
 */
function notifyNewApproval(approval) {
  if (!clients.size) return;

  const message = JSON.stringify({
    type: 'NEW_APPROVAL',
    data: approval,
    timestamp: new Date().toISOString()
  });

  let connectedClients = 0;
  clients.forEach((client) => {
    if (client.readyState === 1) { // WebSocket.OPEN
      connectedClients++;
      client.send(message, (error) => {
        if (error) {
          console.error('Error sending WebSocket message:', error);
        }
      });
    }
  });
  
  console.log(`Notified ${connectedClients} clients about new approval`);
}

export { 
  wss, 
  notifyNewApproval,
  setupWebSocketServer
};
