import { Router } from 'express';
import { authenticate, requireAdminOrAbove } from '../middleware/auth';
import { readRateLimiter as readLimiter } from '../middleware/rate-limiter';
import * as auditController from '../controllers/audit.controller';

const router = Router();

router.get('/logs', readLimiter, authenticate, requireAdminOrAbove, auditController.listAuditLogs);
router.get('/logs/export', readLimiter, authenticate, requireAdminOrAbove, auditController.exportAuditLogs);

export default router;
