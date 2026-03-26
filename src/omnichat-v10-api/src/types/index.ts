import { Request } from 'express';

// ── Enums (matching api-spec.yaml exactly) ───────────────────────────────────

export type UserRole = 'super_admin' | 'admin' | 'normal_user';

export type ContentStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'published' | 'scheduled';

export type LocaleCode = 'en' | 'en-hk' | 'en-sea' | 'zh-hk' | 'zh-tw' | 'zh-cn' | 'ja';

export type ScheduleActionType = 'publish' | 'unpublish';

export type NotificationType =
  | 'content_submitted'
  | 'content_approved'
  | 'content_rejected'
  | 'content_published'
  | 'content_scheduled'
  | 'content_stale'
  | 'user_created';

export type BatchOperation = 'submit' | 'approve' | 'reject' | 'publish';

// ── Auth ─────────────────────────────────────────────────────────────────────

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface PreviewJwtPayload {
  pageId: string;
  locale: LocaleCode;
  iat?: number;
  exp?: number;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: UserRole;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

// ── Pagination ───────────────────────────────────────────────────────────────

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CursorPaginationMeta {
  limit: number;
  hasMore: boolean;
  nextCursor: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface CursorPaginatedResponse<T> {
  data: T[];
  meta: CursorPaginationMeta;
}

// ── Error ────────────────────────────────────────────────────────────────────

export interface ErrorEnvelope {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}
