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
  const t = await getTranslations({ locale, namespace: 'resources' });
  try {
    const page = await fetchPage(locale, 'resources');
    return generatePageMetadata({ page, locale, path: 'resources', fallbackTitle: t('title') });
  } catch {
    return generatePageMetadata({ page: null, locale, path: 'resources', fallbackTitle: t('title') });
  }
}

export default async function ResourcesPage({ params: { locale } }: PageProps) {
  let page = null;
  try {
    page = await fetchPage(locale, 'resources');
  } catch { /* empty */ }

  const breadcrumbJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', url: buildAbsoluteUrl(locale) },
    { name: 'Resources', url: buildAbsoluteUrl(locale, 'resources') },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <CMSPage page={page} locale={locale} breadcrumbs={[{ label: 'Resources', href: `/${locale}/resources` }]} />
    </>
  );
}
