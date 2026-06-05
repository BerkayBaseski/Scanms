import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import routes
import authRoutes from './presentation/routes/auth.routes';
import userRoutes from './presentation/routes/user.routes';
import announcementRoutes from './presentation/routes/announcement.routes';
import notificationRoutes from './presentation/routes/notification.routes';
import logRoutes from './presentation/routes/log.routes';

// Import global error handler
import { errorHandler } from './presentation/middleware/errorHandler';

// Import Logger singleton (initializes on first import)
import logger from './infrastructure/logger/Logger';

const app = express();

// ============================================================
// Middleware
// ============================================================
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, _res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// ============================================================
// API Routes
// ============================================================
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/logs', logRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'SCANMS API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// 404 handler for unknown routes
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
});

// Global error handler (must be last)
app.use(errorHandler);

export default app;
