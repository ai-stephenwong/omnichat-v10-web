import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
import * as authService from '../services/auth.service';
import { registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema, mfaVerifySchema, mfaDisableSchema } from '../validators/auth.validator';
import { createAuditLog, getClientIp } from '../utils/audit';
import { getPrisma } from '../config/database';
import { hashPassword } from '../utils/password';
import { sendPasswordResetEmail, sendEmailVerification } from '../services/email.service';
import crypto from 'crypto';

export async function register(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = registerSchema.parse(req.body);
    const user = await authService.registerUser(input, req.user!.role);

    await createAuditLog({
      userId: req.user!.id,
      action: 'create',
      entityType: 'user',
      after: { email: input.email, role: input.role },
      ipAddress: getClientIp(req),
      userAgent: req.headers['user-agent'] || null,
    });

    res.status(201).json(user);
  } catch (error) { next(error); }
}

export async function login(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = loginSchema.parse(req.body);
    const result = await authService.loginUser(input);

    if ('mfa_required' in result && result.mfa_required) {
      res.json({
        access_token: '',
        token_type: 'bearer',
        expires_in: 0,
        mfa_required: true,
        mfa_token: result.mfa_token,
      });
      return;
    }

    // Set refresh token as httpOnly cookie
    if ('refresh_token' in result && result.refresh_token) {
      res.cookie('refresh_token', result.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: '/',
      });
    }

    const loginResult = result as { access_token: string; token_type: 'bearer'; expires_in: number; user: { id: string } };

    await createAuditLog({
      userId: loginResult.user?.id || null,
      action: 'login',
      entityType: 'auth',
      ipAddress: getClientIp(req),
      userAgent: req.headers['user-agent'] || null,
    });
    res.json({
      access_token: loginResult.access_token,
      token_type: loginResult.token_type,
      expires_in: loginResult.expires_in,
      user: loginResult.user,
    });
  } catch (error) { next(error); }
}

export async function logout(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const refreshToken = req.cookies?.refresh_token;
    await authService.logoutUser(req.user!.id, refreshToken);

    res.clearCookie('refresh_token', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/' });

    await createAuditLog({
      userId: req.user!.id,
      action: 'logout',
      entityType: 'auth',
      ipAddress: getClientIp(req),
      userAgent: req.headers['user-agent'] || null,
    });

    res.status(204).send();
  } catch (error) { next(error); }
}

export async function refresh(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const refreshToken = req.cookies?.refresh_token;
    if (!refreshToken) {
      res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Refresh token required' } });
      return;
    }

    const result = await authService.refreshTokens(refreshToken);

    if ('refresh_token' in result && result.refresh_token) {
      res.cookie('refresh_token', result.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
        path: '/',
      });
    }

    res.json({
      access_token: result.access_token,
      token_type: result.token_type,
      expires_in: result.expires_in,
    });
  } catch (error) { next(error); }
}

export async function verifyEmail(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const token = req.query.token as string;
    if (!token) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Verification token is required' } });
      return;
    }

    const prisma = getPrisma();
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    // Look up verification token in audit_logs (stored as entityType: 'email_verification')
    const verificationRecord = await prisma.auditLog.findFirst({
      where: {
        entityType: 'email_verification',
        entityId: tokenHash,
        action: 'create',
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!verificationRecord || !verificationRecord.userId) {
      res.status(400).json({ error: { code: 'INVALID_TOKEN', message: 'Invalid or expired verification token' } });
      return;
    }

    // Check expiry (24 hours)
    const expiresAt = new Date(verificationRecord.createdAt.getTime() + 24 * 60 * 60 * 1000);
    if (new Date() > expiresAt) {
      res.status(400).json({ error: { code: 'TOKEN_EXPIRED', message: 'Verification token has expired' } });
      return;
    }

    // Mark user as verified
    await prisma.user.update({
      where: { id: verificationRecord.userId },
      data: { emailVerified: true },
    });

    // Invalidate token by marking it used
    await createAuditLog({
      userId: verificationRecord.userId,
      action: 'update',
      entityType: 'email_verification',
      entityId: tokenHash,
      after: { used: true },
    });

    res.json({ message: 'Email verified successfully' });
  } catch (error) { next(error); }
}

