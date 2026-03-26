/**
 * Public API service — wraps all public content delivery API calls.
 * Used by hooks and server components to fetch data.
 */
import {
  getPublicPage,
  listPublicPages,
  getPublicNavigation,
  listPublicCaseStudies,
  getPublicCaseStudy,
  submitBookDemo,
  submitContact,
  submitSubscribe,
  getPreviewContent,
  type PublicPageResponse,
  type PublicPageListResponse,
  type NavigationResponse,
  type CaseStudyListResponse,
  type CaseStudyResponse,
  type BookDemoRequest,
  type ContactRequest,
  type SubscribeRequest,
  type MessageResponse,
} from '@/lib/api/client';

// ─── Content Delivery ─────────────────────────────────

export async function fetchPage(locale: string, slug: string): Promise<PublicPageResponse> {
  return getPublicPage(locale, slug);
}

export async function fetchPageList(locale: string): Promise<PublicPageListResponse> {
  return listPublicPages(locale);
}

export async function fetchNavigation(locale: string): Promise<NavigationResponse> {
  return getPublicNavigation(locale);
}

export async function fetchCaseStudies(
  locale: string,
  filters?: { industry?: string; channel?: string }
): Promise<CaseStudyListResponse> {
  return listPublicCaseStudies(locale, filters);
}

export async function fetchCaseStudy(locale: string, slug: string): Promise<CaseStudyResponse> {
  return getPublicCaseStudy(locale, slug);
}

export async function fetchPreview(token: string): Promise<PublicPageResponse> {
  return getPreviewContent(token);
}

// ─── Forms ────────────────────────────────────────────

export async function postBookDemo(data: BookDemoRequest): Promise<MessageResponse> {
  return submitBookDemo(data);
}

export async function postContact(data: ContactRequest): Promise<MessageResponse> {
  return submitContact(data);
}

export async function postSubscribe(data: SubscribeRequest): Promise<MessageResponse> {
  return submitSubscribe(data);
}
