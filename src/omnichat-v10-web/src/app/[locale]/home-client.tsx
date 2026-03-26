'use client';

import type { PublicPageResponse } from '@/lib/api/client';
import { WidgetRenderer } from '@/lib/widget-renderer';

interface HomePageClientProps {
  page: PublicPageResponse | null;
  locale: string;
}

export function HomePageClient({ page }: HomePageClientProps) {
  if (!page || !page.sections || page.sections.length === 0) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-foreground-muted">Content is being prepared. Please check back soon.</p>
      </div>
    );
  }

  return <WidgetRenderer sections={page.sections} />;
}
