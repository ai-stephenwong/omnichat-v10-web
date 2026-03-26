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
  const t = await getTranslations({ locale, namespace: 'solutions' });
  try {
    const page = await fetchPage(locale, 'solutions');
    return generatePageMetadata({ page, locale, path: 'solutions', fallbackTitle: t('title') });
  } catch {
    return generatePageMetadata({ page: null, locale, path: 'solutions', fallbackTitle: t('title') });
  }
}

export default async function SolutionsPage({ params: { locale } }: PageProps) {
  let page = null;
  try {
    page = await fetchPage(locale, 'solutions');
  } catch { /* empty */ }

  const breadcrumbJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', url: buildAbsoluteUrl(locale) },
    { name: 'Solutions', url: buildAbsoluteUrl(locale, 'solutions') },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <CMSPage page={page} locale={locale} breadcrumbs={[{ label: 'Solutions', href: `/${locale}/solutions` }]} />
    </>
  );
}
