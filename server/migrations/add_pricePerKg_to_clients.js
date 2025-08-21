import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { createRequire } from 'module';

// Create a require function for the current module
const require = createRequire(import.meta.url);

// Load environment variables
dotenv.config();

// Import the Client model using require
const Client = require('../models/Client.js');

const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/maeroDB';

async function runMigration() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    console.log('Updating clients with default pricePerKg...');
    const result = await Client.updateMany(
      { pricePerKg: { $exists: false } },
      { $set: { pricePerKg: 0 } }
    );

    console.log(`✅ Migration completed. Updated ${result.modifiedCount} clients.`);
  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

runMigration();
