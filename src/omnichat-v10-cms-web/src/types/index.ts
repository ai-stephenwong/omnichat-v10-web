// ── Enums ──────────────────────────────────────

export type UserRole = 'super_admin' | 'admin' | 'normal_user';

export type ContentStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'published' | 'scheduled';

export type FieldType = 'text' | 'rich_text' | 'image' | 'url' | 'number' | 'boolean' | 'json';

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

// ── User ───────────────────────────────────────

export interface UserSummary {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  isEmailVerified: boolean;
  isMfaEnabled: boolean;
  allowed_locales: LocaleCode[] | null;
  allowed_page_groups: string[] | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserListResponse {
  data: User[];
  meta: PaginationMeta;
}

// ── Auth ───────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: 'bearer';
  expires_in: number;
  mfa_required?: boolean;
  mfa_token?: string | null;
  user?: UserSummary;
}

export interface RefreshResponse {
  access_token: string;
  token_type: 'bearer';
  expires_in: number;
}

export interface MfaSetupResponse {
  secret: string;
  qr_code_uri: string;
}

// ── Content / Pages ────────────────────────────

export interface PageResponse {
  id: string;
  title: string;
  slug: string;
  page_group: string;
  template?: string;
  meta_title_default?: string | null;
  meta_description_default?: string | null;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PageListResponse {
  data: PageResponse[];
  meta: PaginationMeta;
}

export interface PageDetailResponse {
  page: PageResponse;
  translations: TranslationSummary[];
}

export interface TranslationSummary {
  locale: LocaleCode;
  status: ContentStatus;
  progress: number;
  totalFields: number;
  publishedFields: number;
  isStale: boolean;
  updatedAt: string;
}

export interface PageTranslationResponse {
  pageId: string;
  locale: LocaleCode;
  status: ContentStatus;
  meta_title?: string | null;
  meta_description?: string | null;
  sections: SectionResponse[];
  maker?: UserSummary | null;
  checker?: UserSummary | null;
  checkerComment?: string | null;
  submittedAt?: string | null;
  reviewedAt?: string | null;
  publishedAt?: string | null;
  scheduledAt?: string | null;
  version: number;
  isStale: boolean;
  updatedAt: string;
}

export interface SectionResponse {
  id: string;
  widget_type: string;
  position: number;
  status: ContentStatus;
  fields: FieldResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface FieldResponse {
  id: string;
  field_id: string;
  field_type: FieldType;
  draft: string | null;
  published: string | null;
  maxLength?: number | null;
  isRequired: boolean;
}

export interface FieldInput {
  field_id: string;
  value: string | null;
}

// ── Media ──────────────────────────────────────

export interface MediaVariant {
  size: 'thumbnail' | 'medium' | 'original';
  format: 'original' | 'webp' | 'avif';
  url: string;
  width: number;
}

export interface MediaResponse {
  id: string;
  original_filename: string;
  uuid_filename: string;
  mime_type: string;
  file_size: number;
  width?: number | null;
  height?: number | null;
  alt_text: string;
  url: string;
  variants: MediaVariant[];
  used_in: string[];
  uploadedBy: UserSummary;
  createdAt: string;
  updatedAt: string;
}

export interface MediaListResponse {
  data: MediaResponse[];
  meta: PaginationMeta;
}

// ── Audit ──────────────────────────────────────

export interface AuditLogEntry {
  id: string;
  action: string;
  actorId: string;
  actorName: string;
  resourceType: string;
  resourceId?: string | null;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  metadata?: Record<string, unknown> | null;
  ip: string;
  requestId: string;
  timestamp: string;
}

export interface AuditLogListResponse {
  data: AuditLogEntry[];
  meta: CursorPaginationMeta;
}

// ── Notifications ──────────────────────────────

export interface NotificationResponse {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  resourceType?: string | null;
  resourceId?: string | null;
  createdAt: string;
}

export interface NotificationListResponse {
  data: NotificationResponse[];
  meta: PaginationMeta;
}

// ── Schedule ───────────────────────────────────

export interface ScheduleResponse {
  id: string;
  action_type: ScheduleActionType;
  scheduled_at: string;
  pageId: string;
  locale: LocaleCode;
  createdAt: string;
}

export interface ScheduledAction extends ScheduleResponse {
  pageTitle?: string;
  pageSlug?: string;
}

// ── Version ────────────────────────────────────

export interface VersionEntry {
  id: string;
  version: number;
  snapshot: Record<string, unknown>;
  publishedAt: string;
  publishedBy: UserSummary;
}

export interface VersionListResponse {
  data: VersionEntry[];
}

// ── Preview ────────────────────────────────────

export interface PreviewTokenResponse {
  token: string;
  preview_url: string;
  expires_at: string;
}

// ── Batch ──────────────────────────────────────

export interface BatchOperationRequest {
  operation: 'submit' | 'approve' | 'reject' | 'publish';
  items: Array<{ page_id: string; locale: LocaleCode }>;
  comment?: string;
}

export interface BatchOperationResponse {
  operation: string;
  total: number;
  succeeded: number;
  failed: number;
  results: Array<{
    page_id: string;
    locale: LocaleCode;
    success: boolean;
    error?: string | null;
  }>;
}

// ── Dashboard ──────────────────────────────────

export interface DashboardSummary {
  statusCounts: Record<ContentStatus, number>;
  languageProgress: Array<{
    locale: LocaleCode;
    progress: number;
    totalFields: number;
    publishedFields: number;
  }>;
  recentActivity: AuditLogEntry[];
  scheduledItems: ScheduledAction[];
}

// ── Settings ───────────────────────────────────

export interface LanguageConfig {
  code: LocaleCode;
  label: string;
  isActive: boolean;
  isDefault: boolean;
}

export interface SiteSettings {
  languages: LanguageConfig[];
  defaults: Record<string, string>;
}

// ── Pagination ─────────────────────────────────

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

// ── Error ──────────────────────────────────────

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

// ── Widget types ───────────────────────────────

export const WIDGET_TYPES = [
  'hero_banner',
  'feature_grid',
  'feature_detail',
  'solution_card_list',
  'case_study_card',
  'testimonial_carousel',
  'cta_banner',
  'stats_numbers',
  'logo_wall',
  'accordion_faq',
  'tab_content',
  'image_text',
  'video_embed',
  'blog_listing',
  'blog_article',
  'contact_demo_form',
  'pricing_table',
  'navigation_header',
  'footer',
  'breadcrumb',
  'related_content',
  'newsletter_signup',
  'rich_text',
  'image_gallery',
  'comparison_table',
  'timeline',
  'team_people',
  'social_proof',
  'announcement_bar',
  'custom_html_embed',
  'competitor_comparison',
  'event_calendar',
  'resource_download',
] as const;

export type WidgetType = (typeof WIDGET_TYPES)[number];

export const WIDGET_DISPLAY_NAMES: Record<WidgetType, string> = {
  hero_banner: 'Hero Banner',
  feature_grid: 'Feature Grid',
  feature_detail: 'Feature Detail',
  solution_card_list: 'Solution Card List',
  case_study_card: 'Case Study Card',
  testimonial_carousel: 'Testimonial Carousel',
  cta_banner: 'CTA Banner',
  stats_numbers: 'Stats / Numbers',
  logo_wall: 'Logo Wall',
  accordion_faq: 'Accordion / FAQ',
  tab_content: 'Tab Content',
  image_text: 'Image + Text',
  video_embed: 'Video Embed',
  blog_listing: 'Blog Listing',
  blog_article: 'Blog Article',
  contact_demo_form: 'Contact / Demo Form',
  pricing_table: 'Pricing Table',
  navigation_header: 'Navigation Header',
  footer: 'Footer',
  breadcrumb: 'Breadcrumb',
  related_content: 'Related Content',
  newsletter_signup: 'Newsletter Signup',
  rich_text: 'Rich Text',
  image_gallery: 'Image Gallery',
  comparison_table: 'Comparison Table',
  timeline: 'Timeline',
  team_people: 'Team / People',
  social_proof: 'Social Proof',
  announcement_bar: 'Announcement Bar',
  custom_html_embed: 'Custom HTML / Embed',
  competitor_comparison: 'Competitor Comparison',
  event_calendar: 'Event Calendar',
  resource_download: 'Resource Download',
};

export const LOCALE_LABELS: Record<LocaleCode, string> = {
  en: 'English (Global)',
  'en-hk': 'English (Hong Kong)',
  'en-sea': 'English (Southeast Asia)',
  'zh-hk': 'Traditional Chinese (Hong Kong)',
  'zh-tw': 'Traditional Chinese (Taiwan)',
  'zh-cn': 'Simplified Chinese (Mainland)',
  ja: 'Japanese',
};

export const STATUS_COLORS: Record<ContentStatus, string> = {
  draft: 'bg-gray-100 text-gray-700',
  pending: 'bg-blue-100 text-blue-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  published: 'bg-emerald-100 text-emerald-700',
  scheduled: 'bg-amber-100 text-amber-700',
};
