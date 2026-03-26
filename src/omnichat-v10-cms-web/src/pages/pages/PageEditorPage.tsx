import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { usePageDetail, useUpdatePage } from '@/hooks/usePages';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Globe, Save } from 'lucide-react';
import { formatDate, formatPercentage } from '@/utils/formatters';
import { LOCALE_LABELS, STATUS_COLORS } from '@/types';
import type { LocaleCode } from '@/types';

export default function PageEditorPage() {
  const { pageId } = useParams<{ pageId: string }>();
  const navigate = useNavigate();
  const { data, isLoading } = usePageDetail(pageId);
  const updatePage = useUpdatePage();

  const [editTitle, setEditTitle] = useState<string | null>(null);
  const [editSlug, setEditSlug] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Page not found.</p>
        <Button asChild variant="link" className="mt-4">
          <Link to="/pages">Back to pages</Link>
        </Button>
      </div>
    );
  }

  const { page, translations } = data;

  const handleSaveMetadata = async () => {
    if (!pageId) return;
    await updatePage.mutateAsync({
      id: pageId,
      data: {
        title: editTitle ?? page.title,
        slug: editSlug ?? page.slug,
      },
    });
    setEditTitle(null);
    setEditSlug(null);
  };

  const isEditingMeta = editTitle !== null || editSlug !== null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/pages" aria-label="Back to pages">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{page.title}</h1>
          <p className="text-sm text-muted-foreground">/{page.slug}</p>
        </div>
      </div>

      <Tabs defaultValue="translations">
        <TabsList>
          <TabsTrigger value="translations">Translations</TabsTrigger>
          <TabsTrigger value="settings">Page Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="translations" className="space-y-4 mt-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(Object.keys(LOCALE_LABELS) as LocaleCode[]).map((locale) => {
              const trans = translations.find((t) => t.locale === locale);
              return (
                <Card key={locale} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Globe className="h-4 w-4" />
                        {LOCALE_LABELS[locale]}
                      </CardTitle>
                      {trans && (
                        <Badge className={STATUS_COLORS[trans.status]} variant="outline">
                          {trans.status}
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {trans ? (
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between text-xs text-muted-foreground mb-1">
                            <span>Progress</span>
                            <span>{formatPercentage(trans.progress)}</span>
                          </div>
                          <div className="h-2 rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full rounded-full bg-primary transition-all"
                              style={{ width: `${Math.min(trans.progress, 100)}%` }}
                            />
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Updated: {formatDate(trans.updatedAt)}
                          {trans.isStale && (
                            <Badge variant="outline" className="ml-2 text-amber-600 border-amber-300">
                              Stale
                            </Badge>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="flex-1"
                            onClick={() => navigate(`/pages/${pageId}/translations/${locale}`)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/pages/${pageId}/translations/${locale}/versions`)}
                          >
                            History
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <p className="text-sm text-muted-foreground">Not started</p>
                        <Button
                          size="sm"
                          variant="outline"
                          className="w-full"
                          onClick={() => navigate(`/pages/${pageId}/translations/${locale}`)}
                        >
                          Start Translation
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="settings" className="mt-4">
          <Card className="max-w-xl">
            <CardHeader>
              <CardTitle>Page Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="editTitle">Title</Label>
                <Input
                  id="editTitle"
                  value={editTitle ?? page.title}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editSlug">Slug</Label>
                <Input
                  id="editSlug"
                  value={editSlug ?? page.slug}
                  onChange={(e) => setEditSlug(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Page Group</Label>
                <p className="text-sm">{page.page_group}</p>
              </div>
              <div className="space-y-2">
                <Label>Created</Label>
                <p className="text-sm text-muted-foreground">{formatDate(page.createdAt)}</p>
              </div>

              {isEditingMeta && (
                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setEditTitle(null);
                      setEditSlug(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleSaveMetadata} disabled={updatePage.isPending}>
                    <Save className="h-4 w-4 mr-2" />
                    {updatePage.isPending ? 'Saving...' : 'Save'}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
