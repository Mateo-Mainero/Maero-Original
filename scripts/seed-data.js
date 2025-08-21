// Script para insertar datos de prueba en maeroDB
import { MongoClient } from 'mongodb';

const uri = 'mongodb://localhost:27017';
const dbName = 'maeroDB';

async function seedData() {
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log('Conectado a MongoDB');
    
    const db = client.db(dbName);
    
    // 1. Crear carpetas de prueba
    const folders = [
      { name: 'Carnes Frescas', _id: 'folder_001' },
      { name: 'Lácteos', _id: 'folder_002' },
      { name: 'Verduras', _id: 'folder_003' },
      { name: 'Frutas', _id: 'folder_004' }
    ];
    
    await db.collection('folders').insertMany(folders);
    console.log('✅ Carpetas creadas:', folders.length);
    
    // 2. Crear clientes de prueba
    const clients = [
      {
        name: 'Supermercado Central',
        folderId: 'folder_001',
        taxStatus: 'Responsable Inscripto',
        address: 'Av. Principal 123, Centro',
        notes: 'Cliente importante, paga a 30 días',
        pricePerKg: 150.00,
        _id: 'client_001'
      },
      {
        name: 'Restaurante El Buen Sabor',
        folderId: 'folder_001',
        taxStatus: 'Monotributista',
        address: 'Calle Comercial 456',
        notes: 'Compra semanal, paga contado',
        pricePerKg: 160.00,
        _id: 'client_002'
      },
      {
        name: 'Carnicería Familiar',
        folderId: 'folder_001',
        taxStatus: 'Consumidor Final',
        address: 'Plaza Mayor 789',
        notes: 'Cliente nuevo, paga a 15 días',
        pricePerKg: 155.00,
        _id: 'client_003'
      }
    ];
    
    await db.collection('clients').insertMany(clients);
    console.log('✅ Clientes creados:', clients.length);
    
    // 3. Crear ventas de prueba
    const sales = [
      {
        clientId: 'client_001',
        date: new Date('2024-01-15'),
        pricePerKg: 150.00,
        kg: 25.5,
        payment: 3825.00,
        _id: 'sale_001'
      },
      {
        clientId: 'client_002',
        date: new Date('2024-01-16'),
        pricePerKg: 160.00,
        kg: 18.0,
        payment: 2880.00,
        _id: 'sale_002'
      },
      {
        clientId: 'client_003',
        date: new Date('2024-01-17'),
        pricePerKg: 155.00,
        kg: 12.5,
        payment: 1937.50,
        _id: 'sale_003'
      }
    ];
    
    await db.collection('sales').insertMany(sales);
    console.log('✅ Ventas creadas:', sales.length);
    
    // 4. Crear usuarios de prueba
    const users = [
      {
        username: 'admin',
        role: 'Administrador',
        _id: 'user_001'
      },
      {
        username: 'repartidor1',
        role: 'Repartidor',
        _id: 'user_002'
      }
    ];
    
    await db.collection('users').insertMany(users);
    console.log('✅ Usuarios creados:', users.length);
    
    // 5. Crear aprobaciones de prueba
    const approvals = [
      {
        repartidor: 'repartidor1',
        clientId: 'client_001',
        amount: 5000.00,
        date: new Date('2024-01-18'),
        status: 'pending',
        _id: 'approval_001'
      },
      {
        repartidor: 'repartidor1',
        clientId: 'client_002',
        amount: 3000.00,
        date: new Date('2024-01-19'),
        status: 'approved',
        _id: 'approval_002'
      }
    ];
    
    await db.collection('approvals').insertMany(approvals);
    console.log('✅ Aprobaciones creadas:', approvals.length);
    
    console.log('\n🎉 ¡Datos de prueba insertados exitosamente!');
    console.log('Ahora puedes abrir tu aplicación y ver los datos');
    
  } catch (error) {
    console.error('❌ Error al insertar datos:', error);
  } finally {
    await client.close();
    console.log('Conexión cerrada');
  }
}

seedData();
