import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { readRateLimiter as readLimiter } from '../middleware/rate-limiter';
import * as notificationsController from '../controllers/notifications.controller';

const router = Router();

router.get('/', readLimiter, authenticate, notificationsController.listNotifications);
router.put('/:id/read', authenticate, notificationsController.markAsRead);
router.put('/read-all', authenticate, notificationsController.markAllAsRead);
router.get('/count', readLimiter, authenticate, notificationsController.getUnreadCount);

export default router;
