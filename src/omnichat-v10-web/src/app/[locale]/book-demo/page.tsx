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
  const t = await getTranslations({ locale, namespace: 'bookDemo' });
  try {
    const page = await fetchPage(locale, 'book-demo');
    return generatePageMetadata({ page, locale, path: 'book-demo', fallbackTitle: t('title') });
  } catch {
    return generatePageMetadata({ page: null, locale, path: 'book-demo', fallbackTitle: t('title') });
  }
}

export default async function BookDemoPage({ params: { locale } }: PageProps) {
  let page = null;
  try {
    page = await fetchPage(locale, 'book-demo');
  } catch { /* empty */ }

  const breadcrumbJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', url: buildAbsoluteUrl(locale) },
    { name: 'Book a Demo', url: buildAbsoluteUrl(locale, 'book-demo') },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <CMSPage page={page} locale={locale} breadcrumbs={[{ label: 'Book a Demo', href: `/${locale}/book-demo` }]} />
    </>
  );
}
