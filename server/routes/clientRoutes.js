import express from 'express';
import Client from '../models/Client.js';

const router = express.Router();

// @desc    Obtener todos los clientes
// @route   GET /api/clients
router.get('/', async (req, res) => {
  try {
    const clients = await Client.find({}).populate('folderId', 'name');
    res.json(clients);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor' });
  }
});

// @desc    Crear un nuevo cliente
// @route   POST /api/clients
router.post('/', async (req, res) => {
  try {
    const { name, folderId, taxStatus, address, notes, pricePerKg } = req.body;
    if (!name || !folderId || !taxStatus) {
      return res.status(400).json({ message: 'Nombre, localidad (folderId) y situación fiscal son requeridos' });
    }
    const client = new Client({ 
      name, 
      folderId, 
      taxStatus, 
      address: address || '', 
      notes: notes || '',
      pricePerKg: pricePerKg || 0
    });
    const createdClient = await client.save();
    
    // Populamos el cliente creado para devolverlo con el nombre de la carpeta
    const populatedClient = await Client.findById(createdClient._id).populate('folderId', 'name');

    res.status(201).json(populatedClient);
  } catch (error) {
    console.error('Error al crear cliente:', error);
    res.status(500).json({ message: 'Error del servidor al crear el cliente' });
  }
});

// @desc    Actualizar un cliente existente
// @route   PUT /api/clients/:clientId
router.put('/:clientId', async (req, res) => {
  try {
    const { clientId } = req.params;
    const { name, folderId, taxStatus, address, notes, pricePerKg } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (folderId) updateData.folderId = folderId;
    if (taxStatus) updateData.taxStatus = taxStatus;
    if (address !== undefined) updateData.address = address;
    if (notes !== undefined) updateData.notes = notes;
    if (pricePerKg !== undefined) updateData.pricePerKg = parseFloat(pricePerKg) || 0;

    const updatedClient = await Client.findByIdAndUpdate(
      clientId,
      { $set: updateData },
      { new: true, runValidators: true }
    ).populate('folderId', 'name');

    if (!updatedClient) {
      return res.status(404).json({ message: 'Cliente no encontrado' });
    }

    res.json(updatedClient);
  } catch (error) {
    console.error('Error al actualizar cliente:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Error del servidor al actualizar el cliente' });
  }
});

// @desc    Eliminar un cliente
// @route   DELETE /api/clients/:clientId
router.delete('/:clientId', async (req, res) => {
  try {
    const { clientId } = req.params;
    const deletedClient = await Client.findByIdAndDelete(clientId);

    if (!deletedClient) {
      return res.status(404).json({ message: 'Cliente no encontrado' });
    }

    res.json({ message: 'Cliente eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar cliente:', error);
    res.status(500).json({ message: 'Error del servidor al eliminar el cliente' });
  }
});

export default router;
