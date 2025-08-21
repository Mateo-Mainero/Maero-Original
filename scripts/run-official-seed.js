// Script que replica exactamente el seed oficial del servidor
import { MongoClient } from 'mongodb';

const uri = 'mongodb://localhost:27017';
const dbName = 'maeroDB';

async function runOfficialSeed() {
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log('----------------------------------------');
    console.log('🌱 Iniciando seed solo para Usuarios...');
    console.log('----------------------------------------');
    
    const db = client.db(dbName);
    
    // --- 1. Limpieza de Colección de Usuarios ---
    console.log('\n🔥 Limpiando la colección \'users\'...');
    await db.collection('users').drop();
    console.log('✅ Colección \'users\' limpiada.');
    
    // --- 2. Creación de Usuarios ---
    console.log('\n👤 Creando usuarios...');
    
    // En una aplicación real, las contraseñas deben ser hasheadas (ej. con bcrypt).
    const adminUser = {
      username: "admin",
      password: "password", // ¡No usar en producción!
      role: "Administrador"
    };
    
    const repartidorCarlos = {
      username: "Carlos (Repartidor)",
      password: "password123",
      role: "Repartidor"
    };
    
    const repartidorLuis = {
      username: "Luis (Repartidor)",
      password: "password456",
      role: "Repartidor"
    };
    
    await db.collection('users').insertMany([adminUser, repartidorCarlos, repartidorLuis]);
    const userCount = await db.collection('users').countDocuments();
    console.log(`✅ Creados ${userCount} usuarios.`);
    
    console.log('\n----------------------------------------');
    console.log('🎉 Seed de usuarios completado.');
    console.log('----------------------------------------');
    
    console.log('\n📋 Usuarios disponibles:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('👤 admin (password: password) - Administrador');
    console.log('👤 Carlos (Repartidor) (password: password123) - Repartidor');
    console.log('👤 Luis (Repartidor) (password: password456) - Repartidor');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await client.close();
  }
}

runOfficialSeed();
