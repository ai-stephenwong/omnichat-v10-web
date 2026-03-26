import type { WidgetEditorProps } from '@/utils/widget-registry';
import { WidgetFieldRenderer } from './WidgetFieldRenderer';

export default function GenericWidgetEditor({ fields, onFieldChange, disabled }: WidgetEditorProps) {
  return (
    <div className="space-y-4">
      {fields.map((field) => (
        <WidgetFieldRenderer
          key={field.id}
          field={field}
          value={field.draft}
          onChange={(value) => onFieldChange(field.field_id, value)}
          disabled={disabled}
        />
      ))}
      {fields.length === 0 && (
        <p className="text-sm text-muted-foreground">No fields configured for this widget.</p>
      )}
    </div>
  );
}
