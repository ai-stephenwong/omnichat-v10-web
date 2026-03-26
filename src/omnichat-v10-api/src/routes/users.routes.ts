import { Router } from 'express';
import { authenticate, requireSuperAdmin } from '../middleware/auth';
import { readRateLimiter, userUpdateRateLimiter } from '../middleware/rate-limiter';
import * as usersController from '../controllers/users.controller';

const router = Router();

router.get('/', readRateLimiter, authenticate, requireSuperAdmin, usersController.listUsers);
router.get('/me', readRateLimiter, authenticate, usersController.getCurrentUser);
router.get('/:id', readRateLimiter, authenticate, usersController.getUser);
router.put('/:id', userUpdateRateLimiter, authenticate, usersController.updateUser);
router.delete('/:id', authenticate, requireSuperAdmin, usersController.deleteUser);
router.put('/:id/permissions', userUpdateRateLimiter, authenticate, requireSuperAdmin, usersController.updatePermissions);

export default router;
