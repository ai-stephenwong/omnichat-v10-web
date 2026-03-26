import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { fetchPage } from '@/services/public.service';
import { generatePageMetadata, generateOrganizationJsonLd } from '@/utils/seo';
import { HomePageClient } from './home-client';

interface HomePageProps {
  params: { locale: string };
}

export async function generateMetadata({ params: { locale } }: HomePageProps): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'metadata' });
  try {
    const page = await fetchPage(locale, 'home');
    return generatePageMetadata({
      page,
      locale,
      fallbackTitle: t('defaultTitle'),
      fallbackDescription: t('defaultDescription'),
    });
  } catch {
    return generatePageMetadata({
      page: null,
      locale,
      fallbackTitle: t('defaultTitle'),
      fallbackDescription: t('defaultDescription'),
    });
  }
}

export default async function HomePage({ params: { locale } }: HomePageProps) {
  let page = null;
  try {
    page = await fetchPage(locale, 'home');
  } catch {
    // Render with empty sections; the client will show fallback UI
  }

  const orgJsonLd = generateOrganizationJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <HomePageClient page={page} locale={locale} />
    </>
  );
}
