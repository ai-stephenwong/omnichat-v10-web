'use client';

import { useTranslations } from 'next-intl';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PricingTier {
  name: string;
  price: string;
  description?: string;
  features: string[];
  cta_label?: string;
  cta_url?: string;
  highlighted?: boolean;
}

interface PricingTableProps {
  data: Record<string, unknown>;
}

export function PricingTable({ data }: PricingTableProps) {
  const t = useTranslations('pricing');
  const title = (data.title as string) || t('title');
  const subtitle = (data.subtitle as string) || t('subtitle');
  const tiers = (data.tiers as PricingTier[]) || [];

  if (tiers.length === 0) return null;

  return (
    <section className="section-padding bg-surface" aria-labelledby="pricing-title">
      <div className="container-page">
        <div className="mb-12 text-center">
          <h2 id="pricing-title" className="text-3xl font-bold text-foreground sm:text-4xl">{title}</h2>
          {subtitle && <p className="mt-4 text-lg text-foreground-muted">{subtitle}</p>}
        </div>

        <div className={cn(
          'grid gap-8',
          tiers.length === 2 && 'sm:grid-cols-2 max-w-3xl mx-auto',
          tiers.length === 3 && 'sm:grid-cols-2 lg:grid-cols-3',
          tiers.length >= 4 && 'sm:grid-cols-2 lg:grid-cols-4'
        )}>
          {tiers.map((tier, index) => (
            <div
              key={index}
              className={cn(
                'relative flex flex-col rounded-xl border p-8 shadow-card',
                tier.highlighted
                  ? 'border-brand-primary shadow-elevated ring-2 ring-brand-primary'
                  : 'border-border bg-surface'
              )}
            >
              {tier.highlighted && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-primary px-4 py-1 text-xs font-semibold text-foreground-inverted">
                  {t('popular')}
                </span>
              )}
              <h3 className="text-xl font-bold text-foreground">{tier.name}</h3>
              <div className="mt-4">
                <span className="text-4xl font-bold text-foreground">{tier.price}</span>
                {tier.price !== 'Custom' && (
                  <span className="text-foreground-muted">{t('perMonth')}</span>
                )}
              </div>
              {tier.description && (
                <p className="mt-2 text-sm text-foreground-muted">{tier.description}</p>
              )}
              <ul className="mt-6 flex-1 space-y-3" role="list">
                {tier.features.map((feature, fi) => (
                  <li key={fi} className="flex items-start gap-3 text-sm text-foreground">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
              <a
                href={tier.cta_url || '/book-demo'}
                className={cn(
                  'mt-8 block rounded-lg py-3 text-center text-sm font-semibold transition-colors',
                  tier.highlighted
                    ? 'bg-brand-primary text-foreground-inverted hover:bg-brand-primary-dark'
                    : 'border border-border bg-surface text-foreground hover:bg-surface-muted'
                )}
              >
                {tier.cta_label || (tier.price === 'Custom' ? t('contactSales') : t('getStarted'))}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
