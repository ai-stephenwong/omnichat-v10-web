import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { fetchCaseStudies } from '@/services/public.service';
import { generatePageMetadata, generateBreadcrumbJsonLd } from '@/utils/seo';
import { buildAbsoluteUrl } from '@/lib/utils';
import { CaseStudiesListClient } from './case-studies-client';

interface PageProps {
  params: { locale: string };
}

export async function generateMetadata({ params: { locale } }: PageProps): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'caseStudies' });
  return generatePageMetadata({ page: null, locale, path: 'case-studies', fallbackTitle: t('title'), fallbackDescription: t('subtitle') });
}

export default async function CaseStudiesPage({ params: { locale } }: PageProps) {
  let caseStudies = null;
  try {
    caseStudies = await fetchCaseStudies(locale);
  } catch { /* empty */ }

  const breadcrumbJsonLd = generateBreadcrumbJsonLd([
    { name: 'Home', url: buildAbsoluteUrl(locale) },
    { name: 'Case Studies', url: buildAbsoluteUrl(locale, 'case-studies') },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <CaseStudiesListClient initialData={caseStudies} locale={locale} />
    </>
  );
}
