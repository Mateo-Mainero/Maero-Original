import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigration() {
  try {
    console.log('Running migration...');
    
    // Run the migration script
    const { stdout, stderr } = await execAsync(
      'node --experimental-json-modules server/migrations/add_pricePerKg_to_clients.js',
      { cwd: path.join(__dirname, '..') }
    );
    
    if (stdout) console.log(stdout);
    if (stderr) console.error('Error:', stderr);
    
    console.log('Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

runMigration();
