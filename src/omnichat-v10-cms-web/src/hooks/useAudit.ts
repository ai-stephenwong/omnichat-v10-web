import { useQuery, useMutation } from '@tanstack/react-query';
import { auditApi } from '@/services/api';

export function useAuditLog(params?: {
  cursor?: string;
  limit?: number;
  action?: string;
  actor_id?: string;
  resource_type?: string;
  from?: string;
  to?: string;
}) {
  return useQuery({
    queryKey: ['audit', params],
    queryFn: () => auditApi.list(params),
  });
}

export function useAuditExport() {
  return useMutation({
    mutationFn: (params: {
      action?: string;
      actor_id?: string;
      resource_type?: string;
      from?: string;
      to?: string;
    }) => auditApi.exportCsv(params),
    onSuccess: (blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
  });
}
