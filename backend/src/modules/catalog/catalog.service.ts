import type {
  CatalogCategory,
  CatalogColor,
  CatalogCustomizationField,
  CatalogProduct,
  CatalogProductDetail,
  CatalogProductList,
  CatalogProductQuery,
  CatalogQuoteRequest,
  CatalogSort,
  CustomizationFieldType,
} from '@printi/shared';
import { AppError } from '../../middlewares/error-handler.js';
import { createAnonClient, isSupabaseConfigured } from '../../config/supabase.js';
import { demoColors } from './demo-catalog.js';
import { getDemoPublicProductDetail, listDemoPublicCategories, listDemoPublicProducts } from './demo-admin-store.js';
import { quoteProduct } from './catalog.quote.js';

const NFC_CATEGORIES = ['cartes-nfc', 'porte-cles-nfc', 'plaques-nfc'];

function sellingPrice(product: CatalogProduct) {
  return product.promoPriceMillimes ?? product.priceMillimes;
}

function matchesCategory(product: CatalogProduct, category?: string) {
  if (!category) return true;
  if (category === 'nfc') return NFC_CATEGORIES.includes(product.categorySlug);
  return product.categorySlug === category;
}

function sortProducts(products: CatalogProduct[], sort: CatalogSort = 'popular') {
  const copy = [...products];

  copy.sort((left, right) => {
    if (sort === 'price-asc') return sellingPrice(left) - sellingPrice(right);
    if (sort === 'price-desc') return sellingPrice(right) - sellingPrice(left);
    if (sort === 'new') return Number(right.isNew) - Number(left.isNew);
    return Number(right.isFeatured) - Number(left.isFeatured) || right.stockQuantity - left.stockQuantity;
  });

  return copy;
}

function filterProducts(products: CatalogProduct[], query: CatalogProductQuery) {
  const search = query.q?.toLowerCase();

  return products.filter((product) => {
    const price = sellingPrice(product);
    const matchesSearch =
      !search ||
      product.nameFr.toLowerCase().includes(search) ||
      product.nameEn.toLowerCase().includes(search) ||
      product.sku.toLowerCase().includes(search);
    const matchesMin = query.minPrice === undefined || price >= query.minPrice;
    const matchesMax = query.maxPrice === undefined || price <= query.maxPrice;
    const matchesColor = !query.color || product.colorSlugs.includes(query.color);
    const matchesStock = !query.inStock || product.stockQuantity > 0;
    const matchesFeatured = query.featured === undefined || product.isFeatured === query.featured;
    const matchesNew = query.isNew === undefined || product.isNew === query.isNew;

    return (
      matchesSearch &&
      matchesCategory(product, query.category) &&
      matchesMin &&
      matchesMax &&
      matchesColor &&
      matchesStock &&
      matchesFeatured &&
      matchesNew
    );
  });
}

function paginate(products: CatalogProduct[], query: CatalogProductQuery): CatalogProductList {
  const page = query.page ?? 1;
  const limit = query.limit ?? 9;
  const total = products.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const prices = products.map(sellingPrice);

  return {
    items: products.slice(start, start + limit),
    page,
    limit,
    total,
    totalPages,
    minPriceMillimes: prices.length ? Math.min(...prices) : 0,
    maxPriceMillimes: prices.length ? Math.max(...prices) : 0,
  };
}

