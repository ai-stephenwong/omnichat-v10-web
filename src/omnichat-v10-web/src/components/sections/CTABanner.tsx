'use client';

import { useTranslations } from 'next-intl';

interface CTABannerProps {
  data: Record<string, unknown>;
}

export function CTABanner({ data }: CTABannerProps) {
  const t = useTranslations('home');
  const headline = (data.headline as string) || t('finalCtaHeadline');
  const ctaPrimary = data.cta_primary as Record<string, string> | undefined;
  const ctaSecondary = data.cta_secondary as Record<string, string> | undefined;
  const bgColor = data.bg_color as string | undefined;

  return (
    <section
      className="section-padding bg-gradient-to-r from-brand-primary to-brand-secondary"
      style={bgColor ? { background: bgColor } : undefined}
      aria-label={headline}
    >
      <div className="container-page text-center">
        <h2 className="text-3xl font-bold text-foreground-inverted sm:text-4xl lg:text-5xl">
          {headline}
        </h2>
        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <a
            href={ctaPrimary?.url || '/book-demo'}
            className="inline-flex items-center rounded-lg bg-surface px-8 py-3.5 text-base font-semibold text-brand-primary shadow-lg transition-colors hover:bg-surface-muted"
          >
            {ctaPrimary?.label || t('finalCtaCta1')}
          </a>
          <a
            href={ctaSecondary?.url || '/contact'}
            className="inline-flex items-center rounded-lg border-2 border-white px-8 py-3.5 text-base font-semibold text-foreground-inverted transition-colors hover:bg-white/10"
          >
            {ctaSecondary?.label || t('finalCtaCta2')}
          </a>
        </div>
      </div>
    </section>
  );
}
