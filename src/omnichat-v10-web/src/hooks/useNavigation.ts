'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchNavigation } from '@/services/public.service';
import type { NavigationResponse } from '@/lib/api/client';

export function useNavigation(locale: string) {
  return useQuery<NavigationResponse>({
    queryKey: ['navigation', locale],
    queryFn: () => fetchNavigation(locale),
    staleTime: 10 * 60 * 1000, // 10 minutes
    retry: 1,
  });
}