async function loadFromSupabase(): Promise<{
  categories: CatalogCategory[];
  colors: CatalogColor[];
  products: CatalogProduct[];
} | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const client = createAnonClient();
  if (!client) {
    return null;
  }

  const [categoriesResult, colorsResult, productsResult] = await Promise.all([
    client
      .from('categories')
      .select('id, slug, name_fr, name_en, description_fr, description_en, sort_order')
      .eq('is_visible', true)
      .eq('is_archived', false)
      .order('sort_order'),
    client.from('colors').select('id, slug, name_fr, name_en, hex').order('name_fr'),
    client
      .from('products')
      .select(
        'id, slug, sku, name_fr, name_en, short_description_fr, short_description_en, price_millimes, promo_price_millimes, stock_quantity, is_customizable, is_featured, is_new, categories!products_category_id_fkey!inner(slug), product_images(storage_path, is_primary), product_variants(colors(slug))',
      )
      .eq('is_published', true)
      .eq('is_archived', false),
  ]);

  if (categoriesResult.error || colorsResult.error || productsResult.error) {
    throw new AppError(503, 'CATALOG_UNAVAILABLE', 'Le catalogue est temporairement indisponible.');
  }

  return {
    categories: (categoriesResult.data ?? []).map((row) => ({
      id: row.id,
      slug: row.slug,
      nameFr: row.name_fr,
      nameEn: row.name_en,
      descriptionFr: row.description_fr,
      descriptionEn: row.description_en,
      sortOrder: row.sort_order,
    })),
    colors: (colorsResult.data ?? []).map((row) => ({
      id: row.id,
      slug: row.slug,
      nameFr: row.name_fr,
      nameEn: row.name_en,
      hex: row.hex,
    })),
    products: (productsResult.data ?? []).map((row) => {
      const images = Array.isArray(row.product_images) ? row.product_images : [];
      const primary = images.find((image) => image.is_primary) ?? images[0];
      const variants = Array.isArray(row.product_variants) ? row.product_variants : [];
      const colorSlugs = variants
        .map((variant) => {
          const color = variant.colors as { slug?: string } | { slug?: string }[] | null;
          if (Array.isArray(color)) return color[0]?.slug;
          return color?.slug;
        })
        .filter((slug): slug is string => Boolean(slug));
      const category = row.categories as { slug?: string } | { slug?: string }[] | null;
      const categorySlug = Array.isArray(category) ? category[0]?.slug : category?.slug;

      return {
        id: row.id,
        slug: row.slug,
        sku: row.sku,
        nameFr: row.name_fr,
        nameEn: row.name_en,
        shortDescriptionFr: row.short_description_fr ?? '',
        shortDescriptionEn: row.short_description_en ?? '',
        priceMillimes: row.price_millimes,
        promoPriceMillimes: row.promo_price_millimes,
        imageSrc: primary?.storage_path ?? `/images/${row.slug}.jpg`,
        categorySlug: categorySlug ?? '',
        stockQuantity: row.stock_quantity,
        isCustomizable: row.is_customizable,
        isFeatured: row.is_featured,
        isNew: row.is_new,
        colorSlugs: [...new Set(colorSlugs)],
      };
    }),
  };
}

async function loadCatalog() {
  const remote = await loadFromSupabase();
  if (remote) {
    return remote;
  }

  return {
    categories: listDemoPublicCategories(),
    colors: demoColors,
    products: listDemoPublicProducts(),
  };
}

export async function listCategories() {
  const catalog = await loadCatalog();
  return catalog.categories;
}

export async function listColors() {
  const catalog = await loadCatalog();
  return catalog.colors;
}

export async function listProducts(query: CatalogProductQuery) {
  const catalog = await loadCatalog();
  const filtered = sortProducts(filterProducts(catalog.products, query), query.sort);
  return paginate(filtered, query);
}

function asArray<T>(value: T | T[] | null | undefined): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

