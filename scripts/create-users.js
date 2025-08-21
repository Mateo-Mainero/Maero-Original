// Script para crear usuarios iniciales del sistema MAERO
import { MongoClient } from 'mongodb';

const uri = 'mongodb://localhost:27017';
const dbName = 'maeroDB';

async function createInitialUsers() {
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log('Conectado a MongoDB');
    
    const db = client.db(dbName);
    
    // Verificar si ya existen usuarios
    const existingUsers = await db.collection('users').countDocuments();
    
    if (existingUsers > 0) {
      console.log(`⚠️  Ya existen ${existingUsers} usuarios en la base de datos`);
      console.log('Usuarios existentes:');
      const users = await db.collection('users').find({}).toArray();
      users.forEach(user => {
        console.log(`  - ${user.username} (${user.role})`);
      });
      return;
    }
    
    // Crear usuarios iniciales
    const initialUsers = [
      {
        username: 'admin',
        role: 'Administrador',
        _id: 'admin_user_001',
        createdAt: new Date(),
        isActive: true
      },
      {
        username: 'repartidor1',
        role: 'Repartidor',
        _id: 'repartidor_user_001',
        createdAt: new Date(),
        isActive: true
      },
      {
        username: 'repartidor2',
        role: 'Repartidor',
        _id: 'repartidor_user_002',
        createdAt: new Date(),
        isActive: true
      },
      {
        username: 'supervisor',
        role: 'Administrador',
        _id: 'admin_user_002',
        createdAt: new Date(),
        isActive: true
      }
    ];
    
    const result = await db.collection('users').insertMany(initialUsers);
    console.log('✅ Usuarios iniciales creados exitosamente!');
    console.log(`   Usuarios insertados: ${result.insertedCount}`);
    
    console.log('\n📋 Usuarios disponibles para iniciar sesión:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    initialUsers.forEach(user => {
      console.log(`👤 Usuario: ${user.username.padEnd(15)} | Rol: ${user.role}`);
    });
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    console.log('\n🚀 Ahora puedes:');
    console.log('   1. Abrir tu aplicación en http://localhost:5173');
    console.log('   2. Iniciar sesión con cualquiera de estos usuarios');
    console.log('   3. No necesitas contraseña (solo username y rol)');
    
  } catch (error) {
    console.error('❌ Error al crear usuarios:', error);
  } finally {
    await client.close();
    console.log('\n🔌 Conexión cerrada');
  }
}

createInitialUsers();
