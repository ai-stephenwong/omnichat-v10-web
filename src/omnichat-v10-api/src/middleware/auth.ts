import { Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { unauthorized, forbidden } from '../utils/errors';
import { AuthenticatedRequest, UserRole } from '../types';

export function authenticate(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw unauthorized('Missing or invalid Authorization header');
    }

    const token = authHeader.substring(7);
    const payload = verifyAccessToken(token);

    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    };

    next();
  } catch (error) {
    if (error && typeof error === 'object' && 'statusCode' in error) {
      next(error);
    } else {
      next(unauthorized('Invalid or expired access token'));
    }
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(unauthorized());
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(forbidden(`Role '${req.user.role}' is not authorized for this action`));
      return;
    }

    next();
  };
}

export function requireAdminOrAbove(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(unauthorized());
    return;
  }

  if (req.user.role !== 'super_admin' && req.user.role !== 'admin') {
    next(forbidden('Admin or Super Admin role required'));
    return;
  }

  next();
}

export function requireSuperAdmin(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(unauthorized());
    return;
  }

  if (req.user.role !== 'super_admin') {
    next(forbidden('Super Admin role required'));
    return;
  }

  next();
}
