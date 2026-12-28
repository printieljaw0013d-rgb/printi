import type { CatalogColor, CatalogCustomizationField } from '@printi/shared';
import { Link2, Palette, Type, Upload } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { getFieldLabel, getOptionLabel } from '@/features/catalog/locale';
import { uploadCustomizationFile } from '@/services/catalog.service';
import { notify } from '@/utils/notify';

function FieldIcon({ type }: { type: CatalogCustomizationField['type'] }) {
  if (type === 'color') return <Palette className="text-orange h-4 w-4" />;
  if (type === 'url') return <Link2 className="text-orange h-4 w-4" />;
  if (type === 'file') return <Upload className="text-orange h-4 w-4" />;
  return <Type className="text-orange h-4 w-4" />;
}

export function ProductCustomization({
  fields,
  values,
  colors,
  locale,
  errors,
  onChange,
}: {
  fields: CatalogCustomizationField[];
  values: Record<string, string>;
  colors: CatalogColor[];
  locale: string;
  errors: Record<string, string>;
  onChange: (key: string, value: string) => void;
}) {
  const { t } = useTranslation();

  return (
    <div className="mt-6 space-y-4">
      {fields.map((field) => {
        const label = getFieldLabel(field, locale);
        const value = values[field.key] ?? '';
        const error = errors[field.key];

        return (
          <div
            key={field.key}
            className={`grid gap-2 md:items-center ${
              field.type === 'color' || field.key === 'color'
                ? 'md:grid-cols-[90px_1fr]'
                : 'md:grid-cols-[148px_1fr]'
            }`}
          >
            <Label htmlFor={field.key} className="flex items-center gap-2">
              <FieldIcon type={field.type} />
              {label}
            </Label>
            <div>
              {field.type === 'color' || (field.key === 'color' && field.options.length > 0) ? (
                <div className="flex flex-wrap gap-2">
                  {field.options.map((option) => {
                    const hex = colors.find((color) => color.slug === option.value)?.hex ?? '#111111';
                    const selected = value === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => onChange(field.key, option.value)}
                        className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-sm whitespace-nowrap ${
                          selected ? 'border-orange' : 'border-border'
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-black/10"
                          style={{ backgroundColor: hex }}
                        />
                        {getOptionLabel(option, locale)}
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {field.type === 'textarea' ? (
                <Textarea
                  id={field.key}
                  value={value}
                  maxLength={field.maxLength ?? undefined}
                  onChange={(event) => onChange(field.key, event.target.value)}
                />
              ) : null}

              {field.type === 'select' && field.key !== 'color' ? (
                <Select
                  id={field.key}
                  value={value}
                  onChange={(event) => onChange(field.key, event.target.value)}
                >
                  <option value="">{label}</option>
                  {field.options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {getOptionLabel(option, locale)}
                    </option>
                  ))}
                </Select>
              ) : null}

              {field.type === 'multiselect' ? (
                <div className="space-y-2">
                  {field.options.map((option) => {
                    const selected = value.split(',').filter(Boolean);
                    const checked = selected.includes(option.value);
                    return (
                      <label key={option.value} className="flex items-center gap-2 text-sm">
                        <Checkbox
                          checked={checked}
                          onCheckedChange={(next) => {
                            const set = new Set(selected);
                            if (next) set.add(option.value);
                            else set.delete(option.value);
                            onChange(field.key, [...set].join(','));
                          }}
                        />
                        {getOptionLabel(option, locale)}
                      </label>
                    );
                  })}
                </div>
              ) : null}

              {field.type === 'file' ? (
                <label className="border-border text-muted flex min-h-16 cursor-pointer flex-col items-center justify-center rounded-[10px] border border-dashed px-3 py-3 text-center text-sm">
                  <Upload className="mb-1 h-4 w-4" />
                  {value ? value.split('/').pop() : `${label} (${t('product.fileHint')})`}
                  <input
                    id={field.key}
                    type="file"
                    className="sr-only"
                    accept={(field.acceptedFileTypes ?? []).join(',')}
                    onChange={async (event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      try {
                        const uploaded = await uploadCustomizationFile(file);
                        onChange(field.key, uploaded.url);
                      } catch {
                        notify.error(t('product.fileError'));
                      }
                    }}
                  />
                </label>
              ) : null}

              {['text', 'number', 'url', 'phone', 'email'].includes(field.type) ? (
                <Input
                  id={field.key}
                  type={field.type === 'text' ? 'text' : field.type}
                  value={value}
                  maxLength={field.maxLength ?? undefined}
                  placeholder={field.type === 'url' ? 'https://...' : undefined}
                  onChange={(event) => onChange(field.key, event.target.value)}
                />
              ) : null}

              {error ? <p className="text-danger mt-1 text-sm">{error}</p> : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}
