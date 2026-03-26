'use client';

import type { PublicPageResponse } from '@/lib/api/client';
import { WidgetRenderer } from '@/lib/widget-renderer';
import { BreadcrumbNav } from './BreadcrumbNav';

interface CMSPageProps {
  page: PublicPageResponse | null;
  locale: string;
  breadcrumbs?: Array<{ label: string; href?: string }>;
}

export function CMSPage({ page, breadcrumbs }: CMSPageProps) {
  return (
    <>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <BreadcrumbNav items={breadcrumbs} />
      )}
      {page && page.sections && page.sections.length > 0 ? (
        <WidgetRenderer sections={page.sections} />
      ) : (
        <div className="flex min-h-[40vh] items-center justify-center">
          <p className="text-foreground-muted">Content is being prepared. Please check back soon.</p>
        </div>
      )}
    </>
  );
}
