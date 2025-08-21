// Script para limpiar los datos de ejemplo incorrectos
import { MongoClient } from 'mongodb';

const uri = 'mongodb://localhost:27017';
const dbName = 'maeroDB';

async function cleanupExampleData() {
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log('Conectado a MongoDB');
    
    const db = client.db(dbName);
    
    console.log('\n🧹 Limpiando datos de ejemplo incorrectos...');
    
    // Limpiar carpetas genéricas
    const foldersResult = await db.collection('folders').deleteMany({
      name: { $in: ['Carnes Frescas', 'Lácteos', 'Verduras', 'Frutas'] }
    });
    console.log(`✅ Carpetas genéricas eliminadas: ${foldersResult.deletedCount}`);
    
    // Limpiar clientes genéricos
    const clientsResult = await db.collection('clients').deleteMany({
      name: { $in: ['Supermercado Central', 'Restaurante El Buen Sabor', 'Carnicería Familiar'] }
    });
    console.log(`✅ Clientes genéricos eliminados: ${clientsResult.deletedCount}`);
    
    // Limpiar ventas genéricas
    const salesResult = await db.collection('sales').deleteMany({
      clientId: { $in: ['client_001', 'client_002', 'client_003'] }
    });
    console.log(`✅ Ventas genéricas eliminadas: ${salesResult.deletedCount}`);
    
    // Limpiar aprobaciones genéricas
    const approvalsResult = await db.collection('approvals').deleteMany({
      _id: { $in: ['approval_001', 'approval_002'] }
    });
    console.log(`✅ Aprobaciones genéricas eliminadas: ${approvalsResult.deletedCount}`);
    
    console.log('\n🎉 Limpieza completada. Solo quedan los usuarios oficiales.');
    
    // Mostrar estado actual
    const collections = ['users', 'folders', 'clients', 'sales', 'approvals'];
    console.log('\n📊 Estado actual de la base de datos:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    for (const collectionName of collections) {
      const count = await db.collection(collectionName).countDocuments();
      console.log(`📁 ${collectionName}: ${count} documentos`);
    }
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
  } catch (error) {
    console.error('❌ Error durante la limpieza:', error);
  } finally {
    await client.close();
  }
}

cleanupExampleData();
