import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { contentApi } from '@/services/api';
import type { LocaleCode } from '@/types';

export function useTranslation(pageId: string | undefined, locale: LocaleCode | undefined) {
  return useQuery({
    queryKey: ['translation', pageId, locale],
    queryFn: () => contentApi.getTranslation(pageId!, locale!),
    enabled: !!pageId && !!locale,
  });
}

export function useUpdateTranslation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      pageId,
      locale,
      data,
    }: {
      pageId: string;
      locale: LocaleCode;
      data: {
        meta_title?: string;
        meta_description?: string;
        sections?: Array<{ id: string; fields: Array<{ field_id: string; value: string | null }> }>;
      };
    }) => contentApi.updateTranslation(pageId, locale, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['translation', variables.pageId, variables.locale] });
      queryClient.invalidateQueries({ queryKey: ['page', variables.pageId] });
    },
  });
}

export function useAddSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      pageId,
      locale,
      data,
    }: {
      pageId: string;
      locale: LocaleCode;
      data: { widget_type: string; position: number };
    }) => contentApi.addSection(pageId, locale, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['translation', variables.pageId, variables.locale] });
    },
  });
}

export function useDeleteSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      pageId,
      locale,
      sectionId,
    }: {
      pageId: string;
      locale: LocaleCode;
      sectionId: string;
    }) => contentApi.deleteSection(pageId, locale, sectionId),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['translation', variables.pageId, variables.locale] });
    },
  });
}

export function useReorderSections() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      pageId,
      locale,
      sectionIds,
    }: {
      pageId: string;
      locale: LocaleCode;
      sectionIds: string[];
    }) => contentApi.reorderSections(pageId, locale, sectionIds),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['translation', variables.pageId, variables.locale] });
    },
  });
}

export function useVersionHistory(pageId: string | undefined, locale: LocaleCode | undefined) {
  return useQuery({
    queryKey: ['versions', pageId, locale],
    queryFn: () => contentApi.listVersions(pageId!, locale!),
    enabled: !!pageId && !!locale,
  });
}

export function useGeneratePreview() {
  return useMutation({
    mutationFn: ({ pageId, locale }: { pageId: string; locale: LocaleCode }) =>
      contentApi.generatePreview(pageId, locale),
  });
}

export function useBatchOperation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: contentApi.batchOperation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pages'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
