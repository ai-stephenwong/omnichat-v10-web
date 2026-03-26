import { useParams, Link } from 'react-router-dom';
import { useVersionHistory } from '@/hooks/useContent';
import { useContentWorkflow } from '@/hooks/useContentWorkflow';
import { usePermissions } from '@/hooks/usePermissions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, RotateCcw, Clock } from 'lucide-react';
import { formatDateTime } from '@/utils/formatters';
import { LOCALE_LABELS } from '@/types';
import type { LocaleCode } from '@/types';

export default function VersionHistoryPage() {
  const { pageId, locale } = useParams<{ pageId: string; locale: string }>();
  const typedLocale = locale as LocaleCode;
  const { data, isLoading } = useVersionHistory(pageId, typedLocale);
  const workflow = useContentWorkflow(pageId ?? '', typedLocale);
  const permissions = usePermissions();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  const versions = data?.data ?? [];

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to={`/pages/${pageId}/translations/${locale}`} aria-label="Back to editor">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-xl font-bold">Version History</h1>
          <p className="text-sm text-muted-foreground">
            {LOCALE_LABELS[typedLocale] ?? locale}
          </p>
        </div>
      </div>

      {versions.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Clock className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No published versions yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {versions.map((version, index) => (
            <Card key={version.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Badge variant="outline">v{version.version}</Badge>
                    {index === 0 && (
                      <Badge className="bg-emerald-100 text-emerald-700">Latest</Badge>
                    )}
                  </CardTitle>
                  {permissions.canRollback && index > 0 && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => workflow.rollback.mutate(version.id)}
                      disabled={workflow.isActioning}
                    >
                      <RotateCcw className="h-3 w-3 mr-1" />
                      Rollback
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>Published by {version.publishedBy.name}</span>
                  <span>{formatDateTime(version.publishedAt)}</span>
                </div>
                {version.snapshot && (
                  <details className="mt-3">
                    <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground">
                      View snapshot data
                    </summary>
                    <pre className="mt-2 rounded bg-muted p-3 text-xs overflow-auto max-h-64">
                      {JSON.stringify(version.snapshot, null, 2)}
                    </pre>
                  </details>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
