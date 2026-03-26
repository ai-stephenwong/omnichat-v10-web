import type { WidgetEditorProps } from '@/utils/widget-registry';
import { WidgetFieldRenderer } from './WidgetFieldRenderer';

const FIELD_LABELS: Record<string, string> = {
  title: 'Title',
  subtitle: 'Subtitle',
  cta_text: 'CTA Button Text',
  cta_url: 'CTA Button URL',
  background_image: 'Background Image',
  background_video: 'Background Video URL',
  overlay_opacity: 'Overlay Opacity',
};

export default function HeroBannerEditor({ fields, onFieldChange, disabled }: WidgetEditorProps) {
  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        Configure the hero banner with a title, subtitle, call-to-action, and background media.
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
