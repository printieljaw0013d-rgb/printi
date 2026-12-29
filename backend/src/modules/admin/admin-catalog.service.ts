import type {
  AdminCategory,
  AdminCategoryInput,
  AdminProduct,
  AdminProductInput,
  AdminProductList,
  AdminStockRow,
  CatalogCustomizationField,
  CustomizationFieldType,
} from '@printi/shared';
import { AppError } from '../../middlewares/error-handler.js';
import { createServiceClient, isSupabaseConfigured } from '../../config/supabase.js';
import { storeCatalogImage, validateCatalogImage, type IncomingCatalogImage } from '../catalog/catalog-images.js';
import {
  addDemoProductImage,
  archiveDemoAdminCategory,
  archiveDemoAdminProduct,
  createDemoAdminCategory,
  createDemoAdminProduct,
  deleteDemoProductImage,
  getDemoAdminProductById,
  listDemoAdminCategories,
  listDemoAdminProducts,
  listDemoAdminStocks,
  setDemoCategoryImage,
  setDemoStockQuantity,
  updateDemoAdminCategory,
  updateDemoAdminProduct,
} from '../catalog/demo-admin-store.js';

function requireClient() {
  const client = createServiceClient();
  if (!client) {
    throw new AppError(503, 'CATALOG_UNAVAILABLE', 'Le catalogue est temporairement indisponible.');
  }
  return client;
}

function asArray<T>(value: T | T[] | null | undefined): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

