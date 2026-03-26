import { getPrisma } from '../config/database';
import { notFound } from '../utils/errors';
import { verifyPreviewToken } from '../utils/jwt';
import { LocaleCode as PrismaLocaleCode, Prisma } from '@prisma/client';

const LOCALE_MAP: Record<string, PrismaLocaleCode> = {
  'en': 'en', 'en-hk': 'en_hk', 'en-sea': 'en_sea',
  'zh-hk': 'zh_hk', 'zh-tw': 'zh_tw', 'zh-cn': 'zh_cn', 'ja': 'ja',
};

const LOCALE_REVERSE: Record<string, string> = {
  'en': 'en', 'en_hk': 'en-hk', 'en_sea': 'en-sea',
  'zh_hk': 'zh-hk', 'zh_tw': 'zh-tw', 'zh_cn': 'zh-cn', 'ja': 'ja',
};

function toPrismaLocale(locale: string): PrismaLocaleCode {
  const mapped = LOCALE_MAP[locale];
  if (!mapped) throw notFound('Locale');
  return mapped;
}

export async function getPublicPage(locale: string, slug: string) {
  const prisma = getPrisma();
  const prismaLocale = toPrismaLocale(locale);

  const page = await prisma.page.findUnique({
    where: { slug },
    include: {
      translations: {
        where: { locale: prismaLocale, status: 'published' },
        include: { sections: { orderBy: { sortOrder: 'asc' } } },
      },
    },
  });

  if (!page || page.isDeleted || page.translations.length === 0) {
    throw notFound('Page');
  }

  const translation = page.translations[0];

  // Get hreflang alternatives
  const allTranslations = await prisma.pageTranslation.findMany({
    where: { pageId: page.id, status: 'published' },
    select: { locale: true },
  });

  return {
    slug: page.slug,
    locale: LOCALE_REVERSE[translation.locale] || translation.locale,
    title: page.title,
    seo: {
      meta_title: translation.metaTitle || page.metaTitleDefault,
      meta_description: translation.metaDescription || page.metaDescriptionDefault,
      canonical_url: `/${locale}/${page.slug}`,
      og_title: translation.metaTitle || page.title,
      og_description: translation.metaDescription,
      og_image: translation.ogImage,
      structured_data: null,
    },
    sections: translation.sections.map(s => ({
      widget_type: s.widgetType,
      position: s.sortOrder,
      data: s.content,
    })),
    publishedAt: translation.publishedAt?.toISOString() || null,
    hreflang: allTranslations.map(t => ({
      locale: LOCALE_REVERSE[t.locale] || t.locale,
      url: `/${LOCALE_REVERSE[t.locale] || t.locale}/${page.slug}`,
    })),
  };
}

export async function listPublicPages(locale: string) {
  const prisma = getPrisma();
  const prismaLocale = toPrismaLocale(locale);

  const translations = await prisma.pageTranslation.findMany({
    where: { locale: prismaLocale, status: 'published' },
    include: { page: { select: { slug: true, title: true, pageGroup: true, isDeleted: true } } },
    orderBy: { updatedAt: 'desc' },
  });

  return {
    data: translations
      .filter(t => !t.page.isDeleted)
      .map(t => ({
        slug: t.page.slug,
        title: t.page.title,
        page_group: t.page.pageGroup,
        updatedAt: t.updatedAt.toISOString(),
      })),
  };
}

export async function getPublicNavigation(locale: string) {
  const prisma = getPrisma();
  const prismaLocale = toPrismaLocale(locale);

  const pages = await prisma.page.findMany({
    where: {
      isDeleted: false,
      translations: { some: { locale: prismaLocale, status: 'published' } },
    },
    select: { slug: true, title: true, pageGroup: true },
    orderBy: { pageGroup: 'asc' },
  });

  // Group pages into nav structure
  const groups: Record<string, Array<{ label: string; url: string }>> = {};
  for (const page of pages) {
    const group = page.pageGroup || 'other';
    if (!groups[group]) groups[group] = [];
    groups[group].push({ label: page.title, url: `/${locale}/${page.slug}` });
  }

  const header = Object.entries(groups).map(([group, links]) => ({
    label: group.charAt(0).toUpperCase() + group.slice(1),
    url: '#',
    children: links,
  }));

  const footer = Object.entries(groups).map(([group, links]) => ({
    title: group.charAt(0).toUpperCase() + group.slice(1),
    links,
  }));

  return { header, footer };
}

export async function getPreviewContent(token: string) {
  const payload = verifyPreviewToken(token);
  const prisma = getPrisma();
  const prismaLocale = toPrismaLocale(payload.locale);

  const page = await prisma.page.findUnique({
    where: { id: payload.pageId },
    include: {
      translations: {
        where: { locale: prismaLocale },
        include: { sections: { orderBy: { sortOrder: 'asc' } } },
      },
    },
  });

  if (!page || page.translations.length === 0) throw notFound('Page');

  const translation = page.translations[0];
  return {
    slug: page.slug,
    locale: LOCALE_REVERSE[translation.locale] || translation.locale,
    title: page.title,
    seo: {
      meta_title: translation.metaTitle,
      meta_description: translation.metaDescription,
      canonical_url: null,
      og_title: translation.metaTitle,
      og_description: translation.metaDescription,
      og_image: translation.ogImage,
      structured_data: null,
    },
    sections: translation.sections.map(s => ({
      widget_type: s.widgetType,
      position: s.sortOrder,
      data: s.content,
    })),
    publishedAt: null,
    hreflang: [],
  };
}

export async function getPublicCaseStudies(locale: string, filters: { industry?: string; channel?: string }) {
  // Case studies are stored as pages with page_group 'customers' or specific template
  const prisma = getPrisma();
  const prismaLocale = toPrismaLocale(locale);

  const pages = await prisma.page.findMany({
    where: {
      isDeleted: false,
      pageGroup: 'customers',
      translations: { some: { locale: prismaLocale, status: 'published' } },
    },
    include: {
      translations: {
        where: { locale: prismaLocale, status: 'published' },
        include: { sections: { orderBy: { sortOrder: 'asc' } } },
      },
    },
  });

  return {
    data: pages.map(p => ({
      slug: p.slug,
      title: p.title,
      excerpt: '',
      client_name: p.title,
      industry_tag: null,
      channel_tags: [],
      featured_image: null,
    })),
  };
}

export async function getPublicCaseStudy(locale: string, slug: string) {
  return getPublicPage(locale, slug);
}

export async function getPublicSitemap(locale: string) {
  const prisma = getPrisma();
  const prismaLocale = toPrismaLocale(locale);

  const translations = await prisma.pageTranslation.findMany({
    where: { locale: prismaLocale, status: 'published' },
    include: { page: { select: { slug: true, isDeleted: true } } },
  });

  const urls = translations
    .filter(t => !t.page.isDeleted)
    .map(t => ({
      loc: `/${locale}/${t.page.slug}`,
      lastmod: t.updatedAt.toISOString(),
    }));

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  for (const url of urls) {
    xml += `  <url>\n    <loc>${url.loc}</loc>\n    <lastmod>${url.lastmod}</lastmod>\n  </url>\n`;
  }
  xml += '</urlset>';

  return xml;
}

export async function getPublicRedirects() {
  const prisma = getPrisma();
  const redirects = await prisma.redirect.findMany({ orderBy: { createdAt: 'asc' } });
  return {
    data: redirects.map(r => ({
      from: r.fromPath,
      to: r.toPath,
      status_code: r.statusCode,
    })),
  };
}
