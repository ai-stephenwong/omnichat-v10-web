/**
 * API client for the OmniChat public content delivery API.
 * All public endpoints are unauthenticated and cached.
 *
 * In production, the generated client from @hey-api/openapi-ts will be used.
 * This module provides typed wrapper functions that map to the generated client.
 */

const API_BASE_URL = process.env.API_BASE_URL || process.env.NEXT_PUBLIC_API_BASE_URL;
if (!API_BASE_URL) {
  throw new Error('NEXT_PUBLIC_API_BASE_URL environment variable is not set');
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({
      error: { code: 'UNKNOWN_ERROR', message: res.statusText },
    }));
    throw errorBody as ApiError;
  }

  return res.json() as Promise<T>;
}

// ─── Types matching API spec schemas ─────────────────

export interface HreflangEntry {
  locale: string;
  url: string;
}

export interface PublicSeoData {
  meta_title?: string;
  meta_description?: string;
  canonical_url?: string;
  og_title?: string;
  og_description?: string;
  og_image?: string | null;
  structured_data?: Record<string, unknown>;
}

export interface PublicSection {
  widget_type: string;
  position: number;
  data: Record<string, unknown>;
}

export interface PublicPageResponse {
  slug: string;
  locale: string;
  title: string;
  seo: PublicSeoData;
  sections: PublicSection[];
  publishedAt?: string;
  hreflang?: HreflangEntry[];
}

export interface PublicPageListItem {
  slug: string;
  title: string;
  page_group?: string;
  updatedAt: string;
}

export interface PublicPageListResponse {
  data: PublicPageListItem[];
}

export interface NavItem {
  label: string;
  url: string;
  children?: NavItem[];
}

export interface FooterColumn {
  title: string;
  links: Array<{ label: string; url: string }>;
}

export interface NavigationResponse {
  header: NavItem[];
  footer: FooterColumn[];
}

export interface CaseStudySummary {
  slug: string;
  title: string;
  excerpt: string;
  client_name: string;
  industry_tag?: string | null;
  channel_tags?: string[];
  featured_image?: string | null;
}

export interface CaseStudyListResponse {
  data: CaseStudySummary[];
}

export interface CaseStudyResponse {
  slug: string;
  title: string;
  client_name: string;
  industry_tag?: string | null;
  channel_tags?: string[];
  featured_image?: string | null;
  sections: PublicSection[];
  seo: PublicSeoData;
  publishedAt?: string;
}

export interface BookDemoRequest {
  name: string;
  email: string;
  company: string;
  phone: string;
  job_title?: string;
  message?: string;
  locale?: string;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_term?: string | null;
  utm_content?: string | null;
}

export interface ContactRequest {
  name: string;
  email: string;
  company?: string;
  phone?: string;
  subject?: string;
  message: string;
  locale?: string;
}

export interface SubscribeRequest {
  email: string;
  locale?: string;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
}

export interface MessageResponse {
  message: string;
}

export interface RedirectEntry {
  from: string;
  to: string;
  status_code: number;
}

export interface RedirectMapResponse {
  data: RedirectEntry[];
}

// ─── API Functions (matching operationIds from spec) ──

/** GET /public/pages/{locale}/{slug} — getPublicPage */
export async function getPublicPage(locale: string, slug: string): Promise<PublicPageResponse> {
  return fetchApi<PublicPageResponse>(`/public/pages/${locale}/${slug}`, {
    next: { revalidate: 300 },
  } as RequestInit);
}

/** GET /public/pages/{locale} — listPublicPages */
export async function listPublicPages(locale: string): Promise<PublicPageListResponse> {
  return fetchApi<PublicPageListResponse>(`/public/pages/${locale}`, {
    next: { revalidate: 300 },
  } as RequestInit);
}

/** GET /public/navigation/{locale} — getPublicNavigation */
export async function getPublicNavigation(locale: string): Promise<NavigationResponse> {
  return fetchApi<NavigationResponse>(`/public/navigation/${locale}`, {
    next: { revalidate: 300 },
  } as RequestInit);
}

/** GET /public/preview/{token} — getPreviewContent */
export async function getPreviewContent(token: string): Promise<PublicPageResponse> {
  return fetchApi<PublicPageResponse>(`/public/preview/${token}`, {
    cache: 'no-store',
  });
}

/** POST /public/book-demo — submitBookDemo */
export async function submitBookDemo(data: BookDemoRequest): Promise<MessageResponse> {
  return fetchApi<MessageResponse>('/public/book-demo', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/** POST /public/subscribe — submitSubscribe */
export async function submitSubscribe(data: SubscribeRequest): Promise<MessageResponse> {
  return fetchApi<MessageResponse>('/public/subscribe', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/** POST /public/contact — submitContact */
export async function submitContact(data: ContactRequest): Promise<MessageResponse> {
  return fetchApi<MessageResponse>('/public/contact', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/** GET /public/case-studies/{locale} — listPublicCaseStudies */
export async function listPublicCaseStudies(
  locale: string,
  filters?: { industry?: string; channel?: string }
): Promise<CaseStudyListResponse> {
  const params = new URLSearchParams();
  if (filters?.industry) params.set('industry', filters.industry);
  if (filters?.channel) params.set('channel', filters.channel);
  const qs = params.toString() ? `?${params.toString()}` : '';
  return fetchApi<CaseStudyListResponse>(`/public/case-studies/${locale}${qs}`, {
    next: { revalidate: 300 },
  } as RequestInit);
}

/** GET /public/case-studies/{locale}/{slug} — getPublicCaseStudy */
export async function getPublicCaseStudy(locale: string, slug: string): Promise<CaseStudyResponse> {
  return fetchApi<CaseStudyResponse>(`/public/case-studies/${locale}/${slug}`, {
    next: { revalidate: 300 },
  } as RequestInit);
}

/** GET /public/sitemap/{locale}.xml — getPublicSitemap */
export async function getPublicSitemap(locale: string): Promise<string> {
  const url = `${API_BASE_URL}/public/sitemap/${locale}.xml`;
  const res = await fetch(url, { next: { revalidate: 3600 } } as RequestInit);
  if (!res.ok) throw new Error(`Sitemap fetch failed: ${res.status}`);
  return res.text();
}

/** GET /public/redirects — getPublicRedirects */
export async function getPublicRedirects(): Promise<RedirectMapResponse> {
  return fetchApi<RedirectMapResponse>('/public/redirects', {
    next: { revalidate: 3600 },
  } as RequestInit);
}