export async function forgotPassword(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = forgotPasswordSchema.parse(req.body);
    const prisma = getPrisma();

    // Always return 200 to prevent email enumeration
    const user = await prisma.user.findUnique({ where: { email: input.email } });

    if (user && user.isActive) {
      // Generate reset token
      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');

      // Store hashed token in audit_logs
      await createAuditLog({
        userId: user.id,
        action: 'create',
        entityType: 'password_reset',
        entityId: resetTokenHash,
        after: { email: user.email },
      });

      // Send email with the raw token
      await sendPasswordResetEmail(user.email, resetToken);
    }

    res.json({ message: 'If an account with that email exists, a password reset link has been sent.' });
  } catch (error) { next(error); }
}

export async function resetPassword(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = resetPasswordSchema.parse(req.body);
    const prisma = getPrisma();

    const tokenHash = crypto.createHash('sha256').update(input.token).digest('hex');

    // Look up reset token in audit_logs
    const resetRecord = await prisma.auditLog.findFirst({
      where: {
        entityType: 'password_reset',
        entityId: tokenHash,
        action: 'create',
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!resetRecord || !resetRecord.userId) {
      res.status(400).json({ error: { code: 'INVALID_TOKEN', message: 'Invalid or expired reset token' } });
      return;
    }

    // Check if token was already used
    const usedRecord = await prisma.auditLog.findFirst({
      where: {
        entityType: 'password_reset',
        entityId: tokenHash,
        action: 'update',
      },
    });
    if (usedRecord) {
      res.status(400).json({ error: { code: 'TOKEN_USED', message: 'This reset token has already been used' } });
      return;
    }

    // Check expiry (1 hour)
    const expiresAt = new Date(resetRecord.createdAt.getTime() + 60 * 60 * 1000);
    if (new Date() > expiresAt) {
      res.status(400).json({ error: { code: 'TOKEN_EXPIRED', message: 'Reset token has expired' } });
      return;
    }

    // Hash new password and update user
    const newPasswordHash = await hashPassword(input.password);
    await prisma.user.update({
      where: { id: resetRecord.userId },
      data: { passwordHash: newPasswordHash },
    });

    // Invalidate token
    await createAuditLog({
      userId: resetRecord.userId,
      action: 'update',
      entityType: 'password_reset',
      entityId: tokenHash,
      after: { used: true },
    });

    // Revoke all refresh tokens for this user
    await prisma.refreshToken.updateMany({
      where: { userId: resetRecord.userId, revoked: false },
      data: { revoked: true },
    });

    res.json({ message: 'Password reset successfully' });
  } catch (error) { next(error); }
}

export async function mfaSetup(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const result = await authService.setupMfa(req.user!.id);
    res.json(result);
  } catch (error) { next(error); }
}

export async function mfaVerify(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = mfaVerifySchema.parse(req.body);

    if (input.mfa_token) {
      // Login MFA verification
      const result = await authService.verifyMfaCode(input.mfa_token, input.code);

      if ('refresh_token' in result && result.refresh_token) {
        res.cookie('refresh_token', result.refresh_token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 7 * 24 * 60 * 60 * 1000,
          path: '/',
        });
      }

      res.json({
        access_token: result.access_token,
        token_type: result.token_type,
        expires_in: result.expires_in,
      });
    } else {
      // Setup confirmation
      const result = await authService.confirmMfaSetup(req.user!.id, input.code);

      if ('refresh_token' in result && result.refresh_token) {
        res.cookie('refresh_token', result.refresh_token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 7 * 24 * 60 * 60 * 1000,
          path: '/',
        });
      }

      res.json({
        access_token: result.access_token,
        token_type: result.token_type,
        expires_in: result.expires_in,
      });
    }
  } catch (error) { next(error); }
}

export async function mfaDisable(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const input = mfaDisableSchema.parse(req.body);
    await authService.disableMfa(req.user!.id, input.code);
    res.json({ message: 'MFA disabled successfully' });
  } catch (error) { next(error); }
}
