'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchCaseStudies } from '@/services/public.service';
import type { CaseStudyListResponse } from '@/lib/api/client';

export function useCaseStudies(
  locale: string,
  filters?: { industry?: string; channel?: string }
) {
  return useQuery<CaseStudyListResponse>({
    queryKey: ['case-studies', locale, filters],
    queryFn: () => fetchCaseStudies(locale, filters),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
