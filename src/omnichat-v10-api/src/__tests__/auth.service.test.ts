import { registerUser, loginUser, refreshTokens, logoutUser, formatUserResponse } from '../services/auth.service';

// Mock dependencies
jest.mock('../config/database', () => ({
  getPrisma: jest.fn(),
}));

jest.mock('../utils/password', () => ({
  hashPassword: jest.fn().mockResolvedValue('hashed_password'),
  verifyPassword: jest.fn(),
  validatePasswordComplexity: jest.fn().mockReturnValue(null),
}));

jest.mock('../utils/jwt', () => ({
  signAccessToken: jest.fn().mockReturnValue('mock_access_token'),
  signRefreshToken: jest.fn().mockReturnValue('mock_refresh_token'),
  verifyRefreshToken: jest.fn(),
  signMfaToken: jest.fn().mockReturnValue('mock_mfa_token'),
  verifyMfaToken: jest.fn(),
}));

jest.mock('uuid', () => ({
  v4: jest.fn().mockReturnValue('mock-uuid-v4'),
}));

import { getPrisma } from '../config/database';
import { verifyPassword, validatePasswordComplexity } from '../utils/password';
import { verifyRefreshToken } from '../utils/jwt';

const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
  },
  refreshToken: {
    create: jest.fn(),
    findFirst: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
  userLanguagePermission: {
    createMany: jest.fn(),
  },
  userPageGroupPermission: {
    createMany: jest.fn(),
  },
};

(getPrisma as jest.Mock).mockReturnValue(mockPrisma);

