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
    const page = await fetchPage(locale, `solutions/${slug}`);
    return generatePageMetadata({ page, locale, path: `solutions/${slug}` });
  } catch {
    return generatePageMetadata({ page: null, locale, path: `solutions/${slug}`, fallbackTitle: 'Solution' });
  }
}

export default async function SolutionDetailPage({ params: { locale, slug } }: PageProps) {
  let page = null;
  try {
    page = await fetchPage(locale, `solutions/${slug}`);
  } catch { /* empty */ }

  const title = page?.title || slug;
  const breadcrumbJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', url: buildAbsoluteUrl(locale) },
    { name: 'Solutions', url: buildAbsoluteUrl(locale, 'solutions') },
    { name: title, url: buildAbsoluteUrl(locale, `solutions/${slug}`) },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <CMSPage
        page={page}
        locale={locale}
        breadcrumbs={[
          { label: 'Solutions', href: `/${locale}/solutions` },
          { label: title },
        ]}
      />
    </>
  );
}
