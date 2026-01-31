import dotenv from 'dotenv';
import app from './app.js';
import { initializeSchema } from './config/database.js';
import { startScheduler } from './config/scheduler.js';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 5000;

// Initialize database
try {
  initializeSchema();
  console.log('✓ Database initialized');
} catch (error) {
  console.error('✗ Database initialization failed:', error.message);
  process.exit(1);
}

// Start scheduler
startScheduler();

// Start server
const HOST = process.env.HOST || '0.0.0.0';
const server = app.listen(PORT, HOST, () => {
  console.log(`✓ Server running on ${HOST}:${PORT}`);
  console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
