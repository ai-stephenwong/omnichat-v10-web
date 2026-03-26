import { listUsers, getUser, updateUser, deactivateUser, updatePermissions } from '../services/users.service';

jest.mock('../config/database', () => ({
  getPrisma: jest.fn(),
}));

jest.mock('../services/auth.service', () => ({
  formatUserResponse: jest.fn(),
}));

import { getPrisma } from '../config/database';
import { formatUserResponse } from '../services/auth.service';

const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
  },
  refreshToken: {
    updateMany: jest.fn(),
  },
  userLanguagePermission: {
    deleteMany: jest.fn(),
    createMany: jest.fn(),
  },
  userPageGroupPermission: {
    deleteMany: jest.fn(),
    createMany: jest.fn(),
  },
};

(getPrisma as jest.Mock).mockReturnValue(mockPrisma);

const mockUserResponse = {
  id: 'user-1',
  email: 'test@example.com',
  name: 'Test User',
  role: 'normal_user',
  isActive: true,
  isEmailVerified: true,
  isMfaEnabled: false,
  allowed_locales: ['en'],
  allowed_page_groups: ['marketing'],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-02T00:00:00.000Z',
};

describe('Users Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getPrisma as jest.Mock).mockReturnValue(mockPrisma);
    (formatUserResponse as jest.Mock).mockResolvedValue(mockUserResponse);
  });

  describe('listUsers', () => {
    it('should return paginated user list', async () => {
      const users = [
        {
          id: 'user-1',
          email: 'test@example.com',
          fullName: 'Test',
          role: 'admin',
          isActive: true,
          emailVerified: true,
          mfaEnabled: false,
          createdAt: new Date('2026-01-01'),
          updatedAt: new Date('2026-01-02'),
          languagePermissions: [],
          pageGroupPermissions: [],
        },
      ];
      mockPrisma.user.findMany.mockResolvedValue(users);
      mockPrisma.user.count.mockResolvedValue(1);

      const result = await listUsers({ page: 1, limit: 20 });
      expect(result.data).toHaveLength(1);
      expect(result.meta.total).toBe(1);
    });

    it('should filter by role', async () => {
      mockPrisma.user.findMany.mockResolvedValue([]);
      mockPrisma.user.count.mockResolvedValue(0);

      await listUsers({ role: 'admin' });
      expect(mockPrisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ role: 'admin' }),
        }),
      );
    });

    it('should search by name or email', async () => {
      mockPrisma.user.findMany.mockResolvedValue([]);
      mockPrisma.user.count.mockResolvedValue(0);

      await listUsers({ search: 'test' });
      expect(mockPrisma.user.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            OR: expect.arrayContaining([
              expect.objectContaining({ fullName: expect.any(Object) }),
              expect.objectContaining({ email: expect.any(Object) }),
            ]),
          }),
        }),
      );
    });

    it('should show locale info only for normal_user role', async () => {
      const users = [
        {
          id: 'user-1',
          email: 'admin@example.com',
          fullName: 'Admin',
          role: 'admin',
          isActive: true,
          emailVerified: true,
          mfaEnabled: false,
          createdAt: new Date(),
          updatedAt: new Date(),
          languagePermissions: [],
          pageGroupPermissions: [],
        },
        {
          id: 'user-2',
          email: 'normal@example.com',
          fullName: 'Normal',
          role: 'normal_user',
          isActive: true,
          emailVerified: true,
          mfaEnabled: false,
          createdAt: new Date(),
          updatedAt: new Date(),
          languagePermissions: [{ locale: 'en' }],
          pageGroupPermissions: [{ pageGroup: 'marketing' }],
        },
      ];
      mockPrisma.user.findMany.mockResolvedValue(users);
      mockPrisma.user.count.mockResolvedValue(2);

      const result = await listUsers({});
      expect(result.data[0].allowed_locales).toBeNull();
      expect(result.data[1].allowed_locales).toContain('en');
    });
  });

  describe('updateUser', () => {
    it('should allow super_admin to update any user', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'user-2', role: 'normal_user' });
      mockPrisma.user.update.mockResolvedValue({});

      const result = await updateUser('user-2', 'admin-1', 'super_admin', { name: 'New Name' });
      expect(mockPrisma.user.update).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it('should allow user to update own name', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'user-1' });
      mockPrisma.user.update.mockResolvedValue({});

      await updateUser('user-1', 'user-1', 'normal_user', { name: 'My New Name' });
      expect(mockPrisma.user.update).toHaveBeenCalled();
    });

    it('should reject non-super_admin updating another user', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'user-2' });

      await expect(
        updateUser('user-2', 'user-1', 'admin', { name: 'Hacked' }),
      ).rejects.toThrow('Only Super Admin can update other users');
    });

    it('should reject non-super_admin changing role', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'user-1' });

      await expect(
        updateUser('user-1', 'user-1', 'admin', { role: 'super_admin' }),
      ).rejects.toThrow('Only Super Admin can change role or active status');
    });

    it('should throw notFound for missing user', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(
        updateUser('missing', 'admin-1', 'super_admin', { name: 'Test' }),
      ).rejects.toThrow('not found');
    });
  });

  describe('deactivateUser', () => {
    it('should deactivate user and revoke tokens', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'user-2', role: 'normal_user' });
      mockPrisma.user.update.mockResolvedValue({});
      mockPrisma.refreshToken.updateMany.mockResolvedValue({ count: 2 });

      await deactivateUser('user-2', 'admin-1');
      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        where: { id: 'user-2' },
        data: { isActive: false },
      });
      expect(mockPrisma.refreshToken.updateMany).toHaveBeenCalled();
    });

    it('should prevent self-deactivation', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'admin-1' });

      await expect(deactivateUser('admin-1', 'admin-1')).rejects.toThrow(
        'You cannot deactivate yourself',
      );
    });

    it('should prevent deactivating last super admin', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'sa-1', role: 'super_admin' });
      mockPrisma.user.count.mockResolvedValue(1);

      await expect(deactivateUser('sa-1', 'admin-1')).rejects.toThrow(
        'Cannot deactivate the last active Super Admin',
      );
    });

    it('should allow deactivating a super admin when others exist', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'sa-1', role: 'super_admin' });
      mockPrisma.user.count.mockResolvedValue(2);
      mockPrisma.user.update.mockResolvedValue({});
      mockPrisma.refreshToken.updateMany.mockResolvedValue({ count: 0 });

      await deactivateUser('sa-1', 'sa-2');
      expect(mockPrisma.user.update).toHaveBeenCalled();
    });

    it('should throw notFound for missing user', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(deactivateUser('missing', 'admin-1')).rejects.toThrow('not found');
    });
  });

  describe('updatePermissions', () => {
    it('should replace permissions for normal_user', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'user-1', role: 'normal_user' });
      mockPrisma.userLanguagePermission.deleteMany.mockResolvedValue({});
      mockPrisma.userLanguagePermission.createMany.mockResolvedValue({ count: 2 });
      mockPrisma.userPageGroupPermission.deleteMany.mockResolvedValue({});
      mockPrisma.userPageGroupPermission.createMany.mockResolvedValue({ count: 1 });

      const result = await updatePermissions('user-1', {
        allowed_locales: ['en', 'zh-hk'],
        allowed_page_groups: ['marketing'],
      });
      expect(result).toBeDefined();
      expect(mockPrisma.userLanguagePermission.deleteMany).toHaveBeenCalled();
      expect(mockPrisma.userLanguagePermission.createMany).toHaveBeenCalled();
    });

    it('should reject permissions update for non-normal_user', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'user-1', role: 'admin' });

      await expect(
        updatePermissions('user-1', {
          allowed_locales: ['en'],
          allowed_page_groups: ['marketing'],
        }),
      ).rejects.toThrow('Permissions can only be set for normal_user role');
    });

    it('should throw notFound for missing user', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(
        updatePermissions('missing', {
          allowed_locales: ['en'],
          allowed_page_groups: ['marketing'],
        }),
      ).rejects.toThrow('not found');
    });
  });
});
