import { useState, Suspense } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/utils/cn';
import { getWidgetEditor } from '@/utils/widget-registry';
import { WIDGET_DISPLAY_NAMES, STATUS_COLORS } from '@/types';
import type { SectionResponse, WidgetType } from '@/types';

interface SectionEditorProps {
  section: SectionResponse;
  onFieldChange: (sectionId: string, fieldId: string, value: string | null) => void;
  onDelete: (sectionId: string) => void;
  disabled?: boolean;
}

export function SectionEditor({ section, onFieldChange, onDelete, disabled }: SectionEditorProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const WidgetEditor = getWidgetEditor(section.widget_type);
  const displayName =
    WIDGET_DISPLAY_NAMES[section.widget_type as WidgetType] ?? section.widget_type;

  return (
    <>
      <Card
        ref={setNodeRef}
        style={style}
        className={cn(
          'transition-shadow',
          isDragging && 'shadow-lg ring-2 ring-primary/20 opacity-90',
        )}
      >
        <CardHeader className="p-3 flex flex-row items-center gap-2">
          <button
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-muted"
            aria-label="Drag to reorder"
            tabIndex={0}
          >
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </button>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="flex items-center gap-2 flex-1 text-left"
            aria-expanded={!collapsed}
            aria-label={`${collapsed ? 'Expand' : 'Collapse'} ${displayName}`}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
            <span className="text-sm font-medium">{displayName}</span>
          </button>

          <Badge variant="outline" className={STATUS_COLORS[section.status]}>
            {section.status}
          </Badge>

          {!disabled && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setShowDeleteDialog(true)}
              aria-label={`Delete ${displayName} section`}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          )}
        </CardHeader>

        {!collapsed && (
          <CardContent className="pt-0 pb-4 px-4">
            <Suspense fallback={<Skeleton className="h-32 w-full" />}>
              <WidgetEditor
                fields={section.fields}
                onFieldChange={(fieldId, value) => onFieldChange(section.id, fieldId, value)}
                disabled={disabled}
              />
            </Suspense>
          </CardContent>
        )}
      </Card>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Section</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the "{displayName}" section? This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                onDelete(section.id);
                setShowDeleteDialog(false);
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
