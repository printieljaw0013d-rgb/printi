import type { AdminProduct, AdminProductInput, CustomizationFieldType } from '@printi/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router';
import { FormField } from '@/components/common/FormField';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { fetchColors } from '@/services/catalog.service';
import {
  createAdminProduct,
  deleteAdminProductImage,
  fetchAdminCategories,
  fetchAdminProduct,
  updateAdminProduct,
  uploadAdminProductImage,
} from '@/services/admin-catalog.service';
import { notify } from '@/utils/notify';

function millimesToDt(value: number) {
  return (value / 1000).toFixed(3);
}

function dtToMillimes(value: string) {
  return Math.round(Number(value.replace(',', '.')) * 1000);
}

const emptyForm: AdminProductInput = {
  slug: '',
  sku: '',
  nameFr: '',
  nameEn: '',
  shortDescriptionFr: '',
  shortDescriptionEn: '',
  descriptionFr: '',
  descriptionEn: '',
  priceMillimes: 0,
  promoPriceMillimes: null,
  categorySlug: '',
  stockQuantity: 0,
  lowStockThreshold: 5,
  isCustomizable: false,
  isFeatured: false,
  isNew: false,
  isPublished: false,
  variants: [],
  customizationFields: [],
};

function formFromProduct(product: AdminProduct): AdminProductInput {
  return {
    slug: product.slug,
    sku: product.sku,
    nameFr: product.nameFr,
    nameEn: product.nameEn,
    shortDescriptionFr: product.shortDescriptionFr,
    shortDescriptionEn: product.shortDescriptionEn,
    descriptionFr: product.descriptionFr,
    descriptionEn: product.descriptionEn,
    priceMillimes: product.priceMillimes,
    promoPriceMillimes: product.promoPriceMillimes,
    categorySlug: product.categorySlug,
    stockQuantity: product.stockQuantity,
    lowStockThreshold: product.lowStockThreshold,
    isCustomizable: product.isCustomizable,
    isFeatured: product.isFeatured,
    isNew: product.isNew,
    isPublished: product.isPublished,
    variants: product.variants.map((variant) => ({
      id: variant.id,
      sku: variant.sku,
      colorSlug: variant.colorSlug,
      priceMillimes: variant.priceMillimes,
      stockQuantity: variant.stockQuantity,
    })),
    customizationFields: product.customizationFields,
  };
}

