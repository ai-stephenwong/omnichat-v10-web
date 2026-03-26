import type { Metadata } from 'next';
import { fetchPage } from '@/services/public.service';
import { generatePageMetadata, generateBreadcrumbJsonLd } from '@/utils/seo';
import { buildAbsoluteUrl } from '@/lib/utils';
import { CMSPage } from '@/components/common/CMSPage';

interface PageProps {
  params: { locale: string; slug: string };
}

export async function generateMetadata({ params: { locale, slug } }: PageProps): Promise<Metadata> {
  try {
    const page = await fetchPage(locale, `legal/${slug}`);
    return generatePageMetadata({ page, locale, path: `legal/${slug}` });
  } catch {
    return generatePageMetadata({ page: null, locale, path: `legal/${slug}`, fallbackTitle: 'Legal' });
  }
}

export default async function LegalDetailPage({ params: { locale, slug } }: PageProps) {
  let page = null;
  try {
    page = await fetchPage(locale, `legal/${slug}`);
  } catch { /* empty */ }

  const title = page?.title || slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const breadcrumbJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', url: buildAbsoluteUrl(locale) },
    { name: 'Legal', url: buildAbsoluteUrl(locale, 'legal') },
    { name: title, url: buildAbsoluteUrl(locale, `legal/${slug}`) },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <CMSPage
        page={page}
        locale={locale}
        breadcrumbs={[
          { label: 'Legal', href: `/${locale}/legal` },
          { label: title },
        ]}
      />
    </>
  );
}
