// Script para crear datos básicos necesarios para el funcionamiento del sistema
import { MongoClient } from 'mongodb';

const uri = 'mongodb://localhost:27017';
const dbName = 'maeroDB';

async function createBasicData() {
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log('Conectado a MongoDB');
    
    const db = client.db(dbName);
    
    console.log('\n🌱 Creando datos básicos para el sistema...');
    
    // 1. Crear carpetas básicas
    const folders = [
      { name: 'Carnes Frescas', _id: 'folder_001' },
      { name: 'Lácteos', _id: 'folder_002' },
      { name: 'Verduras', _id: 'folder_003' }
    ];
    
    const foldersResult = await db.collection('folders').insertMany(folders);
    console.log(`✅ Carpetas creadas: ${foldersResult.insertedCount}`);
    
    // 2. Crear clientes básicos
    const clients = [
      {
        name: 'Supermercado Central',
        folderId: 'folder_001',
        taxStatus: 'Responsable Inscripto',
        address: 'Av. Principal 123, Centro',
        notes: 'Cliente importante',
        pricePerKg: 150.00,
        _id: 'client_001'
      },
      {
        name: 'Restaurante El Buen Sabor',
        folderId: 'folder_001',
        taxStatus: 'Monotributista',
        address: 'Calle Comercial 456',
        notes: 'Compra semanal',
        pricePerKg: 160.00,
        _id: 'client_002'
      }
    ];
    
    const clientsResult = await db.collection('clients').insertMany(clients);
    console.log(`✅ Clientes creados: ${clientsResult.insertedCount}`);
    
    // 3. Crear una venta de ejemplo
    const sales = [
      {
        clientId: 'client_001',
        date: new Date(),
        pricePerKg: 150.00,
        kg: 25.0,
        payment: 3750.00,
        _id: 'sale_001'
      }
    ];
    
    const salesResult = await db.collection('sales').insertMany(sales);
    console.log(`✅ Ventas creadas: ${salesResult.insertedCount}`);
    
    // 4. Crear una aprobación de ejemplo
    const approvals = [
      {
        repartidor: 'Carlos (Repartidor)',
        clientId: 'client_002',
        amount: 3000.00,
        date: new Date(),
        status: 'pending',
        _id: 'approval_001'
      }
    ];
    
    const approvalsResult = await db.collection('approvals').insertMany(approvals);
    console.log(`✅ Aprobaciones creadas: ${approvalsResult.insertedCount}`);
    
    console.log('\n🎉 Datos básicos creados exitosamente!');
    console.log('\n📊 Estado actual de la base de datos:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const collections = ['users', 'folders', 'clients', 'sales', 'approvals'];
    for (const collectionName of collections) {
      const count = await db.collection(collectionName).countDocuments();
      console.log(`📁 ${collectionName}: ${count} documentos`);
    }
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    console.log('\n🚀 Ahora tu sistema debería funcionar correctamente:');
    console.log('   • Los formularios tendrán opciones disponibles');
    console.log('   • Los botones estarán habilitados');
    console.log('   • Podrás crear ventas y aprobaciones');
    
  } catch (error) {
    console.error('❌ Error al crear datos básicos:', error);
  } finally {
    await client.close();
  }
}

createBasicData();
