import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCreatePage } from '@/hooks/usePages';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft } from 'lucide-react';
import { ApiClientError } from '@/services/api/client';

const PAGE_GROUPS = [
  'main',
  'product',
  'solutions',
  'resources',
  'company',
  'legal',
  'blog',
  'landing',
];

export default function PageCreatePage() {
  const navigate = useNavigate();
  const createPage = useCreatePage();

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [pageGroup, setPageGroup] = useState('main');
  const [template, setTemplate] = useState('');

  const generateSlug = (t: string) =>
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!slug || slug === generateSlug(title)) {
      setSlug(generateSlug(value));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await createPage.mutateAsync({
      title,
      slug,
      page_group: pageGroup,
      template: template || undefined,
    });
    navigate(`/pages/${result.page.id}`);
  };

  const errorMessage =
    createPage.error instanceof ApiClientError
      ? createPage.error.message
      : createPage.error
        ? 'Failed to create page.'
        : null;

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/pages" aria-label="Back to pages">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold">Create New Page</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Page Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Enter page title"
                required
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">Slug</Label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">/</span>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="page-url-slug"
                  required
                  pattern="[a-z0-9-]+"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pageGroup">Page Group</Label>
              <Select value={pageGroup} onValueChange={setPageGroup}>
                <SelectTrigger id="pageGroup">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAGE_GROUPS.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g.charAt(0).toUpperCase() + g.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="template">Template (optional)</Label>
              <Input
                id="template"
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                placeholder="e.g., default, landing, blog-post"
              />
            </div>

            {errorMessage && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive" role="alert">
                {errorMessage}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" type="button" asChild>
                <Link to="/pages">Cancel</Link>
              </Button>
              <Button type="submit" disabled={createPage.isPending}>
                {createPage.isPending ? 'Creating...' : 'Create Page'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
