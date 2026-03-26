import type { WidgetEditorProps } from '@/utils/widget-registry';
import { RichTextEditor } from '@/components/editor/RichTextEditor';
import { Label } from '@/components/ui/label';

export default function RichTextWidgetEditor({ fields, onFieldChange, disabled }: WidgetEditorProps) {
  const contentField = fields.find((f) => f.field_id === 'content' || f.field_type === 'rich_text');
  const otherFields = fields.filter((f) => f !== contentField);

  return (
    <div className="space-y-4">
      {contentField && (
        <div className="space-y-2">
          <Label>Content</Label>
          <RichTextEditor
            value={contentField.draft ?? ''}
            onChange={(value) => onFieldChange(contentField.field_id, value)}
            disabled={disabled}
            placeholder="Enter rich text content..."
          />
        </div>
      )}
      {otherFields.map((field) => (
        <div key={field.id} className="space-y-2">
          <Label>{field.field_id.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</Label>
          <input
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            value={field.draft ?? ''}
            onChange={(e) => onFieldChange(field.field_id, e.target.value || null)}
            disabled={disabled}
          />
        </div>
      ))}
    </div>
  );
}
