import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from '../store/authStore';
import type { User } from '../types';

const mockSuperAdmin: User = {
  id: 'sa-1',
  email: 'sa@example.com',
  name: 'Super Admin',
  role: 'super_admin',
  isActive: true,
  isEmailVerified: true,
  isMfaEnabled: true,
  allowed_locales: null,
  allowed_page_groups: null,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

const mockAdmin: User = {
  id: 'admin-1',
  email: 'admin@example.com',
  name: 'Admin',
  role: 'admin',
  isActive: true,
  isEmailVerified: true,
  isMfaEnabled: true,
  allowed_locales: null,
  allowed_page_groups: null,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

const mockNormalUser: User = {
  id: 'user-1',
  email: 'user@example.com',
  name: 'Normal User',
  role: 'normal_user',
  isActive: true,
  isEmailVerified: true,
  isMfaEnabled: true,
  allowed_locales: ['en', 'zh-hk'],
  allowed_page_groups: ['marketing', 'solutions'],
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};

describe('Auth Store', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, isAuthenticated: false, isLoading: true });
  });

  describe('setUser', () => {
    it('should set user and mark as authenticated', () => {
      useAuthStore.getState().setUser(mockAdmin);
      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockAdmin);
      expect(state.isAuthenticated).toBe(true);
    });

    it('should clear auth when setting user to null', () => {
      useAuthStore.getState().setUser(mockAdmin);
      useAuthStore.getState().setUser(null);
      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe('logout', () => {
    it('should clear user and authentication state', () => {
      useAuthStore.getState().setUser(mockAdmin);
      useAuthStore.getState().logout();
      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe('hasRole', () => {
    it('should return true when user has the required role', () => {
      useAuthStore.getState().setUser(mockAdmin);
      expect(useAuthStore.getState().hasRole(['admin', 'super_admin'])).toBe(true);
    });

    it('should return false when user lacks the required role', () => {
      useAuthStore.getState().setUser(mockNormalUser);
      expect(useAuthStore.getState().hasRole(['admin', 'super_admin'])).toBe(false);
    });

    it('should return false when no user is logged in', () => {
      expect(useAuthStore.getState().hasRole(['admin'])).toBe(false);
    });
  });

  describe('hasLocaleAccess', () => {
    it('should grant all locales to super_admin', () => {
      useAuthStore.getState().setUser(mockSuperAdmin);
      expect(useAuthStore.getState().hasLocaleAccess('en')).toBe(true);
      expect(useAuthStore.getState().hasLocaleAccess('ja')).toBe(true);
    });

    it('should grant all locales to admin', () => {
      useAuthStore.getState().setUser(mockAdmin);
      expect(useAuthStore.getState().hasLocaleAccess('zh-cn')).toBe(true);
    });

    it('should restrict normal_user to allowed locales', () => {
      useAuthStore.getState().setUser(mockNormalUser);
      expect(useAuthStore.getState().hasLocaleAccess('en')).toBe(true);
      expect(useAuthStore.getState().hasLocaleAccess('zh-hk')).toBe(true);
      expect(useAuthStore.getState().hasLocaleAccess('ja')).toBe(false);
    });

    it('should deny access when no user', () => {
      expect(useAuthStore.getState().hasLocaleAccess('en')).toBe(false);
    });
  });

  describe('hasPageGroupAccess', () => {
    it('should grant all page groups to super_admin', () => {
      useAuthStore.getState().setUser(mockSuperAdmin);
      expect(useAuthStore.getState().hasPageGroupAccess('marketing')).toBe(true);
      expect(useAuthStore.getState().hasPageGroupAccess('anything')).toBe(true);
    });

    it('should restrict normal_user to allowed page groups', () => {
      useAuthStore.getState().setUser(mockNormalUser);
      expect(useAuthStore.getState().hasPageGroupAccess('marketing')).toBe(true);
      expect(useAuthStore.getState().hasPageGroupAccess('solutions')).toBe(true);
      expect(useAuthStore.getState().hasPageGroupAccess('internal')).toBe(false);
    });

    it('should deny access when no user', () => {
      expect(useAuthStore.getState().hasPageGroupAccess('marketing')).toBe(false);
    });
  });
});
