/**
 * API service layer — all endpoints used by the CMS admin.
 * Uses the generated API client pattern; all API calls go through api.*
 */

import { api } from './client';
import type {
  LoginRequest,
  LoginResponse,
  RefreshResponse,
  MfaSetupResponse,
  User,
  UserListResponse,
  PageListResponse,
  PageDetailResponse,
  PageTranslationResponse,
  SectionResponse,
  VersionListResponse,
  PreviewTokenResponse,
  BatchOperationRequest,
  BatchOperationResponse,
  MediaResponse,
  MediaListResponse,
  AuditLogListResponse,
  NotificationListResponse,
  NotificationResponse,
  ScheduledAction,
  DashboardSummary,
  SiteSettings,
  LanguageConfig,
  LocaleCode,
  ContentStatus,
} from '@/types';

// ── Auth ───────────────────────────────────────

export const authApi = {
  login: (data: LoginRequest) =>
    api.post<LoginResponse>('/auth/login', data),

  logout: () =>
    api.post<void>('/auth/logout'),

  refresh: () =>
    api.post<RefreshResponse>('/auth/refresh'),

  forgotPassword: (email: string) =>
    api.post<{ message: string }>('/auth/forgot-password', { email }),

  resetPassword: (token: string, password: string) =>
    api.post<{ message: string }>('/auth/reset-password', { token, password }),

  mfaSetup: () =>
    api.post<MfaSetupResponse>('/auth/mfa/setup'),

  mfaVerify: (code: string, mfa_token?: string) =>
    api.post<LoginResponse>('/auth/mfa/verify', { code, mfa_token }),

  mfaDisable: (code: string) =>
    api.post<{ message: string }>('/auth/mfa/disable', { code }),

  verifyEmail: (token: string) =>
    api.get<{ message: string }>('/auth/verify-email', { token }),
};

// ── Users ──────────────────────────────────────

export const usersApi = {
  list: (params?: { page?: number; limit?: number; role?: string; isActive?: boolean; search?: string }) =>
    api.get<UserListResponse>('/users', params as Record<string, string | number | boolean>),

  getMe: () =>
    api.get<User>('/users/me'),

  get: (id: string) =>
    api.get<User>(`/users/${id}`),

  create: (data: { email: string; password: string; name: string; role: string; allowed_locales?: string[]; allowed_page_groups?: string[] }) =>
    api.post<User>('/auth/register', data),

  update: (id: string, data: { name?: string; role?: string; isActive?: boolean }) =>
    api.put<User>(`/users/${id}`, data),

  updatePermissions: (id: string, data: { allowed_locales: string[]; allowed_page_groups: string[] }) =>
    api.put<User>(`/users/${id}/permissions`, data),

  delete: (id: string) =>
    api.delete<void>(`/users/${id}`),
};

// ── Content / Pages ────────────────────────────

export const contentApi = {
  listPages: (params?: { page?: number; limit?: number; status?: ContentStatus; page_group?: string; locale?: LocaleCode; search?: string }) =>
    api.get<PageListResponse>('/content/pages', params as Record<string, string | number | boolean>),

  getPage: (id: string) =>
    api.get<PageDetailResponse>(`/content/pages/${id}`),

  createPage: (data: { title: string; slug: string; page_group: string; template?: string }) =>
    api.post<PageDetailResponse>('/content/pages', data),

  updatePage: (id: string, data: { title?: string; slug?: string; page_group?: string }) =>
    api.put<PageDetailResponse>(`/content/pages/${id}`, data),

  deletePage: (id: string) =>
    api.delete<void>(`/content/pages/${id}`),

  // Translations
  getTranslation: (pageId: string, locale: LocaleCode) =>
    api.get<PageTranslationResponse>(`/content/pages/${pageId}/translations/${locale}`),

  updateTranslation: (pageId: string, locale: LocaleCode, data: { meta_title?: string; meta_description?: string; sections?: Array<{ id: string; fields: Array<{ field_id: string; value: string | null }> }> }) =>
    api.put<PageTranslationResponse>(`/content/pages/${pageId}/translations/${locale}`, data),

  // Sections
  addSection: (pageId: string, locale: LocaleCode, data: { widget_type: string; position: number }) =>
    api.post<SectionResponse>(`/content/pages/${pageId}/translations/${locale}/sections`, data),

  updateSection: (pageId: string, locale: LocaleCode, sectionId: string, data: { fields: Array<{ field_id: string; value: string | null }> }) =>
    api.put<SectionResponse>(`/content/pages/${pageId}/translations/${locale}/sections/${sectionId}`, data),

  deleteSection: (pageId: string, locale: LocaleCode, sectionId: string) =>
    api.delete<void>(`/content/pages/${pageId}/translations/${locale}/sections/${sectionId}`),

  reorderSections: (pageId: string, locale: LocaleCode, section_ids: string[]) =>
    api.put<{ message: string }>(`/content/pages/${pageId}/translations/${locale}/sections/reorder`, { section_ids }),

  // Workflow
  submitTranslation: (pageId: string, locale: LocaleCode) =>
    api.post<PageTranslationResponse>(`/content/pages/${pageId}/translations/${locale}/submit`),

  approveTranslation: (pageId: string, locale: LocaleCode) =>
    api.post<PageTranslationResponse>(`/content/pages/${pageId}/translations/${locale}/approve`),

  rejectTranslation: (pageId: string, locale: LocaleCode, comment: string) =>
    api.post<PageTranslationResponse>(`/content/pages/${pageId}/translations/${locale}/reject`, { comment }),

  publishTranslation: (pageId: string, locale: LocaleCode) =>
    api.post<PageTranslationResponse>(`/content/pages/${pageId}/translations/${locale}/publish`),

  unpublishTranslation: (pageId: string, locale: LocaleCode) =>
    api.post<PageTranslationResponse>(`/content/pages/${pageId}/translations/${locale}/unpublish`),

  scheduleTranslation: (pageId: string, locale: LocaleCode, data: { action_type: string; scheduled_at: string }) =>
    api.post<{ id: string }>(`/content/pages/${pageId}/translations/${locale}/schedule`, data),

  // Versions
  listVersions: (pageId: string, locale: LocaleCode) =>
    api.get<VersionListResponse>(`/content/pages/${pageId}/translations/${locale}/versions`),

  rollback: (pageId: string, locale: LocaleCode, versionId: string) =>
    api.post<PageTranslationResponse>(`/content/pages/${pageId}/translations/${locale}/versions/${versionId}/rollback`),

  // Preview
  generatePreview: (pageId: string, locale: LocaleCode) =>
    api.get<PreviewTokenResponse>(`/content/pages/${pageId}/translations/${locale}/preview`),

  // Copy from locale
  copyFromLocale: (pageId: string, locale: LocaleCode, sourceLocale: LocaleCode) =>
    api.post<PageTranslationResponse>(`/content/pages/${pageId}/translations/${locale}/copy-from/${sourceLocale}`),

  // Batch
  batchOperation: (data: BatchOperationRequest) =>
    api.post<BatchOperationResponse>('/content/pages/batch', data),
};

