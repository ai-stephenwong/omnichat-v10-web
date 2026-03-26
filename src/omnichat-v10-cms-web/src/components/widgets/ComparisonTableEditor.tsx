import type { WidgetEditorProps } from '@/utils/widget-registry';
import { WidgetFieldRenderer } from './WidgetFieldRenderer';

const FIELD_LABELS: Record<string, string> = {
  heading: 'Section Heading',
  columns: 'Column Headers (JSON)',
  rows: 'Comparison Rows (JSON)',
  highlight_column: 'Highlighted Column Index',
};

export default function ComparisonTableEditor({ fields, onFieldChange, disabled }: WidgetEditorProps) {
  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        Configure a feature comparison table with multiple columns and rows.
      </p>
      {fields.map((field) => (
        <WidgetFieldRenderer
          key={field.id}
          field={field}
          value={field.draft}
          onChange={(value) => onFieldChange(field.field_id, value)}
          disabled={disabled}
          label={FIELD_LABELS[field.field_id]}
        />
      ))}
    </div>
  );
}
