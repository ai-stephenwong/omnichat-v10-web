import type { WidgetEditorProps } from '@/utils/widget-registry';
import { WidgetFieldRenderer } from './WidgetFieldRenderer';

const FIELD_LABELS: Record<string, string> = {
  heading: 'Section Heading',
  subheading: 'Subheading',
  members: 'Team Members (JSON)',
  name: 'Name',
  title: 'Title',
  photo: 'Photo',
  bio: 'Bio',
  linkedin: 'LinkedIn URL',
};

export default function TeamGridEditor({ fields, onFieldChange, disabled }: WidgetEditorProps) {
  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        Configure team member cards with photos, names, titles, and bios.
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
