import express from 'express';
import Folder from '../models/Folder.js';

const router = express.Router();

// @desc    Obtener todas las carpetas
// @route   GET /api/folders
// @access  Public
router.get('/', async (req, res) => {
  try {
    const folders = await Folder.find({});
    res.json(folders);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor' });
  }
});

// @desc    Crear una nueva carpeta
// @route   POST /api/folders
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'El nombre es requerido' });
    }

    const folder = new Folder({ name });
    const createdFolder = await folder.save();
    res.status(201).json(createdFolder);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor' });
  }
});

export default router;
