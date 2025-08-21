import express from 'express';
import Sale from '../models/Sale.js';

const router = express.Router();

// @desc    Obtener todas las ventas
// @route   GET /api/sales
router.get('/', async (req, res) => {
  try {
    // En una app real, filtrarías por cliente: const sales = await Sale.find({ clientId: req.query.clientId });
    const sales = await Sale.find({}).populate('clientId', 'name');
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor' });
  }
});

// @desc    Crear una nueva venta
// @route   POST /api/sales
router.post('/', async (req, res) => {
  try {
    const { clientId, kg, pricePerKg, payment, paymentMethod } = req.body;

    if (!clientId || kg === undefined || pricePerKg === undefined) {
      return res.status(400).json({ message: 'Faltan campos requeridos para la venta.' });
    }

    const newSale = new Sale({
      clientId,
      kg,
      pricePerKg,
      payment: payment || 0,
      paymentMethod: paymentMethod || 'efectivo',
    });

    const createdSale = await newSale.save();
    const populatedSale = await Sale.findById(createdSale._id).populate('clientId', 'name');

    res.status(201).json(populatedSale);
  } catch (error) {
    console.error('Error al crear la venta:', error);
    res.status(400).json({ message: 'Datos inválidos o error al crear la venta' });
  }
});

// @desc    Actualizar una venta
// @route   PUT /api/sales/:id
router.put('/:id', async (req, res) => {
  try {
    const sale = await Sale.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!sale) return res.status(404).json({ message: 'Venta no encontrada' });
    res.json(sale);
  } catch (error) {
    res.status(400).json({ message: 'Error al actualizar' });
  }
});

// @desc    Eliminar una venta
// @route   DELETE /api/sales/:id
router.delete('/:id', async (req, res) => {
  try {
    const sale = await Sale.findByIdAndDelete(req.params.id);
    if (!sale) return res.status(404).json({ message: 'Venta no encontrada' });
    res.json({ message: 'Venta eliminada' });
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor' });
  }
});

export default router;