async function uploadRemoteImage(bucket: string, prefix: string, file: IncomingCatalogImage) {
  const client = requireClient();
  const extension = file.originalname.split('.').pop()?.toLowerCase() ?? 'jpg';
  const normalized = extension === 'jpeg' ? 'jpg' : extension;
  const path = `${prefix}/${Date.now()}.${normalized}`;
  const contentType = normalized === 'png' ? 'image/png' : normalized === 'webp' ? 'image/webp' : 'image/jpeg';
  const { error } = await client.storage.from(bucket).upload(path, file.buffer, {
    contentType,
    upsert: false,
  });
  if (error) {
    throw new AppError(500, 'IMAGE_UPLOAD_FAILED', 'Impossible d’enregistrer l’image.');
  }
  return client.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

async function loadSupabaseCategories(): Promise<AdminCategory[]> {
  const client = requireClient();
  const { data, error } = await client
    .from('categories')
    .select('id, slug, name_fr, name_en, description_fr, description_en, image_path, sort_order, is_visible, is_archived')
    .order('sort_order');
  if (error) {
    throw new AppError(500, 'CATEGORY_LIST_FAILED', 'Impossible de charger les catégories.');
  }
  return (data ?? []).map((row) => ({
    id: row.id,
    slug: row.slug,
    nameFr: row.name_fr,
    nameEn: row.name_en,
    descriptionFr: row.description_fr,
    descriptionEn: row.description_en,
    imageSrc: row.image_path,
    sortOrder: row.sort_order,
    isVisible: row.is_visible,
    isArchived: row.is_archived,
  }));
}

function mapSupabaseProduct(row: Record<string, unknown>): AdminProduct {
  const images = asArray(row.product_images as Array<Record<string, unknown>> | null).sort(
    (left, right) => Number(left.sort_order) - Number(right.sort_order),
  );
  const variants = asArray(row.product_variants as Array<Record<string, unknown>> | null);
  const fields = asArray(row.customization_fields as Array<Record<string, unknown>> | null);
  const category = row.categories as { slug?: string } | { slug?: string }[] | null;
  const categorySlug = Array.isArray(category) ? (category[0]?.slug ?? '') : (category?.slug ?? '');
  const mappedImages = images.map((image) => ({
    id: String(image.id),
    src: String(image.storage_path),
    altFr: String(image.alt_fr ?? row.name_fr),
    altEn: String(image.alt_en ?? row.name_en),
    sortOrder: Number(image.sort_order ?? 0),
    isPrimary: Boolean(image.is_primary),
  }));
  const primary = mappedImages.find((image) => image.isPrimary) ?? mappedImages[0];

  return {
    id: String(row.id),
    slug: String(row.slug),
    sku: String(row.sku),
    nameFr: String(row.name_fr),
    nameEn: String(row.name_en),
    shortDescriptionFr: String(row.short_description_fr ?? ''),
    shortDescriptionEn: String(row.short_description_en ?? ''),
    descriptionFr: String(row.description_fr ?? ''),
    descriptionEn: String(row.description_en ?? ''),
    priceMillimes: Number(row.price_millimes),
    promoPriceMillimes: row.promo_price_millimes == null ? null : Number(row.promo_price_millimes),
    categorySlug,
    stockQuantity: Number(row.stock_quantity),
    lowStockThreshold: Number(row.low_stock_threshold ?? 5),
    isCustomizable: Boolean(row.is_customizable),
    isFeatured: Boolean(row.is_featured),
    isNew: Boolean(row.is_new),
    isPublished: Boolean(row.is_published),
    isArchived: Boolean(row.is_archived),
    imageSrc: primary?.src ?? '',
    images: mappedImages,
    variants: variants.map((variant) => {
      const color = variant.colors as { slug?: string } | { slug?: string }[] | null;
      return {
        id: String(variant.id),
        sku: String(variant.sku),
        colorSlug: Array.isArray(color) ? (color[0]?.slug ?? null) : (color?.slug ?? null),
        priceMillimes: variant.price_millimes == null ? null : Number(variant.price_millimes),
        stockQuantity: Number(variant.stock_quantity ?? 0),
      };
    }),
    customizationFields: fields
      .sort((left, right) => Number(left.sort_order) - Number(right.sort_order))
      .map(
        (field): CatalogCustomizationField => ({
          key: String(field.field_key),
          type: field.field_type as CustomizationFieldType,
          labelFr: String(field.label_fr),
          labelEn: String(field.label_en),
          required: Boolean(field.is_required),
          maxLength: field.max_length == null ? null : Number(field.max_length),
          priceDeltaMillimes: Number(field.price_delta_millimes ?? 0),
          defaultValue: field.default_value == null ? null : String(field.default_value),
          acceptedFileTypes: Array.isArray(field.accepted_file_types) ? (field.accepted_file_types as string[]) : null,
          options: asArray(field.customization_options as Array<Record<string, unknown>> | null).map((option) => ({
            value: String(option.value),
            labelFr: String(option.label_fr),
            labelEn: String(option.label_en),
            priceDeltaMillimes: Number(option.price_delta_millimes ?? 0),
          })),
        }),
      ),
  };
}

const PRODUCT_SELECT =
  'id, slug, sku, name_fr, name_en, short_description_fr, short_description_en, description_fr, description_en, price_millimes, promo_price_millimes, stock_quantity, low_stock_threshold, is_customizable, is_featured, is_new, is_published, is_archived, categories!products_category_id_fkey!inner(slug), product_images(id, storage_path, alt_fr, alt_en, sort_order, is_primary), product_variants(id, sku, price_millimes, stock_quantity, is_active, colors(slug)), customization_fields(field_key, field_type, label_fr, label_en, is_required, max_length, price_delta_millimes, default_value, accepted_file_types, sort_order, customization_options(value, label_fr, label_en, price_delta_millimes, sort_order))';

async function categoryIdBySlug(slug: string) {
  const client = requireClient();
  const { data, error } = await client.from('categories').select('id').eq('slug', slug).eq('is_archived', false).maybeSingle();
  if (error || !data) {
    throw new AppError(400, 'CATEGORY_NOT_FOUND', 'Catégorie introuvable.');
  }
  return data.id as string;
}

async function replaceProductRelations(productId: string, input: AdminProductInput) {
  const client = requireClient();
  if (input.variants) {
    await client.from('product_variants').delete().eq('product_id', productId);
    if (input.variants.length) {
      const colors = await client.from('colors').select('id, slug');
      const colorIds = new Map((colors.data ?? []).map((color) => [color.slug, color.id]));
      const { error } = await client.from('product_variants').insert(
        input.variants.map((variant) => ({
          product_id: productId,
          sku: variant.sku,
          color_id: variant.colorSlug ? (colorIds.get(variant.colorSlug) ?? null) : null,
          price_millimes: variant.priceMillimes,
          stock_quantity: variant.stockQuantity,
          is_active: variant.isActive ?? true,
        })),
      );
      if (error) {
        throw new AppError(500, 'VARIANT_SAVE_FAILED', 'Impossible d’enregistrer les variantes.');
      }
    }
  }

  if (input.customizationFields) {
    await client.from('customization_fields').delete().eq('product_id', productId);
    for (const [index, field] of input.customizationFields.entries()) {
      const inserted = await client
        .from('customization_fields')
        .insert({
          product_id: productId,
          field_key: field.key,
          field_type: field.type,
          label_fr: field.labelFr,
          label_en: field.labelEn,
          default_value: field.defaultValue,
          is_required: field.required,
          max_length: field.maxLength,
          price_delta_millimes: field.priceDeltaMillimes,
          sort_order: index,
          accepted_file_types: field.acceptedFileTypes,
        })
        .select('id')
        .single();
      if (inserted.error || !inserted.data) {
        throw new AppError(500, 'CUSTOMIZATION_SAVE_FAILED', 'Impossible d’enregistrer les personnalisations.');
      }
      if (field.options.length) {
        const options = await client.from('customization_options').insert(
          field.options.map((option, optionIndex) => ({
            field_id: inserted.data.id,
            value: option.value,
            label_fr: option.labelFr,
            label_en: option.labelEn,
            price_delta_millimes: option.priceDeltaMillimes,
            sort_order: optionIndex,
          })),
        );
        if (options.error) {
          throw new AppError(500, 'CUSTOMIZATION_SAVE_FAILED', 'Impossible d’enregistrer les personnalisations.');
        }
      }
    }
  }
}

export async function listAdminCategories() {
  return isSupabaseConfigured() ? loadSupabaseCategories() : listDemoAdminCategories();
}

export async function createAdminCategory(input: AdminCategoryInput) {
  if (!isSupabaseConfigured()) {
    return createDemoAdminCategory(input);
  }
  const client = requireClient();
  const { data, error } = await client
    .from('categories')
    .insert({
      slug: input.slug,
      name_fr: input.nameFr,
      name_en: input.nameEn,
      description_fr: input.descriptionFr ?? null,
      description_en: input.descriptionEn ?? null,
      sort_order: input.sortOrder ?? 0,
      is_visible: input.isVisible ?? true,
    })
    .select('id, slug, name_fr, name_en, description_fr, description_en, image_path, sort_order, is_visible, is_archived')
    .single();
  if (error || !data) {
    throw new AppError(500, 'CATEGORY_CREATE_FAILED', 'Impossible de créer la catégorie.');
  }
  return (await loadSupabaseCategories()).find((item) => item.id === data.id)!;
}

export async function updateAdminCategory(id: string, input: AdminCategoryInput) {
  if (!isSupabaseConfigured()) {
    return updateDemoAdminCategory(id, input);
  }
  const client = requireClient();
  const { error } = await client
    .from('categories')
    .update({
      slug: input.slug,
      name_fr: input.nameFr,
      name_en: input.nameEn,
      description_fr: input.descriptionFr ?? null,
      description_en: input.descriptionEn ?? null,
      sort_order: input.sortOrder ?? 0,
      is_visible: input.isVisible ?? true,
    })
    .eq('id', id);
  if (error) {
    throw new AppError(500, 'CATEGORY_UPDATE_FAILED', 'Impossible de mettre à jour la catégorie.');
  }
  const category = (await loadSupabaseCategories()).find((item) => item.id === id);
  if (!category) {
    throw new AppError(404, 'CATEGORY_NOT_FOUND', 'Catégorie introuvable.');
  }
  return category;
}

export async function archiveAdminCategory(id: string) {
  if (!isSupabaseConfigured()) {
    return archiveDemoAdminCategory(id);
  }
  const client = requireClient();
  const { error } = await client.from('categories').update({ is_archived: true, is_visible: false }).eq('id', id);
  if (error) {
    throw new AppError(500, 'CATEGORY_ARCHIVE_FAILED', 'Impossible d’archiver la catégorie.');
  }
  return { id };
}

export async function uploadAdminCategoryImage(id: string, file: IncomingCatalogImage) {
  validateCatalogImage(file);
  const src = isSupabaseConfigured()
    ? await uploadRemoteImage('category-images', id, file)
    : storeCatalogImage(`category-${id}`, file);
  if (!isSupabaseConfigured()) {
    return setDemoCategoryImage(id, src);
  }
  const client = requireClient();
  const { error } = await client.from('categories').update({ image_path: src }).eq('id', id);
  if (error) {
    throw new AppError(500, 'IMAGE_UPLOAD_FAILED', 'Impossible d’enregistrer l’image.');
  }
  return (await loadSupabaseCategories()).find((item) => item.id === id);
}

export async function listAdminProducts(query: { q?: string | undefined; page?: number | undefined; limit?: number | undefined }): Promise<AdminProductList> {
  if (!isSupabaseConfigured()) {
    return listDemoAdminProducts(query);
  }
  const client = requireClient();
  const { data, error } = await client.from('products').select(PRODUCT_SELECT).order('created_at', { ascending: false });
  if (error) {
    throw new AppError(500, 'PRODUCT_LIST_FAILED', 'Impossible de charger les produits.');
  }
  const search = query.q?.toLowerCase();
  const items = (data ?? [])
    .map((row) => mapSupabaseProduct(row as Record<string, unknown>))
    .filter((product) => {
      if (!search) return true;
      return (
        product.nameFr.toLowerCase().includes(search) ||
        product.nameEn.toLowerCase().includes(search) ||
        product.sku.toLowerCase().includes(search) ||
        product.slug.toLowerCase().includes(search) ||
        product.categorySlug.toLowerCase().includes(search)
      );
    });
  const page = query.page ?? 1;
  const limit = query.limit ?? 10;
  const total = items.length;
  return {
    items: items.slice((page - 1) * limit, page * limit),
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getAdminProduct(id: string) {
  if (!isSupabaseConfigured()) {
    const product = getDemoAdminProductById(id);
    if (!product) {
      throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Produit introuvable.');
    }
    return product;
  }
  const client = requireClient();
  const { data, error } = await client.from('products').select(PRODUCT_SELECT).eq('id', id).maybeSingle();
  if (error) {
    throw new AppError(500, 'PRODUCT_LOAD_FAILED', 'Impossible de charger le produit.');
  }
  if (!data) {
    throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Produit introuvable.');
  }
  return mapSupabaseProduct(data as Record<string, unknown>);
}

export async function createAdminProduct(input: AdminProductInput) {
  if (!isSupabaseConfigured()) {
    return createDemoAdminProduct(input);
  }
  const client = requireClient();
  const categoryId = await categoryIdBySlug(input.categorySlug);
  const { data, error } = await client
    .from('products')
    .insert({
      category_id: categoryId,
      sku: input.sku,
      slug: input.slug,
      name_fr: input.nameFr,
      name_en: input.nameEn,
      short_description_fr: input.shortDescriptionFr,
      short_description_en: input.shortDescriptionEn,
      description_fr: input.descriptionFr,
      description_en: input.descriptionEn,
      price_millimes: input.priceMillimes,
      promo_price_millimes: input.promoPriceMillimes ?? null,
      stock_quantity: input.stockQuantity,
      low_stock_threshold: input.lowStockThreshold ?? 5,
      is_customizable: input.isCustomizable ?? false,
      is_featured: input.isFeatured ?? false,
      is_new: input.isNew ?? false,
      is_published: false,
    })
    .select('id')
    .single();
  if (error || !data) {
    throw new AppError(500, 'PRODUCT_CREATE_FAILED', 'Impossible de créer le produit.');
  }
  await replaceProductRelations(data.id, input);
  return getAdminProduct(data.id);
}

export async function updateAdminProduct(id: string, input: AdminProductInput) {
  if (!isSupabaseConfigured()) {
    return updateDemoAdminProduct(id, input);
  }
  const current = await getAdminProduct(id);
  if (input.isPublished && current.images.length === 0) {
    throw new AppError(400, 'IMAGE_REQUIRED', 'Importez au moins une image avant de publier le produit.');
  }
  const client = requireClient();
  const categoryId = await categoryIdBySlug(input.categorySlug);
  const { error } = await client
    .from('products')
    .update({
      category_id: categoryId,
      sku: input.sku,
      slug: input.slug,
      name_fr: input.nameFr,
      name_en: input.nameEn,
      short_description_fr: input.shortDescriptionFr,
      short_description_en: input.shortDescriptionEn,
      description_fr: input.descriptionFr,
      description_en: input.descriptionEn,
      price_millimes: input.priceMillimes,
      promo_price_millimes: input.promoPriceMillimes ?? null,
      stock_quantity: input.stockQuantity,
      low_stock_threshold: input.lowStockThreshold ?? current.lowStockThreshold,
      is_customizable: input.isCustomizable ?? current.isCustomizable,
      is_featured: input.isFeatured ?? current.isFeatured,
      is_new: input.isNew ?? current.isNew,
      is_published: input.isPublished ?? current.isPublished,
    })
    .eq('id', id);
  if (error) {
    throw new AppError(500, 'PRODUCT_UPDATE_FAILED', 'Impossible de mettre à jour le produit.');
  }
  await replaceProductRelations(id, input);
  return getAdminProduct(id);
}

export async function archiveAdminProduct(id: string) {
  if (!isSupabaseConfigured()) {
    return archiveDemoAdminProduct(id);
  }
  const client = requireClient();
  const { error } = await client.from('products').update({ is_archived: true, is_published: false }).eq('id', id);
  if (error) {
    throw new AppError(500, 'PRODUCT_ARCHIVE_FAILED', 'Impossible d’archiver le produit.');
  }
  return { id };
}

export async function uploadAdminProductImage(id: string, file: IncomingCatalogImage) {
  validateCatalogImage(file);
  if (!isSupabaseConfigured()) {
    return addDemoProductImage(id, storeCatalogImage(`product-${id}`, file));
  }
  const product = await getAdminProduct(id);
  const src = await uploadRemoteImage('product-images', id, file);
  const client = requireClient();
  const { error } = await client.from('product_images').insert({
    product_id: id,
    storage_path: src,
    alt_fr: product.nameFr,
    alt_en: product.nameEn,
    sort_order: product.images.length,
    is_primary: product.images.length === 0,
  });
  if (error) {
    throw new AppError(500, 'IMAGE_UPLOAD_FAILED', 'Impossible d’enregistrer l’image.');
  }
  return getAdminProduct(id);
}

export async function deleteAdminProductImage(productId: string, imageId: string) {
  if (!isSupabaseConfigured()) {
    return deleteDemoProductImage(productId, imageId);
  }
  const client = requireClient();
  const { error } = await client.from('product_images').delete().eq('id', imageId).eq('product_id', productId);
  if (error) {
    throw new AppError(500, 'IMAGE_DELETE_FAILED', 'Impossible de supprimer l’image.');
  }
  return getAdminProduct(productId);
}

export async function listAdminStocks(): Promise<AdminStockRow[]> {
  if (!isSupabaseConfigured()) {
    return listDemoAdminStocks();
  }
  const products = await listAdminProducts({ page: 1, limit: 48 });
  const items = [...products.items];
  for (let page = 2; page <= products.totalPages; page += 1) {
    items.push(...(await listAdminProducts({ page, limit: 48 })).items);
  }
  return items
    .filter((product) => !product.isArchived)
    .map((product) => ({
      id: product.id,
      slug: product.slug,
      sku: product.sku,
      nameFr: product.nameFr,
      nameEn: product.nameEn,
      stockQuantity: product.stockQuantity,
      lowStockThreshold: product.lowStockThreshold,
    }));
}

export async function updateAdminStock(id: string, stockQuantity: number) {
  if (!isSupabaseConfigured()) {
    if (!setDemoStockQuantity(id, stockQuantity)) {
      throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Produit introuvable.');
    }
    return getAdminProduct(id);
  }
  const client = requireClient();
  const { error } = await client.from('products').update({ stock_quantity: stockQuantity }).eq('id', id);
  if (error) {
    throw new AppError(500, 'STOCK_UPDATE_FAILED', 'Impossible de mettre à jour le stock.');
  }
  return getAdminProduct(id);
}
