import { Request, Response } from 'express';
import { checkDatabaseHealth } from '../config/database';
import { checkRedisHealth } from '../config/redis';
import { getEnv } from '../config/env';
import { version } from '../../package.json';

const startTime = Date.now();

export async function getHealth(_req: Request, res: Response) {
  const env = getEnv();

  const [dbHealthy, redisHealthy] = await Promise.all([
    checkDatabaseHealth(),
    checkRedisHealth(),
  ]);

  const allHealthy = dbHealthy && redisHealthy;

  const response = {
    status: allHealthy ? 'ok' : 'degraded',
    version: version || '1.0.0',
    git_commit: env.GIT_COMMIT || null,
    git_commit_time: env.GIT_COMMIT_TIME || null,
    deploy_time: env.DEPLOY_TIME || null,
    uptime: Math.floor((Date.now() - startTime) / 1000),
    dependencies: {
      database: dbHealthy,
      redis: redisHealthy,
      cdn: true, // Simplified check
    },
  };

  res.status(allHealthy ? 200 : 503).json(response);
}
