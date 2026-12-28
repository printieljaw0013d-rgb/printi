export type CatalogSort = 'popular' | 'price-asc' | 'price-desc' | 'new';

export interface CatalogCategory {
  id: string;
  slug: string;
  nameFr: string;
  nameEn: string;
  descriptionFr: string | null;
  descriptionEn: string | null;
  sortOrder: number;
}

export interface CatalogColor {
  id: string;
  slug: string;
  nameFr: string;
  nameEn: string;
  hex: string;
}

export interface CatalogProduct {
  id: string;
  slug: string;
  sku: string;
  nameFr: string;
  nameEn: string;
  shortDescriptionFr: string;
  shortDescriptionEn: string;
  priceMillimes: number;
  promoPriceMillimes: number | null;
  imageSrc: string;
  categorySlug: string;
  stockQuantity: number;
  isCustomizable: boolean;
  isFeatured: boolean;
  isNew: boolean;
  colorSlugs: string[];
}

export interface CatalogProductList {
  items: CatalogProduct[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  minPriceMillimes: number;
  maxPriceMillimes: number;
}

export interface CatalogProductQuery {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  color?: string;
  inStock?: boolean;
  featured?: boolean;
  isNew?: boolean;
  sort?: CatalogSort;
  page?: number;
  limit?: number;
}

export type CustomizationFieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'color'
  | 'select'
  | 'multiselect'
  | 'url'
  | 'phone'
  | 'email'
  | 'file';

export interface CatalogProductImage {
  src: string;
  altFr: string;
  altEn: string;
}

export interface CatalogVariant {
  id: string;
  sku: string;
  colorSlug: string | null;
  priceMillimes: number | null;
  stockQuantity: number;
}

export interface CatalogCustomizationOption {
  value: string;
  labelFr: string;
  labelEn: string;
  priceDeltaMillimes: number;
}

export interface CatalogCustomizationField {
  key: string;
  type: CustomizationFieldType;
  labelFr: string;
  labelEn: string;
  required: boolean;
  maxLength: number | null;
  priceDeltaMillimes: number;
  defaultValue: string | null;
  acceptedFileTypes: string[] | null;
  options: CatalogCustomizationOption[];
}

export interface CatalogProductDetail extends CatalogProduct {
  descriptionFr: string;
  descriptionEn: string;
  images: CatalogProductImage[];
  variants: CatalogVariant[];
  customizationFields: CatalogCustomizationField[];
  specsFr: string[];
  specsEn: string[];
  highlightsFr: string[];
  highlightsEn: string[];
  nfcFr: string | null;
  nfcEn: string | null;
  similar: CatalogProduct[];
}

export interface CatalogQuoteRequest {
  quantity: number;
  colorSlug?: string | undefined;
  customizations?: Record<string, string> | undefined;
}

export interface CatalogQuote {
  unitPriceMillimes: number;
  totalMillimes: number;
  quantity: number;
  inStock: boolean;
}
