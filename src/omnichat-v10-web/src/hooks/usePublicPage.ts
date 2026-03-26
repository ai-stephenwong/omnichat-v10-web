'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchPage } from '@/services/public.service';
import type { PublicPageResponse } from '@/lib/api/client';

export function usePublicPage(locale: string, slug: string) {
  return useQuery<PublicPageResponse>({
    queryKey: ['public-page', locale, slug],
    queryFn: () => fetchPage(locale, slug),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
  });
}
