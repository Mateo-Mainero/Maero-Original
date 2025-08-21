import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    // El evento 'connected' se maneja más abajo para evitar duplicados.
  } catch (error) {
    console.error(`🔴 Initial MongoDB connection error: ${error.message}`);
    process.exit(1); // Salir si la conexión inicial falla.
  }
};

// --- Listeners para eventos de la conexión de Mongoose ---

// Se dispara cuando la conexión es exitosa
mongoose.connection.on('connected', () => {
  console.log('🔌 MongoDB Connected');
});

// Se dispara si ocurre un error después de la conexión inicial
mongoose.connection.on('error', (err) => {
  console.error(`🔴 MongoDB connection error: ${err.message}`);
});

// Se dispara cuando se pierde la conexión
mongoose.connection.on('disconnected', () => {
  console.warn('🔌 MongoDB Disconnected. Mongoose will attempt to reconnect.');
});

export default connectDB;
