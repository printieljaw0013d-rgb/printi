import type { AdminProduct, AdminProductInput } from '@printi/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router';
import { FormField } from '@/components/common/FormField';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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

function slugify(value: string) {
  const slug = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return slug || `produit-${Date.now()}`;
}

function shortText(value: string) {
  const text = value.trim();
  return text.length <= 240 ? text : `${text.slice(0, 237)}...`;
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
  stockQuantity: 100,
  lowStockThreshold: 5,
  isCustomizable: false,
  isFeatured: false,
  isNew: true,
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
  const [priceDt, setPriceDt] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [hydratedId, setHydratedId] = useState<string | null>(isNew ? 'new' : null);
  const [saving, setSaving] = useState(false);
  const categoriesQuery = useQuery({ queryKey: ['admin-categories'], queryFn: fetchAdminCategories });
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
  }

  const currentImage = productQuery.data?.images[0]?.src ?? '';

  function payload(): AdminProductInput {
    const name = form.nameFr.trim();
    const description = form.descriptionFr.trim();
    const categorySlug =
      form.categorySlug ||
      (categoriesQuery.data ?? []).find((category) => !category.isArchived)?.slug ||
      'decoration';
    return {
      ...form,
      nameFr: name,
      nameEn: name,
      descriptionFr: description,
      descriptionEn: description,
      shortDescriptionFr: shortText(description),
      shortDescriptionEn: shortText(description),
      priceMillimes: dtToMillimes(priceDt),
      promoPriceMillimes: null,
      categorySlug,
      slug: isNew ? slugify(name) : form.slug,
      sku: isNew ? `PJ-${Date.now().toString().slice(-8)}` : form.sku,
      stockQuantity: isNew ? 100 : form.stockQuantity,
      isPublished: Boolean(photo || currentImage),
    };
  }

  async function save() {
    const name = form.nameFr.trim();
    const description = form.descriptionFr.trim();
    const price = dtToMillimes(priceDt);
    if (!name || !description || !Number.isFinite(price) || price <= 0) {
      notify.error(t('admin.catalog.productInvalid'));
      return;
    }
    if (isNew && !photo) {
      notify.error(t('admin.catalog.photoRequired'));
      return;
    }
    if (photo && (!['image/png', 'image/jpeg', 'image/webp'].includes(photo.type) || photo.size > 4 * 1024 * 1024)) {
      notify.error(t('admin.catalog.photoInvalid'));
      return;
    }

    setSaving(true);
    try {
      if (isNew) {
        const created = await createAdminProduct(payload());
        if (photo) {
          await uploadAdminProductImage(created.id, photo);
          await updateAdminProduct(created.id, { ...payload(), slug: created.slug, sku: created.sku, isPublished: true });
        }
        notify.success(t('admin.catalog.saved'));
        navigate('/admin/produits');
        return;
      }
      await updateAdminProduct(id!, payload());
      if (photo) {
        const existing = productQuery.data?.images ?? [];
        for (const image of existing) {
          await deleteAdminProductImage(id!, image.id);
        }
        await uploadAdminProductImage(id!, photo);
      }
      notify.success(t('admin.catalog.saved'));
      setPhoto(null);
      setPhotoPreview('');
      await productQuery.refetch();
    } catch {
      notify.error(t('admin.catalog.saveError'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-navy text-3xl font-semibold">
          {isNew ? t('admin.catalog.newProduct') : t('admin.catalog.editProduct')}
        </h1>
        <Button asChild variant="outline">
          <Link to="/admin/produits">{t('admin.catalog.back')}</Link>
        </Button>
      </div>

      <div className="space-y-4 rounded-[12px] border bg-white p-4">
        <FormField id="nameFr" label={t('admin.catalog.productName')}>
          <Input id="nameFr" value={form.nameFr} onChange={(event) => setForm({ ...form, nameFr: event.target.value })} />
        </FormField>
        <FormField id="descFr" label={t('admin.catalog.productDescription')}>
          <Textarea
            id="descFr"
            value={form.descriptionFr}
            onChange={(event) => setForm({ ...form, descriptionFr: event.target.value })}
          />
        </FormField>
        <FormField id="price" label={t('admin.catalog.priceDt')}>
          <Input id="price" inputMode="decimal" value={priceDt} onChange={(event) => setPriceDt(event.target.value)} />
        </FormField>
        <FormField id="photo" label={t('admin.catalog.productPhoto')} hint={t('admin.catalog.imagesHint')}>
          {photoPreview || currentImage ? (
            <img src={photoPreview || currentImage} alt="" className="mb-3 h-40 w-40 rounded-[12px] object-cover" />
          ) : null}
          <Input
            id="photo"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              setPhoto(file);
              setPhotoPreview(file ? URL.createObjectURL(file) : '');
            }}
          />
        </FormField>
      </div>

      <Button onClick={save} disabled={saving}>
        {t('admin.catalog.save')}
      </Button>
    </div>
  );
}
