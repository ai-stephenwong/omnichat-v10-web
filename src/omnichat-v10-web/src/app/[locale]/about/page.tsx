import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { fetchPage } from '@/services/public.service';
import { generatePageMetadata, generateBreadcrumbJsonLd } from '@/utils/seo';
import { buildAbsoluteUrl } from '@/lib/utils';
import { CMSPage } from '@/components/common/CMSPage';

interface PageProps {
  params: { locale: string };
}

export async function generateMetadata({ params: { locale } }: PageProps): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'about' });
  try {
    const page = await fetchPage(locale, 'about');
    return generatePageMetadata({ page, locale, path: 'about', fallbackTitle: t('title') });
  } catch {
    return generatePageMetadata({ page: null, locale, path: 'about', fallbackTitle: t('title') });
  }
}

export default async function AboutPage({ params: { locale } }: PageProps) {
  let page = null;
  try {
    page = await fetchPage(locale, 'about');
  } catch { /* empty */ }

  const breadcrumbJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', url: buildAbsoluteUrl(locale) },
    { name: 'About', url: buildAbsoluteUrl(locale, 'about') },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <CMSPage page={page} locale={locale} breadcrumbs={[{ label: 'About', href: `/${locale}/about` }]} />
    </>
  );
}
