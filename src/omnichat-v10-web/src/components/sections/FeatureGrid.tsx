'use client';

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';

interface FeatureItem {
  icon?: string;
  title: string;
  description: string;
  url?: string;
}

interface FeatureGridProps {
  data: Record<string, unknown>;
}

export function FeatureGrid({ data }: FeatureGridProps) {
  const t = useTranslations('common');
  const title = data.title as string | undefined;
  const subtitle = data.subtitle as string | undefined;
  const features = (data.features as FeatureItem[]) || [];

  return (
    <section className="section-padding bg-surface" aria-labelledby={title ? 'feature-grid-title' : undefined}>
      <div className="container-page">
        {title && (
          <div className="mb-12 text-center">
            <h2 id="feature-grid-title" className="text-3xl font-bold text-foreground sm:text-4xl">
              {title}
            </h2>
            {subtitle && <p className="mt-4 text-lg text-foreground-muted">{subtitle}</p>}
          </div>
        )}

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="rounded-xl border border-border bg-surface-elevated p-6 shadow-card transition-shadow hover:shadow-elevated"
            >
              {feature.icon && (
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-brand-primary/10 text-2xl" aria-hidden="true">
                  {feature.icon}
                </div>
              )}
              <h3 className="text-lg font-semibold text-foreground">{feature.title}</h3>
              <p className="mt-2 text-sm text-foreground-muted">{feature.description}</p>
              {feature.url && (
                <a
                  href={feature.url}
                  className="mt-4 inline-block text-sm font-medium text-brand-primary hover:text-brand-primary-dark"
                >
                  {t('learnMore')} &rarr;
                </a>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
