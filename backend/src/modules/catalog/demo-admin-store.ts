import { randomUUID } from 'node:crypto';
import type {
  AdminCategory,
  AdminCategoryInput,
  AdminProduct,
  AdminProductImage,
  AdminProductInput,
  CatalogCustomizationField,
  CatalogProduct,
  CatalogProductDetail,
  CatalogVariant,
} from '@printi/shared';
import { AppError } from '../../middlewares/error-handler.js';
import { demoCatalogProducts, demoCategories } from './demo-catalog.js';
import { getDemoProductDetail } from './demo-product-details.js';

const categories: AdminCategory[] = demoCategories.map((category) => ({
  ...category,
  imageSrc: null,
  isVisible: true,
  isArchived: false,
}));

function seedProduct(product: CatalogProduct): AdminProduct {
  const detail = getDemoProductDetail(product);
  return {
    id: product.id,
    slug: product.slug,
    sku: product.sku,
    nameFr: product.nameFr,
    nameEn: product.nameEn,
    shortDescriptionFr: product.shortDescriptionFr,
    shortDescriptionEn: product.shortDescriptionEn,
    descriptionFr: detail.descriptionFr,
    descriptionEn: detail.descriptionEn,
    priceMillimes: product.priceMillimes,
    promoPriceMillimes: product.promoPriceMillimes,
    categorySlug: product.categorySlug,
    stockQuantity: product.stockQuantity,
    lowStockThreshold: 5,
    isCustomizable: product.isCustomizable,
    isFeatured: product.isFeatured,
    isNew: product.isNew,
    isPublished: true,
    isArchived: false,
    imageSrc: product.imageSrc,
    images: detail.images.map((image, index) => ({
      id: `${product.id}-img-${index + 1}`,
      src: image.src,
      altFr: image.altFr,
      altEn: image.altEn,
      sortOrder: index,
      isPrimary: index === 0,
    })),
    variants: detail.variants.map((variant) => ({ ...variant })),
    customizationFields: detail.customizationFields.map((field) => ({
      ...field,
      options: field.options.map((option) => ({ ...option })),
    })),
  };
}

const products: AdminProduct[] = demoCatalogProducts.map(seedProduct);

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function primaryImage(product: AdminProduct) {
  return product.images.find((image) => image.isPrimary) ?? product.images[0];
}

function refreshImage(product: AdminProduct) {
  product.imageSrc = primaryImage(product)?.src ?? '';
}

function toPublicProduct(product: AdminProduct): CatalogProduct {
  return {
    id: product.id,
    slug: product.slug,
    sku: product.sku,
    nameFr: product.nameFr,
    nameEn: product.nameEn,
    shortDescriptionFr: product.shortDescriptionFr,
    shortDescriptionEn: product.shortDescriptionEn,
    priceMillimes: product.priceMillimes,
    promoPriceMillimes: product.promoPriceMillimes,
    imageSrc: product.imageSrc,
    categorySlug: product.categorySlug,
    stockQuantity: product.stockQuantity,
    isCustomizable: product.isCustomizable,
    isFeatured: product.isFeatured,
    isNew: product.isNew,
    colorSlugs: [...new Set(product.variants.filter((variant) => variant.colorSlug).map((variant) => variant.colorSlug as string))],
  };
}

function assertCategory(slug: string) {
  const category = categories.find((item) => item.slug === slug && !item.isArchived);
  if (!category) {
    throw new AppError(400, 'CATEGORY_NOT_FOUND', 'Catégorie introuvable.');
  }
}

function assertUniqueProduct(input: { slug: string; sku: string }, exceptId?: string) {
  if (products.some((item) => item.slug === input.slug && item.id !== exceptId)) {
    throw new AppError(409, 'SLUG_TAKEN', 'Ce slug produit est déjà utilisé.');
  }
  if (products.some((item) => item.sku === input.sku && item.id !== exceptId)) {
    throw new AppError(409, 'SKU_TAKEN', 'Ce SKU est déjà utilisé.');
  }
}

