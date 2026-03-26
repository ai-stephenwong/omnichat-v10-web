import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchCaseStudy } from '@/services/public.service';
import { generatePageMetadata, generateBreadcrumbJsonLd } from '@/utils/seo';
import { buildAbsoluteUrl } from '@/lib/utils';
import { CMSPage } from '@/components/common/CMSPage';

interface PageProps {
  params: { locale: string; slug: string };
}

export async function generateMetadata({ params: { locale, slug } }: PageProps): Promise<Metadata> {
  try {
    const cs = await fetchCaseStudy(locale, slug);
    return generatePageMetadata({
      page: { slug, locale, title: cs.title, seo: cs.seo, sections: cs.sections },
      locale,
      path: `case-studies/${slug}`,
    });
  } catch {
    return generatePageMetadata({ page: null, locale, path: `case-studies/${slug}`, fallbackTitle: 'Case Study' });
  }
}

export default async function CaseStudyDetailPage({ params: { locale, slug } }: PageProps) {
  let cs = null;
  try {
    cs = await fetchCaseStudy(locale, slug);
  } catch {
    notFound();
  }

  if (!cs) notFound();

  const breadcrumbJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', url: buildAbsoluteUrl(locale) },
    { name: 'Case Studies', url: buildAbsoluteUrl(locale, 'case-studies') },
    { name: cs.title, url: buildAbsoluteUrl(locale, `case-studies/${slug}`) },
  ]);

  const page = {
    slug,
    locale,
    title: cs.title,
    seo: cs.seo,
    sections: cs.sections,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <CMSPage
        page={page}
        locale={locale}
        breadcrumbs={[
          { label: 'Case Studies', href: `/${locale}/case-studies` },
          { label: cs.title },
        ]}
      />
    </>
  );
}