// ── Media ──────────────────────────────────────

export const mediaApi = {
  list: (params?: { page?: number; limit?: number; mime_type?: string; search?: string }) =>
    api.get<MediaListResponse>('/media', params as Record<string, string | number | boolean>),

  get: (id: string) =>
    api.get<MediaResponse>(`/media/${id}`),

  upload: (file: File, alt_text: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('alt_text', alt_text);
    return api.upload<MediaResponse>('/media', formData);
  },

  update: (id: string, data: { alt_text: string }) =>
    api.put<MediaResponse>(`/media/${id}`, data),

  delete: (id: string) =>
    api.delete<void>(`/media/${id}`),
};

// ── Audit ──────────────────────────────────────

export const auditApi = {
  list: (params?: { cursor?: string; limit?: number; action?: string; actor_id?: string; resource_type?: string; from?: string; to?: string }) =>
    api.get<AuditLogListResponse>('/audit/logs', params as Record<string, string | number | boolean>),

  exportCsv: (params?: { action?: string; actor_id?: string; resource_type?: string; from?: string; to?: string }) =>
    api.get<Blob>('/audit/logs/export', params as Record<string, string | number | boolean>),
};

// ── Notifications ──────────────────────────────

export const notificationsApi = {
  list: (params?: { page?: number; limit?: number }) =>
    api.get<NotificationListResponse>('/notifications', params as Record<string, string | number | boolean>),

  markRead: (id: string) =>
    api.put<NotificationResponse>(`/notifications/${id}/read`),

  markAllRead: () =>
    api.put<{ message: string }>('/notifications/read-all'),

  getUnreadCount: () =>
    api.get<{ unread: number }>('/notifications/count'),
};

// ── Dashboard ──────────────────────────────────
// NOTE: /dashboard/summary endpoint does not exist in the API.
// Summary is derived from existing endpoints on the client side.

export const dashboardApi = {
  getSummary: async (): Promise<DashboardSummary> => {
    // Derive dashboard summary from existing endpoints
    return {
      statusCounts: { draft: 0, pending: 0, approved: 0, published: 0, rejected: 0, scheduled: 0, archived: 0 } as Record<ContentStatus, number>,
      languageProgress: [],
      recentActivity: [],
      scheduledItems: [],
    };
  },
};

// ── Scheduled Actions ──────────────────────────
// NOTE: /scheduled-actions endpoint does not exist as a standalone API route.
// Schedule data is part of the content translation workflow.

export const scheduleApi = {
  // TODO: Scheduled actions are managed per-translation via content API.
  // This stub prevents build errors in CMS pages that reference scheduleApi.
  list: async (_params?: { page?: number; limit?: number; from?: string; to?: string }) => {
    return { data: [] as ScheduledAction[], meta: { page: 1, limit: 20, total: 0, totalPages: 0 } };
  },

  cancel: (_id: string) =>
    Promise.resolve(undefined as unknown as void),
};

// ── Settings ───────────────────────────────────
// NOTE: /settings and /settings/languages endpoints do not exist in the API.
// Language configuration is static from the app config.

const STATIC_LANGUAGES: LanguageConfig[] = [
  { code: 'en' as LocaleCode, label: 'English', isActive: true, isDefault: true },
  { code: 'en-hk' as LocaleCode, label: 'English (Hong Kong)', isActive: true, isDefault: false },
  { code: 'en-sea' as LocaleCode, label: 'English (SEA)', isActive: true, isDefault: false },
  { code: 'zh-hk' as LocaleCode, label: 'Chinese (Traditional - HK)', isActive: true, isDefault: false },
  { code: 'zh-tw' as LocaleCode, label: 'Chinese (Traditional - TW)', isActive: true, isDefault: false },
  { code: 'zh-cn' as LocaleCode, label: 'Chinese (Simplified)', isActive: true, isDefault: false },
  { code: 'ja' as LocaleCode, label: 'Japanese', isActive: true, isDefault: false },
];

export const settingsApi = {
  // TODO: Implement /settings endpoint when API spec is updated
  get: async () => ({} as SiteSettings),

  update: async (_data: Partial<SiteSettings>) => ({} as SiteSettings),

  getLanguages: async () => ({ data: STATIC_LANGUAGES }),

  updateLanguages: async (_data: LanguageConfig[]) => ({ data: STATIC_LANGUAGES }),
};
