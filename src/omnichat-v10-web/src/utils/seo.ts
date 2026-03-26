import type { Metadata } from 'next';
import { locales, localeToHreflang, type Locale } from '@/lib/i18n';
import { buildAbsoluteUrl, getSiteUrl } from '@/lib/utils';
import type { PublicPageResponse, PublicSeoData } from '@/lib/api/client';

export interface GenerateMetadataOptions {
  page?: PublicPageResponse | null;
  locale: string;
  path?: string;
  fallbackTitle?: string;
  fallbackDescription?: string;
}

export function generatePageMetadata({
  page,
  locale,
  path = '',
  fallbackTitle = 'OmniChat',
  fallbackDescription = 'OmniChat - Turn Chats into Revenue',
}: GenerateMetadataOptions): Metadata {
  const seo: PublicSeoData = page?.seo ?? {};
  const title = seo.meta_title || page?.title || fallbackTitle;
  const description = seo.meta_description || fallbackDescription;
  const canonicalUrl = seo.canonical_url || buildAbsoluteUrl(locale, path);
  const ogImage = seo.og_image || `${getSiteUrl()}/og-default.png`;

  const alternates: Record<string, string> = {};
  for (const loc of locales) {
    const hreflang = localeToHreflang[loc as Locale];
    alternates[hreflang] = buildAbsoluteUrl(loc, path);
  }
  alternates['x-default'] = buildAbsoluteUrl('en', path);

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: alternates,
    },
    openGraph: {
      title: seo.og_title || title,
      description: seo.og_description || description,
      url: canonicalUrl,
      siteName: 'OmniChat',
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630 }] : [],
      locale,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.og_title || title,
      description: seo.og_description || description,
      images: ogImage ? [ogImage] : [],
    },
  };
}

export function generateOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'OmniChat',
    url: getSiteUrl(),
    logo: `${getSiteUrl()}/logo.png`,
    sameAs: [
      'https://www.linkedin.com/company/omnichat',
      'https://www.facebook.com/omnichat',
    ],
  };
}

export function generateBreadcrumbJsonLd(
  items: Array<{ name: string; url: string }>
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
