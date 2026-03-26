import { useMutation, useQueryClient } from '@tanstack/react-query';
import { contentApi } from '@/services/api';
import type { LocaleCode } from '@/types';

/**
 * Content workflow state machine transitions.
 * Wraps all workflow API calls with React Query mutations and cache invalidation.
 */
export function useContentWorkflow(pageId: string, locale: LocaleCode) {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['translation', pageId, locale] });
    queryClient.invalidateQueries({ queryKey: ['page', pageId] });
    queryClient.invalidateQueries({ queryKey: ['pages'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['approvals'] });
  };

  const submitMutation = useMutation({
    mutationFn: () => contentApi.submitTranslation(pageId, locale),
    onSuccess: invalidate,
  });

  const approveMutation = useMutation({
    mutationFn: () => contentApi.approveTranslation(pageId, locale),
    onSuccess: invalidate,
  });

  const rejectMutation = useMutation({
    mutationFn: (comment: string) => contentApi.rejectTranslation(pageId, locale, comment),
    onSuccess: invalidate,
  });

  const publishMutation = useMutation({
    mutationFn: () => contentApi.publishTranslation(pageId, locale),
    onSuccess: invalidate,
  });

  const unpublishMutation = useMutation({
    mutationFn: () => contentApi.unpublishTranslation(pageId, locale),
    onSuccess: invalidate,
  });

  const scheduleMutation = useMutation({
    mutationFn: (data: { action_type: string; scheduled_at: string }) =>
      contentApi.scheduleTranslation(pageId, locale, data),
    onSuccess: invalidate,
  });

  const rollbackMutation = useMutation({
    mutationFn: (versionId: string) => contentApi.rollback(pageId, locale, versionId),
    onSuccess: invalidate,
  });

  const copyFromLocaleMutation = useMutation({
    mutationFn: (sourceLocale: LocaleCode) => contentApi.copyFromLocale(pageId, locale, sourceLocale),
    onSuccess: invalidate,
  });

  return {
    submit: submitMutation,
    approve: approveMutation,
    reject: rejectMutation,
    publish: publishMutation,
    unpublish: unpublishMutation,
    schedule: scheduleMutation,
    rollback: rollbackMutation,
    copyFromLocale: copyFromLocaleMutation,
    isActioning:
      submitMutation.isPending ||
      approveMutation.isPending ||
      rejectMutation.isPending ||
      publishMutation.isPending ||
      unpublishMutation.isPending ||
      scheduleMutation.isPending ||
      rollbackMutation.isPending,
  };
}
