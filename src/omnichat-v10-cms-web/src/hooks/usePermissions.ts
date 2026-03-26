import { useMemo } from 'react';
import { useAuthStore } from '@/store/authStore';
import type { UserRole, ContentStatus } from '@/types';
import { canApprove, canPublish, canManageUsers, canManageSettings, canViewAuditLog, canDeleteMedia } from '@/utils/permissions';

export function usePermissions() {
  const { user } = useAuthStore();

  return useMemo(() => {
    if (!user) {
      return {
        role: null as UserRole | null,
        canCreateDraft: false,
        canSubmitForReview: false,
        canApprove: false,
        canReject: false,
        canPublish: false,
        canSchedule: false,
        canRollback: false,
        canManageUsers: false,
        canManageSettings: false,
        canViewAuditLog: false,
        canDeleteMedia: false,
        canViewApprovalBoard: false,
        canPerformAction: (_action: string, _status?: ContentStatus, _makerId?: string) => false,
        hasLocaleAccess: (_locale: string) => false,
        hasPageGroupAccess: (_pageGroup: string) => false,
      };
    }

    const role = user.role;
    const isAdminPlus = role === 'super_admin' || role === 'admin';

    return {
      role,
      canCreateDraft: true,
      canSubmitForReview: true,
      canApprove: canApprove(role),
      canReject: isAdminPlus,
      canPublish: canPublish(role),
      canSchedule: isAdminPlus,
      canRollback: isAdminPlus,
      canManageUsers: canManageUsers(role),
      canManageSettings: canManageSettings(role),
      canViewAuditLog: canViewAuditLog(role),
      canDeleteMedia: canDeleteMedia(role),
      canViewApprovalBoard: true, // All roles can see their own submissions

      canPerformAction: (action: string, status?: ContentStatus, makerId?: string): boolean => {
        switch (action) {
          case 'submit':
            return status === 'draft' || status === 'rejected';
          case 'approve':
            return isAdminPlus && status === 'pending' && makerId !== user.id;
          case 'reject':
            return isAdminPlus && status === 'pending';
          case 'publish':
            return isAdminPlus && status === 'approved';
          case 'schedule':
            return isAdminPlus && status === 'approved';
          case 'unpublish':
            return isAdminPlus && status === 'published';
          case 'rollback':
            return isAdminPlus && status === 'published';
          case 'cancel_schedule':
            return isAdminPlus && status === 'scheduled';
          default:
            return false;
        }
      },

      hasLocaleAccess: (locale: string): boolean => {
        if (isAdminPlus) return true;
        return user.allowed_locales?.includes(locale as never) ?? false;
      },

      hasPageGroupAccess: (pageGroup: string): boolean => {
        if (isAdminPlus) return true;
        return user.allowed_page_groups?.includes(pageGroup) ?? false;
      },
    };
  }, [user]);
}
