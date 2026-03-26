import { authenticate, requireRole, requireAdminOrAbove, requireSuperAdmin } from '../middleware/auth';
import { errorHandler } from '../middleware/error-handler';
import { AppError } from '../utils/errors';
import { ZodError, ZodIssueCode } from 'zod';

// Mock jwt utils
jest.mock('../utils/jwt', () => ({
  verifyAccessToken: jest.fn(),
}));

import { verifyAccessToken } from '../utils/jwt';

const mockVerifyAccessToken = verifyAccessToken as jest.Mock;

function createMockReqResNext() {
  const req: any = {
    headers: {},
    user: undefined,
  };
  const res: any = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
  const next = jest.fn();
  return { req, res, next };
}

describe('Auth Middleware', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('authenticate', () => {
    it('should set req.user on valid token', () => {
      const { req, res, next } = createMockReqResNext();
      req.headers.authorization = 'Bearer valid-token';
      mockVerifyAccessToken.mockReturnValue({
        sub: 'user-id',
        email: 'test@example.com',
        role: 'admin',
      });

      authenticate(req, res, next);

      expect(req.user).toEqual({
        id: 'user-id',
        email: 'test@example.com',
        role: 'admin',
      });
      expect(next).toHaveBeenCalledWith();
    });

    it('should call next with error when no auth header', () => {
      const { req, res, next } = createMockReqResNext();

      authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it('should call next with error on invalid token', () => {
      const { req, res, next } = createMockReqResNext();
      req.headers.authorization = 'Bearer invalid-token';
      mockVerifyAccessToken.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      authenticate(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('requireRole', () => {
    it('should pass when user has required role', () => {
      const { req, res, next } = createMockReqResNext();
      req.user = { id: '1', email: 'test@test.com', role: 'admin' };

      const middleware = requireRole('admin', 'super_admin');
      middleware(req, res, next);

      expect(next).toHaveBeenCalledWith();
    });

    it('should fail when user lacks required role', () => {
      const { req, res, next } = createMockReqResNext();
      req.user = { id: '1', email: 'test@test.com', role: 'normal_user' };

      const middleware = requireRole('admin', 'super_admin');
      middleware(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });

    it('should fail when no user on request', () => {
      const { req, res, next } = createMockReqResNext();

      const middleware = requireRole('admin');
      middleware(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('requireAdminOrAbove', () => {
    it('should pass for super_admin', () => {
      const { req, res, next } = createMockReqResNext();
      req.user = { id: '1', email: 'test@test.com', role: 'super_admin' };

      requireAdminOrAbove(req, res, next);
      expect(next).toHaveBeenCalledWith();
    });

    it('should pass for admin', () => {
      const { req, res, next } = createMockReqResNext();
      req.user = { id: '1', email: 'test@test.com', role: 'admin' };

      requireAdminOrAbove(req, res, next);
      expect(next).toHaveBeenCalledWith();
    });

    it('should fail for normal_user', () => {
      const { req, res, next } = createMockReqResNext();
      req.user = { id: '1', email: 'test@test.com', role: 'normal_user' };

      requireAdminOrAbove(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });

  describe('requireSuperAdmin', () => {
    it('should pass for super_admin', () => {
      const { req, res, next } = createMockReqResNext();
      req.user = { id: '1', email: 'test@test.com', role: 'super_admin' };

      requireSuperAdmin(req, res, next);
      expect(next).toHaveBeenCalledWith();
    });

    it('should fail for admin', () => {
      const { req, res, next } = createMockReqResNext();
      req.user = { id: '1', email: 'test@test.com', role: 'admin' };

      requireSuperAdmin(req, res, next);
      expect(next).toHaveBeenCalledWith(expect.any(Error));
    });
  });
});

describe('Error Handler Middleware', () => {
  it('should handle AppError correctly', () => {
    const { req, res, next } = createMockReqResNext();
    const error = new AppError(400, 'VALIDATION_ERROR', 'Bad request');

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'VALIDATION_ERROR', message: 'Bad request' },
    });
  });

  it('should handle ZodError correctly', () => {
    const { req, res, next } = createMockReqResNext();
    const zodError = new ZodError([
      {
        code: ZodIssueCode.invalid_type,
        expected: 'string',
        received: 'number',
        path: ['email'],
        message: 'Expected string, received number',
      },
    ]);

    errorHandler(zodError, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: expect.objectContaining({
          code: 'VALIDATION_ERROR',
        }),
      })
    );
  });

  it('should handle unknown errors as 500', () => {
    const { req, res, next } = createMockReqResNext();
    const error = new Error('Something broke');

    errorHandler(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred',
      },
    });
  });
});
