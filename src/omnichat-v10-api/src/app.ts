import express from 'express';
import cookieParser from 'cookie-parser';
import { helmetMiddleware } from './middleware/helmet';
import { createCorsMiddleware } from './middleware/cors';
import { csrfProtection } from './middleware/csrf';
import { errorHandler } from './middleware/error-handler';

import authRoutes from './routes/auth.routes';
import usersRoutes from './routes/users.routes';
import contentRoutes from './routes/content.routes';
import mediaRoutes from './routes/media.routes';
import auditRoutes from './routes/audit.routes';
import notificationsRoutes from './routes/notifications.routes';
import publicRoutes from './routes/public.routes';
import healthRoutes from './routes/health.routes';

export function createApp() {
  const app = express();

  // ── Global middleware ──
  app.use(helmetMiddleware);
  app.use(createCorsMiddleware());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(csrfProtection);

  // Trust proxy (Railway / reverse proxy)
  app.set('trust proxy', 1);

  // ── Routes ──
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/users', usersRoutes);
  app.use('/api/v1/content', contentRoutes);
  app.use('/api/v1/media', mediaRoutes);
  app.use('/api/v1/audit', auditRoutes);
  app.use('/api/v1/notifications', notificationsRoutes);
  app.use('/api/v1/public', publicRoutes);
  app.use('/api/v1/health', healthRoutes);

  // ── 404 handler ──
  app.use((_req, res) => {
    res.status(404).json({
      error: {
        code: 'RESOURCE_NOT_FOUND',
        message: 'The requested endpoint does not exist',
      },
    });
  });

  // ── Error handler ──
  app.use(errorHandler);

  return app;
}
