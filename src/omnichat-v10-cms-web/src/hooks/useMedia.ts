import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { mediaApi } from '@/services/api';

export function useMediaList(params?: {
  page?: number;
  limit?: number;
  mime_type?: string;
  search?: string;
}) {
  return useQuery({
    queryKey: ['media', params],
    queryFn: () => mediaApi.list(params),
  });
}

export function useMediaDetail(id: string | undefined) {
  return useQuery({
    queryKey: ['media', 'detail', id],
    queryFn: () => mediaApi.get(id!),
    enabled: !!id,
  });
}

export function useUploadMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ file, alt_text }: { file: File; alt_text: string }) =>
      mediaApi.upload(file, alt_text),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media'] });
    },
  });
}

export function useUpdateMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, alt_text }: { id: string; alt_text: string }) =>
      mediaApi.update(id, { alt_text }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['media'] });
      queryClient.invalidateQueries({ queryKey: ['media', 'detail', variables.id] });
    },
  });
}

export function useDeleteMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => mediaApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['media'] });
    },
  });
}
