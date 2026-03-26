import { locales, localeToHreflang, type Locale } from '@/lib/i18n';
import { buildAbsoluteUrl } from '@/lib/utils';

interface SEOHeadProps {
  locale: string;
  path?: string;
}

/**
 * Renders hreflang alternate links for all locales.
 * Used within Next.js page metadata or as a component in head.
 */
export function SEOHead({ locale, path = '' }: SEOHeadProps) {
  return (
    <>
      {locales.map((loc) => (
        <link
          key={loc}
          rel="alternate"
          hrefLang={localeToHreflang[loc as Locale]}
          href={buildAbsoluteUrl(loc, path)}
        />
      ))}
      <link rel="alternate" hrefLang="x-default" href={buildAbsoluteUrl('en', path)} />
      <link rel="canonical" href={buildAbsoluteUrl(locale, path)} />
    </>
  );
}
