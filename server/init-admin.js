import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const uri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/maeroDB';

async function initAdminUser() {
  try {
    // Solo conectar si no hay conexión activa
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(uri);
      console.log('🔌 Conectado a MongoDB para inicializar admin');
    }

    // Verificar si ya existe un usuario administrador
    const adminExists = await User.findOne({ role: 'Administrador' });
    
    if (adminExists) {
      console.log('✅ Usuario administrador ya existe:', adminExists.username);
      return;
    }

    // Crear usuario administrador por defecto
    const adminUser = new User({
      username: 'admin',
      password: 'admin123', // El hook pre-save lo hasheará automáticamente
      role: 'Administrador'
    });

    await adminUser.save();
    console.log('🎉 Usuario administrador creado exitosamente!');
    console.log('👤 Usuario: admin');
    console.log('🔑 Contraseña: admin123');
    console.log('👑 Rol: Administrador');

  } catch (error) {
    console.error('❌ Error al inicializar admin:', error);
  }
  // NO cerrar la conexión aquí - el servidor la necesita
}

export default initAdminUser;
