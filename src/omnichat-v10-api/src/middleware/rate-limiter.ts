import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { getRedis } from '../config/redis';

function createRedisStore(prefix: string) {
  try {
    const redis = getRedis();
    return new RedisStore({
      sendCommand: (...args: string[]) =>
        redis.call(args[0], ...args.slice(1)) as ReturnType<RedisStore['sendCommand']>,
      prefix: `rl:${prefix}:`,
    });
  } catch {
    // Fall back to in-memory if Redis is not available
    return undefined;
  }
}

// Auth endpoints: 10 requests per second per IP
export const authRateLimiter = rateLimit({
  windowMs: 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  store: createRedisStore('auth'),
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests to auth endpoints. Please try again later.',
    },
  },
});

// Content write endpoints: 30 requests per second per IP
export const contentWriteRateLimiter = rateLimit({
  windowMs: 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  store: createRedisStore('content-write'),
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many write requests. Please try again later.',
    },
  },
});

// Read endpoints: 100 requests per second per IP
export const readRateLimiter = rateLimit({
  windowMs: 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  store: createRedisStore('read'),
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests. Please try again later.',
    },
  },
});

// Public endpoints: 100 requests per second per IP
export const publicRateLimiter = rateLimit({
  windowMs: 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  store: createRedisStore('public'),
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests. Please try again later.',
    },
  },
});

// Media upload: 5 requests per minute per IP
export const mediaUploadRateLimiter = rateLimit({
  windowMs: 60000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  store: createRedisStore('media-upload'),
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many upload requests. Please try again later.',
    },
  },
});

// User update: 10 requests per second per IP
export const userUpdateRateLimiter = rateLimit({
  windowMs: 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  store: createRedisStore('user-update'),
  message: {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many update requests. Please try again later.',
    },
  },
});
