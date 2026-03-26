'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface HeroBannerProps {
  data: Record<string, unknown>;
}

export function HeroBanner({ data }: HeroBannerProps) {
  const t = useTranslations('home');

  const headline = (data.headline as string) || t('heroHeadline');
  const subheadline = (data.subheadline as string) || t('heroSubheadline');
  const trustBadge = (data.trust_badge as string) || t('heroTrustBadge');
  const ctaPrimary = data.cta_primary as Record<string, string> | undefined;
  const ctaSecondary = data.cta_secondary as Record<string, string> | undefined;
  const backgroundImage = data.background_image as string | undefined;
  const backgroundVideo = data.background_video as string | undefined;

  return (
    <section
      className={cn(
        'relative flex min-h-[80vh] items-center justify-center overflow-hidden',
        'bg-gradient-to-br from-brand-primary/5 via-surface to-brand-secondary/5'
      )}
      aria-label={headline}
    >
      {backgroundVideo && (
        <video
          className="absolute inset-0 h-full w-full object-cover opacity-20"
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        >
          <source src={backgroundVideo} type="video/mp4" />
        </video>
      )}
      {backgroundImage && !backgroundVideo && (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-10"
          style={{ backgroundImage: `url(${backgroundImage})` }}
          aria-hidden="true"
        />
      )}

      <div className="container-page relative z-10 py-20 text-center">
        {trustBadge && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6 inline-block rounded-full bg-brand-primary/10 px-4 py-2 text-sm font-medium text-brand-primary"
          >
            {trustBadge}
          </motion.p>
        )}

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mx-auto max-w-4xl text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl lg:text-7xl"
        >
          {headline}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto mt-6 max-w-2xl text-lg text-foreground-muted sm:text-xl"
        >
          {subheadline}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          {ctaPrimary && (
            <a
              href={ctaPrimary.url || '/book-demo'}
              className="inline-flex items-center rounded-lg bg-brand-primary px-8 py-3.5 text-base font-semibold text-foreground-inverted shadow-lg transition-colors hover:bg-brand-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
            >
              {ctaPrimary.label || t('heroCta1')}
            </a>
          )}
          {ctaSecondary && (
            <a
              href={ctaSecondary.url || '/contact'}
              className="inline-flex items-center rounded-lg border border-border bg-surface px-8 py-3.5 text-base font-semibold text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
            >
              {ctaSecondary.label || t('heroCta2')}
            </a>
          )}
          {!ctaPrimary && !ctaSecondary && (
            <>
              <a
                href="/book-demo"
                className="inline-flex items-center rounded-lg bg-brand-primary px-8 py-3.5 text-base font-semibold text-foreground-inverted shadow-lg transition-colors hover:bg-brand-primary-dark"
              >
                {t('heroCta1')}
              </a>
              <a
                href="/contact"
                className="inline-flex items-center rounded-lg border border-border bg-surface px-8 py-3.5 text-base font-semibold text-foreground transition-colors hover:bg-surface-muted"
              >
                {t('heroCta2')}
              </a>
            </>
          )}
        </motion.div>
      </div>
    </section>
  );
}
