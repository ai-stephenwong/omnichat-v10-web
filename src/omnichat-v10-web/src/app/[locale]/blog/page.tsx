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
  const t = await getTranslations({ locale, namespace: 'blog' });
  try {
    const page = await fetchPage(locale, 'blog');
    return generatePageMetadata({ page, locale, path: 'blog', fallbackTitle: t('title') });
  } catch {
    return generatePageMetadata({ page: null, locale, path: 'blog', fallbackTitle: t('title') });
  }
}

export default async function BlogPage({ params: { locale } }: PageProps) {
  let page = null;
  try {
    page = await fetchPage(locale, 'blog');
  } catch { /* empty */ }

  const breadcrumbJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', url: buildAbsoluteUrl(locale) },
    { name: 'Blog', url: buildAbsoluteUrl(locale, 'blog') },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <CMSPage page={page} locale={locale} breadcrumbs={[{ label: 'Blog', href: `/${locale}/blog` }]} />
    </>
  );
}
