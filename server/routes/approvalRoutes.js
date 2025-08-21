import express from 'express';
import Approval from '../models/Approval.js';
import Sale from '../models/Sale.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { notifyNewApproval } from '../websocket.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../../public/uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

const router = express.Router();

// Helper function to save base64 image
const saveBase64Image = async (base64Data, filename) => {
    try {
        const matches = base64Data.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);
        if (!matches || matches.length !== 3) {
            throw new Error('Invalid base64 string');
        }
        
        const ext = matches[1].split('/')[1];
        const filePath = path.join(uploadsDir, `${filename}.${ext}`);
        const fileData = matches[2];
        
        await fs.promises.writeFile(filePath, fileData, 'base64');
        return `/uploads/${filename}.${ext}`;
    } catch (error) {
        console.error('Error saving image:', error);
        return null;
    }
};

// @desc    Obtener todas las aprobaciones
// @route   GET /api/approvals
router.get('/', async (req, res) => {
  try {
    const approvals = await Approval.find({}).populate('clientId', 'name');
    res.json(approvals);
  } catch (error) {
    console.error('Error fetching approvals:', error);
    res.status(500).json({ message: 'Error del servidor al obtener las aprobaciones' });
  }
});

// @desc    Obtener una aprobación por ID
// @route   GET /api/approvals/:id
router.get('/:id', async (req, res) => {
  try {
    const approval = await Approval.findById(req.params.id).populate('clientId', 'name');
    if (!approval) {
      return res.status(404).json({ message: 'Aprobación no encontrada' });
    }
    res.json(approval);
  } catch (error) {
    console.error('Error fetching approval:', error);
    res.status(500).json({ 
      message: 'Error del servidor al obtener la aprobación',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @desc    Crear una nueva solicitud de aprobación
// @route   POST /api/approvals
router.post('/', async (req, res) => {
  try {
    const { clientId, amount, repartidor, imageData, weight, paymentMethod } = req.body;
    
    // Validate required fields
    if (!clientId || !amount || !repartidor || !paymentMethod) {
      return res.status(400).json({ message: 'Faltan campos requeridos' });
    }
    
    let imageUrl = null;
    
    // Handle image data if provided
    if (imageData) {
      const filename = `check-${Date.now()}`;
      imageUrl = await saveBase64Image(imageData, filename);
    }
    
    const newApproval = new Approval({
      clientId,
      amount: parseFloat(amount),
      repartidor: repartidor.toString(), // Ensure repartidor is stored as string
      date: new Date(),
      status: 'pending',
      imageUrl,
      weight: weight ? parseFloat(weight) : undefined,
      paymentMethod
    });
    
    const createdApproval = await newApproval.save();
    
    // Populate client name for the response
    const result = await Approval.findById(createdApproval._id).populate('clientId', 'name');
    
    // Notify all connected clients about the new approval
    notifyNewApproval(result);
    
    res.status(201).json(result);
  } catch (error) {
    console.error('Error creating approval:', error);
    res.status(400).json({ 
      message: error.message || 'Error al crear la aprobación',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// @desc    Actualizar estado de una aprobación
// @route   PUT /api/approvals/:id
router.put('/:id', async (req, res) => {
  try {
    const { status, pricePerKg } = req.body;
    
    if (!status || !['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Estado de aprobación inválido. Debe ser "approved" o "rejected"' });
    }
    
    const approval = await Approval.findById(req.params.id);
    
    if (!approval) {
      return res.status(404).json({ message: 'Aprobación no encontrada' });
    }
    
    approval.status = status;
    await approval.save();
    
    if (status === 'approved') {
      if (!pricePerKg || isNaN(parseFloat(pricePerKg)) || parseFloat(pricePerKg) <= 0) {
        return res.status(400).json({ message: 'Para aprobar, se requiere un precio por kilo válido.' });
      }

      const weightAmount = approval.weight || 0;
      if (weightAmount <= 0) {
        return res.status(400).json({ message: 'No se puede registrar la venta sin un peso válido en la aprobación.' });
      }

      const newSale = new Sale({
        paymentMethod: approval.paymentMethod,
        clientId: approval.clientId,
        payment: approval.amount, // Usar el pago real de la aprobación
        kg: weightAmount,
        pricePerKg: parseFloat(pricePerKg),
        date: new Date()
      });
      
      await newSale.save();
    }
    
    const updatedApproval = await Approval.findById(approval._id).populate('clientId', 'name');
    res.json(updatedApproval);
    
  } catch (error) {
    console.error('Error updating approval:', error);
    res.status(500).json({ 
      message: 'Error del servidor al actualizar la aprobación',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

export default router;
