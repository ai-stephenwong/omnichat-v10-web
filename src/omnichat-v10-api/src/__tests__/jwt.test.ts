// Set env vars before importing modules
process.env.NODE_ENV = 'development';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-min-32-characters-long';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-min-32-characters-long';
process.env.JWT_PREVIEW_SECRET = 'test-preview-secret-min-32-characters-long';
process.env.JWT_MFA_SECRET = 'test-mfa-secret-min-32-characters-longer';
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test';
process.env.REDIS_URL = 'redis://localhost:6379';
process.env.RESEND_API_KEY = 'test-resend-api-key';
process.env.APP_BASE_URL = 'http://localhost:8080';
process.env.FRONTEND_URL = 'http://localhost:3000';
process.env.CMS_URL = 'http://localhost:5174';

import { signAccessToken, verifyAccessToken, signRefreshToken, verifyRefreshToken, signPreviewToken, verifyPreviewToken, signMfaToken, verifyMfaToken } from '../utils/jwt';
import { resetEnvCache } from '../config/env';

beforeAll(() => resetEnvCache());

describe('JWT Utils', () => {
  describe('Access Token', () => {
    it('should sign and verify an access token', () => {
      const token = signAccessToken({ sub: 'user-123', email: 'test@test.com', role: 'admin' });
      expect(typeof token).toBe('string');

      const payload = verifyAccessToken(token);
      expect(payload.sub).toBe('user-123');
      expect(payload.email).toBe('test@test.com');
      expect(payload.role).toBe('admin');
    });

    it('should throw on invalid access token', () => {
      expect(() => verifyAccessToken('invalid-token')).toThrow();
    });
  });

  describe('Refresh Token', () => {
    it('should sign and verify a refresh token', () => {
      const token = signRefreshToken({ sub: 'user-123', jti: 'token-id' });
      expect(typeof token).toBe('string');

      const payload = verifyRefreshToken(token);
      expect(payload.sub).toBe('user-123');
      expect(payload.jti).toBe('token-id');
    });

    it('should throw on invalid refresh token', () => {
      expect(() => verifyRefreshToken('invalid-token')).toThrow();
    });
  });

  describe('Preview Token', () => {
    it('should sign and verify a preview token', () => {
      const token = signPreviewToken('page-123', 'en');
      expect(typeof token).toBe('string');

      const payload = verifyPreviewToken(token);
      expect(payload.pageId).toBe('page-123');
      expect(payload.locale).toBe('en');
    });
  });

  describe('MFA Token', () => {
    it('should sign and verify an MFA token', () => {
      const token = signMfaToken('user-456');
      expect(typeof token).toBe('string');

      const payload = verifyMfaToken(token);
      expect(payload.sub).toBe('user-456');
      expect(payload.purpose).toBe('mfa');
    });

    it('should throw on invalid MFA token', () => {
      expect(() => verifyMfaToken('invalid')).toThrow();
    });
  });
});