describe('Auth Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getPrisma as jest.Mock).mockReturnValue(mockPrisma);
  });

  describe('registerUser', () => {
    const validInput = {
      email: 'test@example.com',
      password: 'StrongPass123!@#',
      name: 'Test User',
      role: 'normal_user' as const,
      allowed_locales: ['en' as const, 'zh-hk' as const],
      allowed_page_groups: ['marketing'],
    };

    it('should register a new user when called by super_admin', async () => {
      mockPrisma.user.findUnique
        .mockResolvedValueOnce(null) // No existing user
        .mockResolvedValueOnce({
          id: 'user-1',
          email: 'test@example.com',
          fullName: 'Test User',
          role: 'normal_user',
          isActive: true,
          emailVerified: false,
          mfaEnabled: false,
          createdAt: new Date(),
          updatedAt: new Date(),
          languagePermissions: [{ locale: 'en' }, { locale: 'zh_hk' }],
          pageGroupPermissions: [{ pageGroup: 'marketing' }],
        });
      mockPrisma.user.create.mockResolvedValue({ id: 'user-1' });
      mockPrisma.userLanguagePermission.createMany.mockResolvedValue({ count: 2 });
      mockPrisma.userPageGroupPermission.createMany.mockResolvedValue({ count: 1 });

      const result = await registerUser(validInput, 'super_admin');
      expect(result).toBeDefined();
      expect(result.email).toBe('test@example.com');
      expect(mockPrisma.user.create).toHaveBeenCalled();
      expect(mockPrisma.userLanguagePermission.createMany).toHaveBeenCalled();
    });

    it('should throw forbidden if called by non-super_admin', async () => {
      await expect(registerUser(validInput, 'admin')).rejects.toThrow('Only Super Admin can register users');
    });

    it('should throw conflict if email already exists', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'existing' });
      await expect(registerUser(validInput, 'super_admin')).rejects.toThrow('A user with this email already exists');
    });

    it('should throw badRequest if password is weak', async () => {
      (validatePasswordComplexity as jest.Mock).mockReturnValueOnce('Password too weak');
      await expect(registerUser(validInput, 'super_admin')).rejects.toThrow('Password too weak');
    });
  });

  describe('loginUser', () => {
    const loginInput = { email: 'test@example.com', password: 'StrongPass123!@#' };

    it('should return tokens on successful login', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 'user-1',
        email: 'test@example.com',
        fullName: 'Test',
        role: 'admin',
        isActive: true,
        failedLoginCount: 0,
        lockedUntil: null,
        passwordHash: 'hash',
        mfaEnabled: false,
      });
      (verifyPassword as jest.Mock).mockResolvedValue(true);
      mockPrisma.user.update.mockResolvedValue({});
      mockPrisma.refreshToken.create.mockResolvedValue({});

      const result = await loginUser(loginInput);
      expect(result.access_token).toBe('mock_access_token');
      expect(result.token_type).toBe('bearer');
      expect(result.expires_in).toBe(900);
    });

    it('should throw unauthorized for invalid email', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      await expect(loginUser(loginInput)).rejects.toThrow('Invalid email or password');
    });

    it('should throw unauthorized for inactive user', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 'user-1',
        isActive: false,
      });
      await expect(loginUser(loginInput)).rejects.toThrow('Invalid email or password');
    });

    it('should throw unauthorized for locked account', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 'user-1',
        isActive: true,
        lockedUntil: new Date(Date.now() + 60000),
        failedLoginCount: 5,
        passwordHash: 'hash',
      });
      await expect(loginUser(loginInput)).rejects.toThrow('Account is temporarily locked');
    });

    it('should increment failed login count on wrong password', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 'user-1',
        isActive: true,
        lockedUntil: null,
        failedLoginCount: 2,
        passwordHash: 'hash',
        mfaEnabled: false,
      });
      (verifyPassword as jest.Mock).mockResolvedValue(false);
      mockPrisma.user.update.mockResolvedValue({});

      await expect(loginUser(loginInput)).rejects.toThrow('Invalid email or password');
      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { failedLoginCount: 3, lockedUntil: null },
      });
    });

    it('should lock account after 5 failed attempts', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 'user-1',
        isActive: true,
        lockedUntil: null,
        failedLoginCount: 4,
        passwordHash: 'hash',
        mfaEnabled: false,
      });
      (verifyPassword as jest.Mock).mockResolvedValue(false);
      mockPrisma.user.update.mockResolvedValue({});

      await expect(loginUser(loginInput)).rejects.toThrow('Invalid email or password');
      const updateCall = mockPrisma.user.update.mock.calls[0][0];
      expect(updateCall.data.failedLoginCount).toBe(5);
      expect(updateCall.data.lockedUntil).not.toBeNull();
    });

    it('should return MFA token when MFA is enabled', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 'user-1',
        email: 'test@example.com',
        fullName: 'Test',
        role: 'admin',
        isActive: true,
        failedLoginCount: 0,
        lockedUntil: null,
        passwordHash: 'hash',
        mfaEnabled: true,
      });
      (verifyPassword as jest.Mock).mockResolvedValue(true);
      mockPrisma.user.update.mockResolvedValue({});

      const result = await loginUser(loginInput);
      expect('mfa_required' in result && result.mfa_required).toBe(true);
      expect('mfa_token' in result ? result.mfa_token : undefined).toBe('mock_mfa_token');
    });
  });

  describe('refreshTokens', () => {
    it('should generate new tokens from valid refresh token', async () => {
      (verifyRefreshToken as jest.Mock).mockReturnValue({ sub: 'user-1', jti: 'token-1' });
      mockPrisma.refreshToken.findFirst.mockResolvedValue({
        id: 'token-1',
        userId: 'user-1',
        tokenHash: 'hash',
        expiresAt: new Date(Date.now() + 86400000),
        revoked: false,
        user: { id: 'user-1', email: 'test@example.com', role: 'admin', isActive: true },
      });
      mockPrisma.refreshToken.update.mockResolvedValue({});
      mockPrisma.refreshToken.create.mockResolvedValue({});

      const result = await refreshTokens('valid_refresh_token');
      expect(result.access_token).toBe('mock_access_token');
    });

    it('should throw unauthorized for expired refresh token', async () => {
      (verifyRefreshToken as jest.Mock).mockReturnValue({ sub: 'user-1', jti: 'token-1' });
      mockPrisma.refreshToken.findFirst.mockResolvedValue({
        id: 'token-1',
        expiresAt: new Date(Date.now() - 1000),
        user: { isActive: true },
      });

      await expect(refreshTokens('expired_token')).rejects.toThrow('Invalid or expired refresh token');
    });

    it('should throw unauthorized for deactivated user', async () => {
      (verifyRefreshToken as jest.Mock).mockReturnValue({ sub: 'user-1', jti: 'token-1' });
      mockPrisma.refreshToken.findFirst.mockResolvedValue({
        id: 'token-1',
        expiresAt: new Date(Date.now() + 86400000),
        user: { isActive: false },
      });

      await expect(refreshTokens('token')).rejects.toThrow('Account is deactivated');
    });
  });

  describe('logoutUser', () => {
    it('should revoke specific refresh token', async () => {
      mockPrisma.refreshToken.updateMany.mockResolvedValue({ count: 1 });

      await logoutUser('user-1', 'refresh_token_value');
      expect(mockPrisma.refreshToken.updateMany).toHaveBeenCalledWith({
        where: expect.objectContaining({ revoked: false }),
        data: { revoked: true },
      });
    });

    it('should revoke all tokens when no specific token provided', async () => {
      mockPrisma.refreshToken.updateMany.mockResolvedValue({ count: 3 });

      await logoutUser('user-1');
      expect(mockPrisma.refreshToken.updateMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', revoked: false },
        data: { revoked: true },
      });
    });
  });

  describe('formatUserResponse', () => {
    it('should format user data with locale reverse mapping', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 'user-1',
        email: 'test@example.com',
        fullName: 'Test User',
        role: 'normal_user',
        isActive: true,
        emailVerified: true,
        mfaEnabled: false,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
        languagePermissions: [{ locale: 'en' }, { locale: 'zh_hk' }],
        pageGroupPermissions: [{ pageGroup: 'marketing' }],
      });

      const result = await formatUserResponse('user-1');
      expect(result.name).toBe('Test User');
      expect(result.allowed_locales).toContain('en');
      expect(result.allowed_locales).toContain('zh-hk');
      expect(result.allowed_page_groups).toContain('marketing');
    });
  });
});
