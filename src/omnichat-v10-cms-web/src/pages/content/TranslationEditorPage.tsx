import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useTranslation, useAddSection, useDeleteSection, useReorderSections } from '@/hooks/useContent';
import { usePageDetail } from '@/hooks/usePages';
import { useEditorStore } from '@/store/editorStore';
import { useAutosave } from '@/hooks/useAutosave';
import { SectionEditor } from '@/components/content/SectionEditor';
import { WorkflowControls } from '@/components/content/WorkflowControls';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Plus, Eye, History, Save, Loader2 } from 'lucide-react';
import { LOCALE_LABELS, WIDGET_DISPLAY_NAMES, WIDGET_TYPES } from '@/types';
import type { LocaleCode, SectionResponse } from '@/types';

export default function TranslationEditorPage() {
  const { pageId, locale } = useParams<{ pageId: string; locale: string }>();
  const navigate = useNavigate();
  const typedLocale = locale as LocaleCode;

  const { data: pageData } = usePageDetail(pageId);
  const { data: translation, isLoading } = useTranslation(pageId, typedLocale);
  const addSection = useAddSection();
  const deleteSection = useDeleteSection();
  const reorderSections = useReorderSections();

  const editorStore = useEditorStore();
  const { save } = useAutosave();

  const [newWidgetType, setNewWidgetType] = useState<string>(WIDGET_TYPES[0]);
  const [localSections, setLocalSections] = useState<SectionResponse[]>([]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // Sync translation data to editor store
  useEffect(() => {
    if (translation && pageId && typedLocale) {
      editorStore.setPage(pageId, typedLocale);
      editorStore.setSections(translation.sections);
      setLocalSections(translation.sections);
    }
  }, [translation, pageId, typedLocale]);

  const handleFieldChange = useCallback(
    (sectionId: string, fieldId: string, value: string | null) => {
      editorStore.updateFieldValue(sectionId, fieldId, value);
    },
    [],
  );

  const handleAddSection = async () => {
    if (!pageId || !typedLocale) return;
    await addSection.mutateAsync({
      pageId,
      locale: typedLocale,
      data: { widget_type: newWidgetType, position: localSections.length },
    });
  };

  const handleDeleteSection = async (sectionId: string) => {
    if (!pageId || !typedLocale) return;
    await deleteSection.mutateAsync({ pageId, locale: typedLocale, sectionId });
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !pageId || !typedLocale) return;

    const oldIndex = localSections.findIndex((s) => s.id === active.id);
    const newIndex = localSections.findIndex((s) => s.id === over.id);

    const reordered = arrayMove(localSections, oldIndex, newIndex);
    setLocalSections(reordered);

    await reorderSections.mutateAsync({
      pageId,
      locale: typedLocale,
      sectionIds: reordered.map((s) => s.id),
    });
  };

  const handleManualSave = async () => {
    await save();
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!translation || !pageId) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Translation not found.</p>
        <Button asChild variant="link" className="mt-4">
          <Link to="/pages">Back to pages</Link>
        </Button>
      </div>
    );
  }

  const isReadOnly = translation.status === 'published' || translation.status === 'approved';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link to={`/pages/${pageId}`} aria-label="Back to page">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-xl font-bold">{pageData?.page.title ?? 'Page'}</h1>
            <p className="text-sm text-muted-foreground">
              {LOCALE_LABELS[typedLocale] ?? locale} - Translation Editor
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {editorStore.isDirty && (
            <Button size="sm" variant="outline" onClick={handleManualSave} disabled={editorStore.isSaving}>
              {editorStore.isSaving ? (
                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-1" />
              )}
              Save
            </Button>
          )}
          {editorStore.lastSavedAt && !editorStore.isDirty && (
            <span className="text-xs text-muted-foreground">All changes saved</span>
          )}
          {editorStore.saveError && (
            <span className="text-xs text-destructive">{editorStore.saveError}</span>
          )}

          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate(`/pages/${pageId}/translations/${locale}/versions`)}
          >
            <History className="h-4 w-4 mr-1" />
            History
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate(`/pages/${pageId}/translations/${locale}/preview`)}
          >
            <Eye className="h-4 w-4 mr-1" />
            Preview
          </Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_300px] gap-6">
        {/* Main editor area */}
        <div className="space-y-4">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={localSections.map((s) => s.id)}
              strategy={verticalListSortingStrategy}
            >
              {localSections.map((section) => (
                <SectionEditor
                  key={section.id}
                  section={section}
                  onFieldChange={handleFieldChange}
                  onDelete={handleDeleteSection}
                  disabled={isReadOnly}
                />
              ))}
            </SortableContext>
          </DndContext>

          {localSections.length === 0 && (
            <div className="border-2 border-dashed rounded-lg p-12 text-center text-muted-foreground">
              <p>No sections yet. Add a section below to start building this page.</p>
            </div>
          )}

          {/* Add section */}
          {!isReadOnly && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Select value={newWidgetType} onValueChange={setNewWidgetType}>
                    <SelectTrigger className="flex-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {WIDGET_TYPES.map((wt) => (
                        <SelectItem key={wt} value={wt}>
                          {WIDGET_DISPLAY_NAMES[wt]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button onClick={handleAddSection} disabled={addSection.isPending}>
                    <Plus className="h-4 w-4 mr-1" />
                    {addSection.isPending ? 'Adding...' : 'Add Section'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar - workflow controls */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Workflow</CardTitle>
            </CardHeader>
            <CardContent>
              <WorkflowControls
                pageId={pageId}
                locale={typedLocale}
                status={translation.status}
                maker={translation.maker}
                checkerComment={translation.checkerComment}
                isDirty={editorStore.isDirty}
              />
            </CardContent>
          </Card>

          {/* Meta info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Info</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Version</span>
                <span>{translation.version}</span>
              </div>
              {translation.publishedAt && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Published</span>
                  <span className="text-xs">{new Date(translation.publishedAt).toLocaleDateString()}</span>
                </div>
              )}
              {translation.isStale && (
                <div className="rounded bg-amber-50 p-2 text-xs text-amber-700">
                  This translation is stale. The source content has been updated.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
