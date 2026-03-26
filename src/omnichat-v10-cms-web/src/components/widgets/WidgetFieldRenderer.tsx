import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';

interface FieldProps {
  field: {
    id: string;
    field_id: string;
    field_type: string;
    draft: string | null;
    published: string | null;
    maxLength?: number | null;
    isRequired: boolean;
  };
  value: string | null;
  onChange: (value: string | null) => void;
  disabled?: boolean;
  label?: string;
}

function formatFieldLabel(fieldId: string): string {
  return fieldId
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function WidgetFieldRenderer({ field, value, onChange, disabled, label }: FieldProps) {
  const displayLabel = label ?? formatFieldLabel(field.field_id);
  const currentValue = value ?? field.draft ?? '';

  switch (field.field_type) {
    case 'rich_text':
      return (
        <div className="space-y-2">
          <Label htmlFor={field.id}>{displayLabel}</Label>
          <Textarea
            id={field.id}
            value={currentValue}
            onChange={(e) => onChange(e.target.value || null)}
            disabled={disabled}
            rows={6}
            maxLength={field.maxLength ?? undefined}
            required={field.isRequired}
            className="font-mono text-sm"
          />
          {field.maxLength && (
            <p className="text-xs text-muted-foreground">
              {currentValue.length} / {field.maxLength}
            </p>
          )}
        </div>
      );

    case 'text':
      return (
        <div className="space-y-2">
          <Label htmlFor={field.id}>{displayLabel}</Label>
          <Input
            id={field.id}
            value={currentValue}
            onChange={(e) => onChange(e.target.value || null)}
            disabled={disabled}
            maxLength={field.maxLength ?? undefined}
            required={field.isRequired}
          />
          {field.maxLength && (
            <p className="text-xs text-muted-foreground">
              {currentValue.length} / {field.maxLength}
            </p>
          )}
        </div>
      );

    case 'url':
      return (
        <div className="space-y-2">
          <Label htmlFor={field.id}>{displayLabel}</Label>
          <Input
            id={field.id}
            type="url"
            value={currentValue}
            onChange={(e) => onChange(e.target.value || null)}
            disabled={disabled}
            required={field.isRequired}
            placeholder="https://"
          />
        </div>
      );

    case 'image':
      return (
        <div className="space-y-2">
          <Label htmlFor={field.id}>{displayLabel}</Label>
          <Input
            id={field.id}
            value={currentValue}
            onChange={(e) => onChange(e.target.value || null)}
            disabled={disabled}
            required={field.isRequired}
            placeholder="Image URL or media ID"
          />
          {currentValue && (
            <img
              src={currentValue}
              alt="Preview"
              className="h-20 w-auto rounded border object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          )}
        </div>
      );

    case 'number':
      return (
        <div className="space-y-2">
          <Label htmlFor={field.id}>{displayLabel}</Label>
          <Input
            id={field.id}
            type="number"
            value={currentValue}
            onChange={(e) => onChange(e.target.value || null)}
            disabled={disabled}
            required={field.isRequired}
          />
        </div>
      );

    case 'boolean':
      return (
        <div className="flex items-center gap-3">
          <Switch
            id={field.id}
            checked={currentValue === 'true'}
            onCheckedChange={(checked) => onChange(checked ? 'true' : 'false')}
            disabled={disabled}
          />
          <Label htmlFor={field.id}>{displayLabel}</Label>
        </div>
      );

    case 'json':
      return (
        <div className="space-y-2">
          <Label htmlFor={field.id}>{displayLabel}</Label>
          <Textarea
            id={field.id}
            value={currentValue}
            onChange={(e) => onChange(e.target.value || null)}
            disabled={disabled}
            rows={8}
            required={field.isRequired}
            className="font-mono text-xs"
            placeholder="{}"
          />
        </div>
      );

    default:
      return (
        <div className="space-y-2">
          <Label htmlFor={field.id}>{displayLabel}</Label>
          <Input
            id={field.id}
            value={currentValue}
            onChange={(e) => onChange(e.target.value || null)}
            disabled={disabled}
            required={field.isRequired}
          />
        </div>
      );
  }
}
