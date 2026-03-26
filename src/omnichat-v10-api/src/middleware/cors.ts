import cors from 'cors';
import { getEnv } from '../config/env';

export function createCorsMiddleware() {
  const env = getEnv();

  const allowedOrigins = [env.FRONTEND_URL, env.CMS_URL].filter(Boolean);

  return cors({
    origin(origin, callback) {
      // Allow requests with no origin (server-to-server, health checks)
      if (!origin) {
        callback(null, true);
        return;
      }
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS: origin ${origin} not allowed`));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
    exposedHeaders: ['X-Total-Count'],
    maxAge: 600,
  });
}
