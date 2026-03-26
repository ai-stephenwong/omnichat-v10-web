import { create } from 'zustand';
import type { User, UserRole } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
  hasRole: (roles: UserRole[]) => boolean;
  hasLocaleAccess: (locale: string) => boolean;
  hasPageGroupAccess: (pageGroup: string) => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setUser: (user) =>
    set({ user, isAuthenticated: !!user }),

  setLoading: (isLoading) =>
    set({ isLoading }),

  logout: () =>
    set({ user: null, isAuthenticated: false }),

  hasRole: (roles) => {
    const { user } = get();
    if (!user) return false;
    return roles.includes(user.role);
  },

  hasLocaleAccess: (locale) => {
    const { user } = get();
    if (!user) return false;
    // Super Admin and Admin have access to all locales
    if (user.role === 'super_admin' || user.role === 'admin') return true;
    // Normal users are scoped
    if (!user.allowed_locales) return false;
    return user.allowed_locales.includes(locale as User['allowed_locales'] extends (infer T)[] | null ? T : never);
  },

  hasPageGroupAccess: (pageGroup) => {
    const { user } = get();
    if (!user) return false;
    if (user.role === 'super_admin' || user.role === 'admin') return true;
    if (!user.allowed_page_groups) return false;
    return user.allowed_page_groups.includes(pageGroup);
  },
}));