function mapVariants(productId: string, sku: string, variants: AdminProductInput['variants']): CatalogVariant[] {
  if (!variants?.length) {
    return [];
  }
  return variants.map((variant, index) => ({
    id: variant.id ?? `${productId}-var-${index + 1}`,
    sku: variant.sku || `${sku}-${index + 1}`,
    colorSlug: variant.colorSlug,
    priceMillimes: variant.priceMillimes,
    stockQuantity: variant.stockQuantity,
  }));
}

function mapFields(fields: AdminProductInput['customizationFields']): CatalogCustomizationField[] {
  return (fields ?? []).map((field) => ({
    key: field.key,
    type: field.type,
    labelFr: field.labelFr,
    labelEn: field.labelEn,
    required: field.required,
    maxLength: field.maxLength,
    priceDeltaMillimes: field.priceDeltaMillimes,
    defaultValue: field.defaultValue,
    acceptedFileTypes: field.acceptedFileTypes,
    options: field.options,
  }));
}

export function listDemoPublicCategories() {
  return categories
    .filter((category) => category.isVisible && !category.isArchived)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((category) => ({
      id: category.id,
      slug: category.slug,
      nameFr: category.nameFr,
      nameEn: category.nameEn,
      descriptionFr: category.descriptionFr,
      descriptionEn: category.descriptionEn,
      sortOrder: category.sortOrder,
    }));
}

export function listDemoPublicProducts() {
  return products.filter((product) => product.isPublished && !product.isArchived).map(toPublicProduct);
}

export function getDemoAdminProductById(id: string) {
  return products.find((product) => product.id === id) ?? null;
}

export function getDemoAdminProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug) ?? null;
}

export function getDemoPublicProductDetail(slug: string): CatalogProductDetail {
  const product = products.find((item) => item.slug === slug && item.isPublished && !item.isArchived);
  if (!product) {
    throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Produit introuvable.');
  }

  const similar = listDemoPublicProducts()
    .filter((item) => item.categorySlug === product.categorySlug && item.id !== product.id)
    .slice(0, 4);
  const isNfc = ['cartes-nfc', 'porte-cles-nfc', 'plaques-nfc'].includes(product.categorySlug);

  return {
    ...toPublicProduct(product),
    descriptionFr: product.descriptionFr,
    descriptionEn: product.descriptionEn,
    images: product.images.map((image) => ({ src: image.src, altFr: image.altFr, altEn: image.altEn })),
    variants: product.variants,
    customizationFields: product.customizationFields,
    specsFr: [`SKU : ${product.sku}`, `Stock : ${product.stockQuantity}`],
    specsEn: [`SKU: ${product.sku}`, `Stock: ${product.stockQuantity}`],
    highlightsFr: ['Fabrication locale en Tunisie', 'Paiement à la livraison'],
    highlightsEn: ['Made locally in Tunisia', 'Cash on delivery'],
    nfcFr: isNfc ? 'Compatible avec les smartphones Android et les iPhone récents équipés du NFC.' : null,
    nfcEn: isNfc ? 'Compatible with Android smartphones and recent NFC iPhones.' : null,
    similar,
  };
}

export function getDemoStockQuantity(productId: string, fallback: number) {
  return products.find((product) => product.id === productId)?.stockQuantity ?? fallback;
}

export function setDemoStockQuantity(productId: string, quantity: number) {
  const product = products.find((item) => item.id === productId);
  if (!product) {
    return false;
  }
  product.stockQuantity = quantity;
  for (const variant of product.variants) {
    variant.stockQuantity = quantity;
  }
  return true;
}

export function decrementDemoStockQuantity(productId: string, quantity: number) {
  const product = products.find((item) => item.id === productId);
  if (!product || quantity > product.stockQuantity) {
    return false;
  }
  product.stockQuantity -= quantity;
  for (const variant of product.variants) {
    variant.stockQuantity = Math.max(0, variant.stockQuantity - quantity);
  }
  return true;
}

export function incrementDemoStockQuantity(productId: string, quantity: number) {
  const product = products.find((item) => item.id === productId);
  if (!product) {
    return false;
  }
  product.stockQuantity += quantity;
  for (const variant of product.variants) {
    variant.stockQuantity += quantity;
  }
  return true;
}

