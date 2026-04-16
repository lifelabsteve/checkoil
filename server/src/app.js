import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import usageRoutes from './routes/usage.js';
import rolloverRoutes from './routes/rollover.js';
import summaryRoutes from './routes/summary.js';
import cardsRoutes from './routes/cards.js';
import notificationsRoutes from './routes/notifications.js';
import adminRoutes from './routes/admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/usage', usageRoutes);
app.use('/api/rollover', rolloverRoutes);
app.use('/api/summary', summaryRoutes);
app.use('/api/cards', cardsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  const clientDist = path.join(__dirname, '../../client/dist');
  app.use(express.static(clientDist));

  // SPA fallback - serve index.html for non-API routes
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path === '/health') {
      return next();
    }
    res.sendFile(path.join(clientDist, 'index.html'));
  });
} else {
  // Root endpoint (development only)
  app.get('/', (req, res) => {
    res.json({
      name: 'CheckOil API',
      version: '1.0.0',
      endpoints: {
        usage: '/api/usage',
        rollover: '/api/rollover',
        summary: '/api/summary',
        cards: '/api/cards',
        notifications: '/api/notifications'
      }
    });
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler (API only in production)
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

export default app;
