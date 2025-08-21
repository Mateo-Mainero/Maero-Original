import express from 'express';
import User from '../models/User.js';

const router = express.Router();

// @desc    Autenticar usuario (login)
// @route   POST /api/users/login
router.post('/login', async (req, res) => {
  try {
    const { username, password, role } = req.body;
    if (!username || !password || !role) {
      return res.status(400).json({ message: 'Todos los campos son requeridos' });
    }

    const user = await User.findOne({ 
      username: new RegExp(`^${username}$`, 'i'), 
      role 
    });

    if (user) {
      // Comprueba si la contraseña almacenada parece un hash de bcrypt.
      const isHashed = user.password.startsWith('$2a') || user.password.startsWith('$2b');

      if (isHashed) {
        // La contraseña ya está hasheada, la comparamos de forma segura.
        const isMatch = await user.matchPassword(password);
        if (isMatch) {
          return res.json({ _id: user._id, username: user.username, role: user.role });
        }
      } else {
        // La contraseña está en texto plano. La comparamos directamente.
        if (user.password === password) {
          // Si coincide, la hasheamos y la guardamos para futuras sesiones.
          user.password = password; // El hook 'pre-save' se encargará del hash.
          await user.save();
          return res.json({ _id: user._id, username: user.username, role: user.role });
        }
      }
    }
    
    // Si el usuario no existe o las credenciales son incorrectas en todos los casos.
    res.status(401).json({ message: 'Credenciales inválidas' });
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor' });
  }
});

// @desc    Obtener todos los usuarios
// @route   GET /api/users
router.get('/', async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor' });
  }
});

// @desc    Crear un nuevo usuario
// @route   POST /api/users
router.post('/', async (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password || !role) {
    return res.status(400).json({ message: 'Todos los campos son requeridos' });
  }

  const userExists = await User.findOne({ username });

  if (userExists) {
    return res.status(400).json({ message: 'El nombre de usuario ya existe' });
  }

  try {
    const user = await User.create({
      username,
      password,
      role,
    });

    res.status(201).json({
      _id: user._id,
      username: user.username,
      role: user.role,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear el usuario' });
  }
});

// @desc    Actualizar un usuario
// @route   PUT /api/users/:id
router.put('/:id', async (req, res) => {
  try {
    const { username, password, role } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    user.username = username || user.username;
    user.role = role || user.role;

    if (password) {
      user.password = password; // El hook pre-save se encargará del hash
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      username: updatedUser.username,
      role: updatedUser.role,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar el usuario' });
  }
});

// @desc    Eliminar un usuario
// @route   DELETE /api/users/:id
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (user) {
      await User.deleteOne({ _id: req.params.id });
      res.json({ message: 'Usuario eliminado' });
    } else {
      res.status(404).json({ message: 'Usuario no encontrado' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar el usuario' });
  }
});

export default router;
