import dotenv from 'dotenv';
import { initializeSchema, closeDatabase } from '../src/config/database.js';

// Load environment variables
dotenv.config();

console.log('Initializing database...');

try {
  initializeSchema();
  console.log('✓ Database initialized successfully');
} catch (error) {
  console.error('✗ Database initialization failed:', error.message);
  process.exit(1);
} finally {
  closeDatabase();
}
