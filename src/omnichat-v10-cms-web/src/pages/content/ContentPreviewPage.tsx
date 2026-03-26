import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useGeneratePreview } from '@/hooks/useContent';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, ExternalLink, RefreshCw, Eye } from 'lucide-react';
import { LOCALE_LABELS } from '@/types';
import type { LocaleCode } from '@/types';

export default function ContentPreviewPage() {
  const { pageId, locale } = useParams<{ pageId: string; locale: string }>();
  const typedLocale = locale as LocaleCode;
  const generatePreview = useGeneratePreview();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!pageId || !typedLocale) return;
    const result = await generatePreview.mutateAsync({ pageId, locale: typedLocale });
    setPreviewUrl(result.preview_url);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to={`/pages/${pageId}/translations/${locale}`} aria-label="Back to editor">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-xl font-bold">Content Preview</h1>
          <p className="text-sm text-muted-foreground">
            {LOCALE_LABELS[typedLocale] ?? locale}
          </p>
        </div>
      </div>

      {!previewUrl ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Eye className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-muted-foreground mb-6">
              Generate a preview token to see how this page looks on the live site.
            </p>
            <Button onClick={handleGenerate} disabled={generatePreview.isPending}>
              {generatePreview.isPending ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4 mr-2" />
                  Generate Preview
                </>
              )}
            </Button>
            {generatePreview.isError && (
              <p className="text-sm text-destructive mt-4">
                Failed to generate preview. Please try again.
              </p>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Preview is temporary and will expire shortly.
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={handleGenerate}>
                <RefreshCw className="h-4 w-4 mr-1" />
                Refresh
              </Button>
              <Button size="sm" variant="outline" asChild>
                <a href={previewUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-1" />
                  Open in New Tab
                </a>
              </Button>
            </div>
          </div>

          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <iframe
                src={previewUrl}
                className="w-full h-[80vh] border-0"
                title="Content preview"
                sandbox="allow-scripts allow-same-origin"
              />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