export function listDemoAdminCategories() {
  return [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
}

export function createDemoAdminCategory(input: AdminCategoryInput) {
  const slug = slugify(input.slug || input.nameFr);
  if (categories.some((item) => item.slug === slug)) {
    throw new AppError(409, 'SLUG_TAKEN', 'Ce slug de catégorie est déjà utilisé.');
  }
  const category: AdminCategory = {
    id: randomUUID(),
    slug,
    nameFr: input.nameFr,
    nameEn: input.nameEn,
    descriptionFr: input.descriptionFr ?? null,
    descriptionEn: input.descriptionEn ?? null,
    imageSrc: null,
    sortOrder: input.sortOrder ?? categories.length + 1,
    isVisible: input.isVisible ?? true,
    isArchived: false,
  };
  categories.push(category);
  return category;
}

export function updateDemoAdminCategory(id: string, input: AdminCategoryInput) {
  const category = categories.find((item) => item.id === id);
  if (!category) {
    throw new AppError(404, 'CATEGORY_NOT_FOUND', 'Catégorie introuvable.');
  }
  const slug = slugify(input.slug || input.nameFr);
  if (categories.some((item) => item.slug === slug && item.id !== id)) {
    throw new AppError(409, 'SLUG_TAKEN', 'Ce slug de catégorie est déjà utilisé.');
  }
  const previousSlug = category.slug;
  category.slug = slug;
  category.nameFr = input.nameFr;
  category.nameEn = input.nameEn;
  category.descriptionFr = input.descriptionFr ?? null;
  category.descriptionEn = input.descriptionEn ?? null;
  category.sortOrder = input.sortOrder ?? category.sortOrder;
  category.isVisible = input.isVisible ?? category.isVisible;
  if (previousSlug !== slug) {
    for (const product of products) {
      if (product.categorySlug === previousSlug) {
        product.categorySlug = slug;
      }
    }
  }
  return category;
}

export function archiveDemoAdminCategory(id: string) {
  const category = categories.find((item) => item.id === id);
  if (!category) {
    throw new AppError(404, 'CATEGORY_NOT_FOUND', 'Catégorie introuvable.');
  }
  if (products.some((product) => product.categorySlug === category.slug && !product.isArchived)) {
    throw new AppError(400, 'CATEGORY_IN_USE', 'Cette catégorie contient encore des produits.');
  }
  category.isArchived = true;
  category.isVisible = false;
  return category;
}

export function setDemoCategoryImage(id: string, imageSrc: string) {
  const category = categories.find((item) => item.id === id);
  if (!category) {
    throw new AppError(404, 'CATEGORY_NOT_FOUND', 'Catégorie introuvable.');
  }
  category.imageSrc = imageSrc;
  return category;
}

export function listDemoAdminProducts(query: { q?: string | undefined; page?: number | undefined; limit?: number | undefined }) {
  const search = query.q?.toLowerCase();
  const filtered = products.filter((product) => {
    if (!search) return true;
    return (
      product.nameFr.toLowerCase().includes(search) ||
      product.nameEn.toLowerCase().includes(search) ||
      product.sku.toLowerCase().includes(search) ||
      product.slug.toLowerCase().includes(search)
    );
  });
  const page = query.page ?? 1;
  const limit = query.limit ?? 10;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  return {
    items: filtered.slice(start, start + limit),
    page,
    limit,
    total,
    totalPages,
  };
}

export function createDemoAdminProduct(input: AdminProductInput) {
  const slug = slugify(input.slug || input.nameFr);
  assertUniqueProduct({ slug, sku: input.sku });
  assertCategory(input.categorySlug);
  if (input.promoPriceMillimes != null && input.promoPriceMillimes > input.priceMillimes) {
    throw new AppError(400, 'INVALID_PRICE', 'Le prix promo doit être inférieur ou égal au prix.');
  }
  const id = randomUUID();
  const product: AdminProduct = {
    id,
    slug,
    sku: input.sku,
    nameFr: input.nameFr,
    nameEn: input.nameEn,
    shortDescriptionFr: input.shortDescriptionFr,
    shortDescriptionEn: input.shortDescriptionEn,
    descriptionFr: input.descriptionFr,
    descriptionEn: input.descriptionEn,
    priceMillimes: input.priceMillimes,
    promoPriceMillimes: input.promoPriceMillimes ?? null,
    categorySlug: input.categorySlug,
    stockQuantity: input.stockQuantity,
    lowStockThreshold: input.lowStockThreshold ?? 5,
    isCustomizable: input.isCustomizable ?? false,
    isFeatured: input.isFeatured ?? false,
    isNew: input.isNew ?? false,
    isPublished: false,
    isArchived: false,
    imageSrc: '',
    images: [],
    variants: mapVariants(id, input.sku, input.variants),
    customizationFields: mapFields(input.customizationFields),
  };
  products.unshift(product);
  return product;
}

export function updateDemoAdminProduct(id: string, input: AdminProductInput) {
  const product = products.find((item) => item.id === id);
  if (!product) {
    throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Produit introuvable.');
  }
  const slug = slugify(input.slug || input.nameFr);
  assertUniqueProduct({ slug, sku: input.sku }, id);
  assertCategory(input.categorySlug);
  if (input.promoPriceMillimes != null && input.promoPriceMillimes > input.priceMillimes) {
    throw new AppError(400, 'INVALID_PRICE', 'Le prix promo doit être inférieur ou égal au prix.');
  }
  if (input.isPublished && product.images.length === 0) {
    throw new AppError(400, 'IMAGE_REQUIRED', 'Importez au moins une image avant de publier le produit.');
  }
  product.slug = slug;
  product.sku = input.sku;
  product.nameFr = input.nameFr;
  product.nameEn = input.nameEn;
  product.shortDescriptionFr = input.shortDescriptionFr;
  product.shortDescriptionEn = input.shortDescriptionEn;
  product.descriptionFr = input.descriptionFr;
  product.descriptionEn = input.descriptionEn;
  product.priceMillimes = input.priceMillimes;
  product.promoPriceMillimes = input.promoPriceMillimes ?? null;
  product.categorySlug = input.categorySlug;
  product.stockQuantity = input.stockQuantity;
  product.lowStockThreshold = input.lowStockThreshold ?? product.lowStockThreshold;
  product.isCustomizable = input.isCustomizable ?? product.isCustomizable;
  product.isFeatured = input.isFeatured ?? product.isFeatured;
  product.isNew = input.isNew ?? product.isNew;
  product.isPublished = input.isPublished ?? product.isPublished;
  if (input.variants) {
    product.variants = mapVariants(id, input.sku, input.variants);
  }
  if (input.customizationFields) {
    product.customizationFields = mapFields(input.customizationFields);
  }
  return product;
}

export function archiveDemoAdminProduct(id: string) {
  const product = products.find((item) => item.id === id);
  if (!product) {
    throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Produit introuvable.');
  }
  product.isArchived = true;
  product.isPublished = false;
  return product;
}

export function addDemoProductImage(id: string, src: string) {
  const product = products.find((item) => item.id === id);
  if (!product) {
    throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Produit introuvable.');
  }
  const image: AdminProductImage = {
    id: randomUUID(),
    src,
    altFr: product.nameFr,
    altEn: product.nameEn,
    sortOrder: product.images.length,
    isPrimary: product.images.length === 0,
  };
  product.images.push(image);
  refreshImage(product);
  return product;
}

export function deleteDemoProductImage(productId: string, imageId: string) {
  const product = products.find((item) => item.id === productId);
  if (!product) {
    throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Produit introuvable.');
  }
  product.images = product.images.filter((image) => image.id !== imageId);
  if (product.images.length && !product.images.some((image) => image.isPrimary)) {
    product.images[0]!.isPrimary = true;
  }
  if (product.images.length === 0) {
    product.isPublished = false;
  }
  refreshImage(product);
  return product;
}

export function listDemoAdminStocks() {
  return products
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
