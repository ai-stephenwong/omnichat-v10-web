import type { WidgetEditorProps } from '@/utils/widget-registry';
import { WidgetFieldRenderer } from './WidgetFieldRenderer';

const FIELD_LABELS: Record<string, string> = {
  heading: 'Section Heading',
  subheading: 'Subheading',
  tiers: 'Pricing Tiers (JSON)',
  tier_name: 'Tier Name',
  tier_price: 'Price',
  tier_features: 'Features',
  cta_text: 'CTA Text',
  cta_url: 'CTA URL',
  highlighted: 'Highlight this tier',
};

export default function PricingTableEditor({ fields, onFieldChange, disabled }: WidgetEditorProps) {
  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        Configure pricing tier cards with features and CTA buttons.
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
