import type { WidgetEditorProps } from '@/utils/widget-registry';
import { WidgetFieldRenderer } from './WidgetFieldRenderer';

const FIELD_LABELS: Record<string, string> = {
  heading: 'Form Heading',
  description: 'Description',
  fields_config: 'Form Fields Configuration (JSON)',
  submit_text: 'Submit Button Text',
  success_message: 'Success Message',
  recipient_email: 'Recipient Email',
};

export default function ContactFormEditor({ fields, onFieldChange, disabled }: WidgetEditorProps) {
  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        Configure the contact/demo request form fields and submission settings.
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
