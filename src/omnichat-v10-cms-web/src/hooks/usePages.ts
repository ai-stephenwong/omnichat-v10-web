import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { contentApi } from '@/services/api';
import type { ContentStatus, LocaleCode } from '@/types';

export function usePageList(params?: {
  page?: number;
  limit?: number;
  status?: ContentStatus;
  page_group?: string;
  locale?: LocaleCode;
  search?: string;
}) {
  return useQuery({
    queryKey: ['pages', params],
    queryFn: () => contentApi.listPages(params),
  });
}

export function usePageDetail(pageId: string | undefined) {
  return useQuery({
    queryKey: ['page', pageId],
    queryFn: () => contentApi.getPage(pageId!),
    enabled: !!pageId,
  });
}

export function useCreatePage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { title: string; slug: string; page_group: string; template?: string }) =>
      contentApi.createPage(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pages'] });
    },
  });
}

export function useUpdatePage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { title?: string; slug?: string; page_group?: string } }) =>
      contentApi.updatePage(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['pages'] });
      queryClient.invalidateQueries({ queryKey: ['page', variables.id] });
    },
  });
}

export function useDeletePage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => contentApi.deletePage(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pages'] });
    },
  });
}