export function AdminProductFormPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const isNew = !id || id === 'nouveau';
  const [form, setForm] = useState<AdminProductInput>(emptyForm);
  const [priceDt, setPriceDt] = useState('0.000');
  const [promoDt, setPromoDt] = useState('');
  const [hydratedId, setHydratedId] = useState<string | null>(isNew ? 'new' : null);
  const categoriesQuery = useQuery({ queryKey: ['admin-categories'], queryFn: fetchAdminCategories });
  const colorsQuery = useQuery({ queryKey: ['colors'], queryFn: fetchColors });
  const productQuery = useQuery({
    queryKey: ['admin-product', id],
    queryFn: () => fetchAdminProduct(id!),
    enabled: !isNew,
  });

  if (!isNew && productQuery.data && hydratedId !== productQuery.data.id) {
    const product = productQuery.data;
    setHydratedId(product.id);
    setForm(formFromProduct(product));
    setPriceDt(millimesToDt(product.priceMillimes));
    setPromoDt(product.promoPriceMillimes == null ? '' : millimesToDt(product.promoPriceMillimes));
  }

  function update<K extends keyof AdminProductInput>(key: K, value: AdminProductInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save() {
    const payload: AdminProductInput = {
      ...form,
      priceMillimes: dtToMillimes(priceDt),
      promoPriceMillimes: promoDt ? dtToMillimes(promoDt) : null,
    };
    try {
      if (isNew) {
        const created = await createAdminProduct(payload);
        notify.success(t('admin.catalog.saved'));
        navigate(`/admin/produits/${created.id}`);
        return;
      }
      await updateAdminProduct(id!, payload);
      notify.success(t('admin.catalog.saved'));
      await productQuery.refetch();
    } catch {
      notify.error(t('admin.catalog.saveError'));
    }
  }

  const selectedColors = new Set((form.variants ?? []).map((variant) => variant.colorSlug).filter(Boolean));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-navy text-3xl font-semibold">
          {isNew ? t('admin.catalog.newProduct') : t('admin.catalog.editProduct')}
        </h1>
        <Button asChild variant="outline">
          <Link to="/admin/produits">{t('admin.catalog.back')}</Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <FormField id="nameFr" label={t('admin.catalog.nameFr')}>
          <Input id="nameFr" value={form.nameFr} onChange={(event) => update('nameFr', event.target.value)} />
        </FormField>
        <FormField id="nameEn" label={t('admin.catalog.nameEn')}>
          <Input id="nameEn" value={form.nameEn} onChange={(event) => update('nameEn', event.target.value)} />
        </FormField>
        <FormField id="slug" label="Slug">
          <Input id="slug" value={form.slug} onChange={(event) => update('slug', event.target.value)} />
        </FormField>
        <FormField id="sku" label="SKU">
          <Input id="sku" value={form.sku} onChange={(event) => update('sku', event.target.value)} />
        </FormField>
        <FormField id="category" label={t('admin.nav.categories')}>
          <Select id="category" value={form.categorySlug} onChange={(event) => update('categorySlug', event.target.value)}>
            <option value="">{t('admin.catalog.choose')}</option>
            {(categoriesQuery.data ?? [])
              .filter((category) => !category.isArchived)
              .map((category) => (
                <option key={category.id} value={category.slug}>
                  {category.nameFr}
                </option>
              ))}
          </Select>
        </FormField>
        <FormField id="stock" label={t('admin.catalog.stock')}>
          <Input
            id="stock"
            type="number"
            value={form.stockQuantity}
            onChange={(event) => update('stockQuantity', Number(event.target.value))}
          />
        </FormField>
        <FormField id="price" label={t('admin.catalog.priceDt')}>
          <Input id="price" value={priceDt} onChange={(event) => setPriceDt(event.target.value)} />
        </FormField>
        <FormField id="promo" label={t('admin.catalog.promoDt')}>
          <Input id="promo" value={promoDt} onChange={(event) => setPromoDt(event.target.value)} />
        </FormField>
        <FormField id="shortFr" label={t('admin.catalog.shortFr')}>
          <Input id="shortFr" value={form.shortDescriptionFr} onChange={(event) => update('shortDescriptionFr', event.target.value)} />
        </FormField>
        <FormField id="shortEn" label={t('admin.catalog.shortEn')}>
          <Input id="shortEn" value={form.shortDescriptionEn} onChange={(event) => update('shortDescriptionEn', event.target.value)} />
        </FormField>
      </div>
      <FormField id="descFr" label={t('admin.catalog.descFr')}>
        <Textarea id="descFr" value={form.descriptionFr} onChange={(event) => update('descriptionFr', event.target.value)} />
      </FormField>
      <FormField id="descEn" label={t('admin.catalog.descEn')}>
        <Textarea id="descEn" value={form.descriptionEn} onChange={(event) => update('descriptionEn', event.target.value)} />
      </FormField>

      <div className="flex flex-wrap gap-4">
        {(
          [
            ['isPublished', t('admin.catalog.published')],
            ['isFeatured', t('admin.catalog.featured')],
            ['isNew', t('admin.catalog.isNew')],
            ['isCustomizable', t('admin.catalog.customizable')],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 text-sm">
            <Checkbox checked={Boolean(form[key])} onCheckedChange={(checked) => update(key, checked === true)} />
            {label}
          </label>
        ))}
      </div>

      <section className="rounded-[12px] border bg-white p-4">
        <h2 className="text-navy mb-3 font-semibold">{t('admin.catalog.variants')}</h2>
        <div className="flex flex-wrap gap-3">
          {(colorsQuery.data ?? []).map((color) => (
            <label key={color.slug} className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={selectedColors.has(color.slug)}
                onCheckedChange={(checked) => {
                  const variants = [...(form.variants ?? [])];
                  if (checked === true) {
                    variants.push({
                      sku: `${form.sku || 'SKU'}-${color.slug.toUpperCase()}`,
                      colorSlug: color.slug,
                      priceMillimes: null,
                      stockQuantity: form.stockQuantity,
                    });
                  }
                  update(
                    'variants',
                    checked === true ? variants : variants.filter((variant) => variant.colorSlug !== color.slug),
                  );
                }}
              />
              {color.nameFr}
            </label>
          ))}
        </div>
      </section>

      {!isNew ? (
        <section className="rounded-[12px] border bg-white p-4">
          <h2 className="text-navy mb-3 font-semibold">{t('admin.catalog.images')}</h2>
          <p className="text-muted mb-3 text-sm">{t('admin.catalog.imagesHint')}</p>
          <div className="mb-3 flex flex-wrap gap-3">
            {(productQuery.data?.images ?? []).map((image) => (
              <div key={image.id} className="w-28">
                <img src={image.src} alt="" className="h-24 w-28 rounded object-cover" />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={async () => {
                    await deleteAdminProductImage(id!, image.id);
                    await productQuery.refetch();
                  }}
                >
                  {t('admin.catalog.remove')}
                </Button>
              </div>
            ))}
          </div>
          <Input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              await uploadAdminProductImage(id!, file);
              notify.success(t('admin.catalog.imageAdded'));
              await productQuery.refetch();
              event.target.value = '';
            }}
          />
        </section>
      ) : (
        <p className="text-muted text-sm">{t('admin.catalog.imagesAfterSave')}</p>
      )}

      <section className="rounded-[12px] border bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-navy font-semibold">{t('admin.nav.customizations')}</h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              update('customizationFields', [
                ...(form.customizationFields ?? []),
                {
                  key: `field_${(form.customizationFields ?? []).length + 1}`,
                  type: 'text' as CustomizationFieldType,
                  labelFr: 'Nouveau champ',
                  labelEn: 'New field',
                  required: false,
                  maxLength: 80,
                  priceDeltaMillimes: 0,
                  defaultValue: null,
                  acceptedFileTypes: null,
                  options: [],
                },
              ])
            }
          >
            {t('admin.catalog.addField')}
          </Button>
        </div>
        {(form.customizationFields ?? []).map((field, index) => (
          <div key={`${field.key}-${index}`} className="mb-3 grid gap-2 md:grid-cols-4">
            <Input
              value={field.key}
              onChange={(event) => {
                const fields = [...(form.customizationFields ?? [])];
                fields[index] = { ...field, key: event.target.value };
                update('customizationFields', fields);
              }}
            />
            <Input
              value={field.labelFr}
              onChange={(event) => {
                const fields = [...(form.customizationFields ?? [])];
                fields[index] = { ...field, labelFr: event.target.value };
                update('customizationFields', fields);
              }}
            />
            <Select
              value={field.type}
              onChange={(event) => {
                const fields = [...(form.customizationFields ?? [])];
                fields[index] = { ...field, type: event.target.value as CustomizationFieldType };
                update('customizationFields', fields);
              }}
            >
              {['text', 'textarea', 'number', 'color', 'select', 'url', 'file'].map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
            <Button
              variant="ghost"
              onClick={() =>
                update(
                  'customizationFields',
                  (form.customizationFields ?? []).filter((_, fieldIndex) => fieldIndex !== index),
                )
              }
            >
              {t('admin.catalog.remove')}
            </Button>
          </div>
        ))}
      </section>

      <Button onClick={save}>{t('admin.catalog.save')}</Button>
    </div>
  );
}
