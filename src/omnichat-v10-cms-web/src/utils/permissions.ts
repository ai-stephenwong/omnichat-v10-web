import type { UserRole } from '@/types';

export function canApprove(role: UserRole): boolean {
  return role === 'super_admin' || role === 'admin';
}

export function canPublish(role: UserRole): boolean {
  return role === 'super_admin' || role === 'admin';
}

export function canManageUsers(role: UserRole): boolean {
  return role === 'super_admin';
}

export function canManageSettings(role: UserRole): boolean {
  return role === 'super_admin';
}

export function canViewAuditLog(role: UserRole): boolean {
  return role === 'super_admin' || role === 'admin';
}

export function canDeleteMedia(role: UserRole): boolean {
  return role === 'super_admin' || role === 'admin';
}

export function getRoleLabel(role: UserRole): string {
  switch (role) {
    case 'super_admin':
      return 'Super Admin';
    case 'admin':
      return 'Admin';
    case 'normal_user':
      return 'Editor';
    default:
      return role;
  }
}
