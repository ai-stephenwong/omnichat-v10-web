'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useCaseStudies } from '@/hooks/useCaseStudies';
import { BreadcrumbNav } from '@/components/common/BreadcrumbNav';
import type { CaseStudyListResponse } from '@/lib/api/client';

interface CaseStudiesListClientProps {
  initialData: CaseStudyListResponse | null;
  locale: string;
}

export function CaseStudiesListClient({ initialData, locale }: CaseStudiesListClientProps) {
  const t = useTranslations('caseStudies');
  const [industryFilter, setIndustryFilter] = useState<string>('');
  const [channelFilter, setChannelFilter] = useState<string>('');

  const { data } = useCaseStudies(locale, {
    industry: industryFilter || undefined,
    channel: channelFilter || undefined,
  });

  const studies = data?.data ?? initialData?.data ?? [];

  // Collect unique filter values from data
  const industries = Array.from(new Set(studies.map((s) => s.industry_tag).filter(Boolean))) as string[];
  const channels = Array.from(new Set(studies.flatMap((s) => s.channel_tags || [])));

  return (
    <>
      <BreadcrumbNav items={[{ label: t('title'), href: `/${locale}/case-studies` }]} />
      <section className="section-padding bg-surface">
        <div className="container-page">
          <div className="mb-12 text-center">
            <h1 className="text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">{t('title')}</h1>
            <p className="mt-4 text-lg text-foreground-muted">{t('subtitle')}</p>
          </div>

          {/* Filters */}
          <div className="mb-8 flex flex-wrap items-center justify-center gap-4">
            <select
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
              className="rounded-lg border border-border bg-surface px-4 py-2 text-sm text-foreground"
              aria-label={t('filterIndustry')}
            >
              <option value="">{t('allIndustries')}</option>
              {industries.map((ind) => (
                <option key={ind} value={ind}>{ind}</option>
              ))}
            </select>
            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
              className="rounded-lg border border-border bg-surface px-4 py-2 text-sm text-foreground"
              aria-label={t('filterChannel')}
            >
              <option value="">{t('allChannels')}</option>
              {channels.map((ch) => (
                <option key={ch} value={ch}>{ch}</option>
              ))}
            </select>
          </div>

          {/* Grid */}
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {studies.map((study) => (
              <Link
                key={study.slug}
                href={`/${locale}/case-studies/${study.slug}`}
                className="group overflow-hidden rounded-xl border border-border bg-surface-elevated shadow-card transition-shadow hover:shadow-elevated"
              >
                {study.featured_image && (
                  <div className="aspect-[16/9] overflow-hidden">
                    <img
                      src={study.featured_image}
                      alt={study.title}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                )}
                <div className="p-6">
                  {study.industry_tag && (
                    <span className="mb-2 inline-block rounded-full bg-brand-primary/10 px-3 py-1 text-xs font-medium text-brand-primary">
                      {study.industry_tag}
                    </span>
                  )}
                  <h2 className="text-lg font-semibold text-foreground group-hover:text-brand-primary">{study.title}</h2>
                  <p className="mt-1 text-sm text-foreground-muted">{study.client_name}</p>
                  <p className="mt-2 text-sm text-foreground-muted line-clamp-2">{study.excerpt}</p>
                  <span className="mt-4 inline-block text-sm font-medium text-brand-primary">
                    {t('readCaseStudy')} &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {studies.length === 0 && (
            <p className="text-center text-foreground-muted">No case studies found.</p>
          )}
        </div>
      </section>
    </>
  );
}