async function loadDetailFromSupabase(slug: string): Promise<CatalogProductDetail> {
  const client = createAnonClient();
  if (!client) {
    throw new AppError(503, 'CATALOG_UNAVAILABLE', 'Le catalogue est temporairement indisponible.');
  }

  const { data, error } = await client
    .from('products')
    .select(
      'id, slug, sku, name_fr, name_en, short_description_fr, short_description_en, description_fr, description_en, price_millimes, promo_price_millimes, stock_quantity, is_customizable, is_featured, is_new, categories!products_category_id_fkey!inner(slug), product_images(storage_path, alt_fr, alt_en, sort_order, is_primary), product_variants(id, sku, price_millimes, stock_quantity, is_active, colors(slug)), customization_fields(field_key, field_type, label_fr, label_en, is_required, max_length, price_delta_millimes, default_value, accepted_file_types, sort_order, customization_options(value, label_fr, label_en, price_delta_millimes, sort_order))',
    )
    .eq('slug', slug)
    .eq('is_published', true)
    .eq('is_archived', false)
    .maybeSingle();

  if (error) {
    throw new AppError(503, 'CATALOG_UNAVAILABLE', 'Le catalogue est temporairement indisponible.');
  }

  if (!data) {
    throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Produit introuvable.');
  }

  const images = asArray(data.product_images).sort((left, right) => left.sort_order - right.sort_order);
  const primary = images.find((image) => image.is_primary) ?? images[0];
  const variants = asArray(data.product_variants).filter((variant) => variant.is_active);
  const colorSlugs = variants
    .map((variant) => {
      const color = variant.colors as { slug?: string } | { slug?: string }[] | null;
      if (Array.isArray(color)) return color[0]?.slug;
      return color?.slug;
    })
    .filter((item): item is string => Boolean(item));
  const category = data.categories as { slug?: string } | { slug?: string }[] | null;
  const categorySlug = Array.isArray(category) ? (category[0]?.slug ?? '') : (category?.slug ?? '');
  const fields = asArray(data.customization_fields)
    .sort((left, right) => left.sort_order - right.sort_order)
    .map((field): CatalogCustomizationField => ({
      key: field.field_key,
      type: field.field_type as CustomizationFieldType,
      labelFr: field.label_fr,
      labelEn: field.label_en,
      required: field.is_required,
      maxLength: field.max_length,
      priceDeltaMillimes: field.price_delta_millimes,
      defaultValue: field.default_value,
      acceptedFileTypes: field.accepted_file_types,
      options: asArray(field.customization_options)
        .sort((left, right) => left.sort_order - right.sort_order)
        .map((option) => ({
          value: option.value,
          labelFr: option.label_fr,
          labelEn: option.label_en,
          priceDeltaMillimes: option.price_delta_millimes,
        })),
    }));

  const catalog = await loadCatalog();
  const similar = catalog.products
    .filter((item) => item.categorySlug === categorySlug && item.slug !== slug)
    .slice(0, 4);

  return {
    id: data.id,
    slug: data.slug,
    sku: data.sku,
    nameFr: data.name_fr,
    nameEn: data.name_en,
    shortDescriptionFr: data.short_description_fr ?? '',
    shortDescriptionEn: data.short_description_en ?? '',
    priceMillimes: data.price_millimes,
    promoPriceMillimes: data.promo_price_millimes,
    imageSrc: primary?.storage_path ?? `/images/${data.slug}.jpg`,
    categorySlug,
    stockQuantity: data.stock_quantity,
    isCustomizable: data.is_customizable,
    isFeatured: data.is_featured,
    isNew: data.is_new,
    colorSlugs: [...new Set(colorSlugs)],
    descriptionFr: data.description_fr ?? data.short_description_fr ?? '',
    descriptionEn: data.description_en ?? data.short_description_en ?? '',
    images: (images.length ? images : [{ storage_path: `/images/${data.slug}.jpg`, alt_fr: data.name_fr, alt_en: data.name_en }]).map(
      (image) => ({
        src: image.storage_path,
        altFr: image.alt_fr ?? data.name_fr,
        altEn: image.alt_en ?? data.name_en,
      }),
    ),
    variants: variants.map((variant) => {
      const color = variant.colors as { slug?: string } | { slug?: string }[] | null;
      return {
        id: variant.id,
        sku: variant.sku,
        colorSlug: Array.isArray(color) ? (color[0]?.slug ?? null) : (color?.slug ?? null),
        priceMillimes: variant.price_millimes,
        stockQuantity: variant.stock_quantity,
      };
    }),
    customizationFields: fields,
    specsFr: [`SKU : ${data.sku}`, `Stock : ${data.stock_quantity}`],
    specsEn: [`SKU: ${data.sku}`, `Stock: ${data.stock_quantity}`],
    highlightsFr: ['Fabrication locale en Tunisie', 'Paiement à la livraison'],
    highlightsEn: ['Made locally in Tunisia', 'Cash on delivery'],
    nfcFr: NFC_CATEGORIES.includes(categorySlug)
      ? 'Compatible avec les smartphones Android et les iPhone récents équipés du NFC.'
      : null,
    nfcEn: NFC_CATEGORIES.includes(categorySlug)
      ? 'Compatible with Android smartphones and recent NFC iPhones.'
      : null,
    similar,
  };
}

export async function getProductBySlug(slug: string): Promise<CatalogProductDetail> {
  if (isSupabaseConfigured()) {
    return loadDetailFromSupabase(slug);
  }

  return getDemoPublicProductDetail(slug);
}

export async function quoteProductBySlug(slug: string, input: CatalogQuoteRequest) {
  const detail = await getProductBySlug(slug);
  return quoteProduct(detail, input);
}
