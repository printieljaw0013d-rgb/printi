import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { getCategoryName, getColorName } from '@/features/catalog/locale';
import { useCategories, useColors } from '@/hooks/useCatalog';
import { formatPriceFromMillimes } from '@printi/shared';

export interface CatalogFilterValues {
  category: string;
  minPrice: number;
  maxPrice: number;
  color: string;
  inStock: boolean;
}

interface CatalogFiltersProps {
  values: CatalogFilterValues;
  bounds: { min: number; max: number };
  onChange: (values: CatalogFilterValues) => void;
  onReset: () => void;
}

export function CatalogFilters({ values, bounds, onChange, onReset }: CatalogFiltersProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language === 'en' ? 'en' : 'fr';
  const categories = useCategories();
  const colors = useColors();

  return (
    <aside className="border-border space-y-6 rounded-[12px] border bg-white p-5">
      <div>
        <p className="text-navy mb-3 font-semibold">{t('shop.categories')}</p>
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name="category"
              checked={!values.category}
              onChange={() => onChange({ ...values, category: '' })}
            />
            {t('shop.allProducts')}
          </label>
          {(categories.data ?? []).map((category) => (
            <label key={category.id} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="category"
                checked={values.category === category.slug}
                onChange={() => onChange({ ...values, category: category.slug })}
              />
              {getCategoryName(category, locale)}
            </label>
          ))}
        </div>
      </div>

      <div>
        <p className="text-navy mb-3 font-semibold">{t('shop.price')}</p>
        <div className="space-y-3">
          <input
            type="range"
            min={bounds.min}
            max={bounds.max}
            step={1000}
            value={values.minPrice}
            aria-label={t('shop.minPrice')}
            className="accent-orange w-full"
            onChange={(event) =>
              onChange({
                ...values,
                minPrice: Math.min(Number(event.target.value), values.maxPrice),
              })
            }
          />
          <input
            type="range"
            min={bounds.min}
            max={bounds.max}
            step={1000}
            value={values.maxPrice}
            aria-label={t('shop.maxPrice')}
            className="accent-orange w-full"
            onChange={(event) =>
              onChange({
                ...values,
                maxPrice: Math.max(Number(event.target.value), values.minPrice),
              })
            }
          />
          <div className="text-muted flex justify-between text-xs">
            <span>{formatPriceFromMillimes(values.minPrice, locale)}</span>
            <span>{formatPriceFromMillimes(values.maxPrice, locale)}</span>
          </div>
        </div>
      </div>

      <div>
        <p className="text-navy mb-3 font-semibold">{t('shop.colors')}</p>
        <div className="flex flex-wrap gap-2">
          {(colors.data ?? []).map((color) => (
            <button
              key={color.id}
              type="button"
              aria-label={getColorName(color, locale)}
              aria-pressed={values.color === color.slug}
              className={`h-7 w-7 rounded-full border ${
                values.color === color.slug ? 'border-orange ring-orange ring-2' : 'border-border'
              }`}
              style={{ background: color.hex }}
              onClick={() =>
                onChange({ ...values, color: values.color === color.slug ? '' : color.slug })
              }
            />
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Checkbox
          id="in-stock"
          checked={values.inStock}
          onCheckedChange={(checked) => onChange({ ...values, inStock: checked === true })}
        />
        <Label htmlFor="in-stock">{t('shop.inStock')}</Label>
      </div>

      <Button variant="outline" className="w-full" onClick={onReset}>
        <RotateCcw className="h-4 w-4" />
        {t('shop.reset')}
      </Button>
    </aside>
  );
}
