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
  const t = await getTranslations({ locale, namespace: 'media' });
  try {
    const page = await fetchPage(locale, 'media-centre');
    return generatePageMetadata({ page, locale, path: 'media-centre', fallbackTitle: t('title') });
  } catch {
    return generatePageMetadata({ page: null, locale, path: 'media-centre', fallbackTitle: t('title') });
  }
}

export default async function MediaCentrePage({ params: { locale } }: PageProps) {
  let page = null;
  try {
    page = await fetchPage(locale, 'media-centre');
  } catch { /* empty */ }

  const breadcrumbJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', url: buildAbsoluteUrl(locale) },
    { name: 'Media Centre', url: buildAbsoluteUrl(locale, 'media-centre') },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <CMSPage page={page} locale={locale} breadcrumbs={[{ label: 'Media Centre', href: `/${locale}/media-centre` }]} />
    </>
  );
}
