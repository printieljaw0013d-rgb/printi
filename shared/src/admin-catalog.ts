import type { CatalogCustomizationField, CatalogProductImage, CatalogVariant, CustomizationFieldType } from './catalog.js';

export interface AdminCategory {
  id: string;
  slug: string;
  nameFr: string;
  nameEn: string;
  descriptionFr: string | null;
  descriptionEn: string | null;
  imageSrc: string | null;
  sortOrder: number;
  isVisible: boolean;
  isArchived: boolean;
}

export interface AdminCategoryInput {
  slug: string;
  nameFr: string;
  nameEn: string;
  descriptionFr?: string | undefined;
  descriptionEn?: string | undefined;
  sortOrder?: number | undefined;
  isVisible?: boolean | undefined;
}

export interface AdminProductImage extends CatalogProductImage {
  id: string;
  sortOrder: number;
  isPrimary: boolean;
}

export interface AdminProduct {
  id: string;
  slug: string;
  sku: string;
  nameFr: string;
  nameEn: string;
  shortDescriptionFr: string;
  shortDescriptionEn: string;
  descriptionFr: string;
  descriptionEn: string;
  priceMillimes: number;
  promoPriceMillimes: number | null;
  categorySlug: string;
  stockQuantity: number;
  lowStockThreshold: number;
  isCustomizable: boolean;
  isFeatured: boolean;
  isNew: boolean;
  isPublished: boolean;
  isArchived: boolean;
  imageSrc: string;
  images: AdminProductImage[];
  variants: CatalogVariant[];
  customizationFields: CatalogCustomizationField[];
}

export interface AdminProductInput {
  slug: string;
  sku: string;
  nameFr: string;
  nameEn: string;
  shortDescriptionFr: string;
  shortDescriptionEn: string;
  descriptionFr: string;
  descriptionEn: string;
  priceMillimes: number;
  promoPriceMillimes?: number | null | undefined;
  categorySlug: string;
  stockQuantity: number;
  lowStockThreshold?: number | undefined;
  isCustomizable?: boolean | undefined;
  isFeatured?: boolean | undefined;
  isNew?: boolean | undefined;
  isPublished?: boolean | undefined;
  variants?: Array<{
    id?: string | undefined;
    sku: string;
    colorSlug: string | null;
    priceMillimes: number | null;
    stockQuantity: number;
    isActive?: boolean | undefined;
  }> | undefined;
  customizationFields?: Array<{
    key: string;
    type: CustomizationFieldType;
    labelFr: string;
    labelEn: string;
    required: boolean;
    maxLength: number | null;
    priceDeltaMillimes: number;
    defaultValue: string | null;
    acceptedFileTypes: string[] | null;
    options: Array<{
      value: string;
      labelFr: string;
      labelEn: string;
      priceDeltaMillimes: number;
    }>;
  }> | undefined;
}

export interface AdminProductList {
  items: AdminProduct[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminStockRow {
  id: string;
  slug: string;
  sku: string;
  nameFr: string;
  nameEn: string;
  stockQuantity: number;
  lowStockThreshold: number;
}

export interface AdminStockUpdate {
  stockQuantity: number;
}
