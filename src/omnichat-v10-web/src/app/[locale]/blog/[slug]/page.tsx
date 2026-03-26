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
    const page = await fetchPage(locale, `blog/${slug}`);
    return generatePageMetadata({ page, locale, path: `blog/${slug}` });
  } catch {
    return generatePageMetadata({ page: null, locale, path: `blog/${slug}`, fallbackTitle: 'Blog' });
  }
}

export default async function BlogPostPage({ params: { locale, slug } }: PageProps) {
  let page = null;
  try {
    page = await fetchPage(locale, `blog/${slug}`);
  } catch { /* empty */ }

  const title = page?.title || slug;
  const breadcrumbJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', url: buildAbsoluteUrl(locale) },
    { name: 'Blog', url: buildAbsoluteUrl(locale, 'blog') },
    { name: title, url: buildAbsoluteUrl(locale, `blog/${slug}`) },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <CMSPage
        page={page}
        locale={locale}
        breadcrumbs={[
          { label: 'Blog', href: `/${locale}/blog` },
          { label: title },
        ]}
      />
    </>
  );
}
