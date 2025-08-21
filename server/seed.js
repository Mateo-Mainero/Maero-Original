// MAERO MongoDB Seed Script - Node.js Version
// --------------------------------------
// Instrucciones:
// 1. Asegúrate de que MongoDB esté corriendo.
// 2. Ejecuta desde la raíz del proyecto: node server/seed.js
// --------------------------------------

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import User from './models/User.js';

// Configurar dotenv para usar las variables de entorno del backend
dotenv.config({ path: path.resolve(process.cwd(), 'server', '.env') });

const connectDB = async () => {
  try {
    // Usamos la misma URI de conexión que la aplicación
    const mongoURI = process.env.MONGODB_URI || 'mongodb://maeroAdmin:Prueba2025--@localhost:27017/maeroDB?authSource=admin';
    await mongoose.connect(mongoURI);
    console.log('🔌 MongoDB Connected for Seeding');
  } catch (error) {
    console.error(`🔴 MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

const seedUsers = async () => {
  try {
    console.log('----------------------------------------');
    console.log('🌱 Iniciando seed para Usuarios...');
    console.log('----------------------------------------');

    // --- 1. Limpieza de Colección de Usuarios ---
    console.log("\n🔥 Limpiando la colección 'users'...");
    await User.deleteMany({});
    console.log("✅ Colección 'users' limpiada.");

    // --- 2. Creación de Usuarios ---
    console.log('\n👤 Creando usuario administrador...');
    
    // La contraseña se hasheará automáticamente gracias al hook 'pre-save' en el modelo User.js
    await User.create({
      username: 'maeroAdmin',
      password: 'Prueba2025--',
      role: 'admin',
    });

    console.log('✅ Creado 1 usuario administrador.');

    console.log('\n----------------------------------------');
    console.log('🎉 Seed de usuarios completado.');
    console.log('----------------------------------------');

  } catch (error) {
    console.error('🔴 Error durante el seeding:', error);
  } finally {
    // Cerrar la conexión a la base de datos
    await mongoose.connection.close();
    console.log('🔌 MongoDB connection closed.');
    process.exit(0);
  }
};

const runSeed = async () => {
  await connectDB();
  await seedUsers();
};

runSeed();
