// Script para limpiar los datos básicos de ejemplo
import { MongoClient } from 'mongodb';

const uri = 'mongodb://localhost:27017';
const dbName = 'maeroDB';

async function cleanupBasicData() {
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log('Conectado a MongoDB');
    
    const db = client.db(dbName);
    
    console.log('\n🧹 Limpiando datos básicos de ejemplo...');
    
    // Limpiar carpetas de ejemplo
    const foldersResult = await db.collection('folders').deleteMany({
      _id: { $in: ['folder_001', 'folder_002', 'folder_003'] }
    });
    console.log(`✅ Carpetas de ejemplo eliminadas: ${foldersResult.deletedCount}`);
    
    // Limpiar clientes de ejemplo
    const clientsResult = await db.collection('clients').deleteMany({
      _id: { $in: ['client_001', 'client_002'] }
    });
    console.log(`✅ Clientes de ejemplo eliminados: ${clientsResult.deletedCount}`);
    
    // Limpiar ventas de ejemplo
    const salesResult = await db.collection('sales').deleteMany({
      _id: { $in: ['sale_001'] }
    });
    console.log(`✅ Ventas de ejemplo eliminadas: ${salesResult.deletedCount}`);
    
    // Limpiar aprobaciones de ejemplo
    const approvalsResult = await db.collection('approvals').deleteMany({
      _id: { $in: ['approval_001'] }
    });
    console.log(`✅ Aprobaciones de ejemplo eliminadas: ${approvalsResult.deletedCount}`);
    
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

cleanupBasicData();
