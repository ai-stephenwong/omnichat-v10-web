import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { authRateLimiter as authLimiter } from '../middleware/rate-limiter';
import * as authController from '../controllers/auth.controller';

const router = Router();

router.post('/register', authLimiter, authenticate, authController.register);
router.post('/login', authLimiter, authController.login);
router.post('/logout', authenticate, authController.logout);
router.post('/refresh', authLimiter, authController.refresh);
router.get('/verify-email', authController.verifyEmail);
router.post('/forgot-password', authLimiter, authController.forgotPassword);
router.post('/reset-password', authLimiter, authController.resetPassword);
router.post('/mfa/setup', authenticate, authController.mfaSetup);
router.post('/mfa/verify', authLimiter, authController.mfaVerify);
router.post('/mfa/disable', authenticate, authController.mfaDisable);

export default router;
