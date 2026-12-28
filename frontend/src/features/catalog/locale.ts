import type {
  CatalogCategory,
  CatalogColor,
  CatalogCustomizationField,
  CatalogCustomizationOption,
  CatalogProduct,
  CatalogProductDetail,
  CatalogProductImage,
} from '@printi/shared';

export function getProductName(product: CatalogProduct, locale: string) {
  return locale === 'en' ? product.nameEn : product.nameFr;
}

export function getProductDescription(product: CatalogProduct, locale: string) {
  return locale === 'en' ? product.shortDescriptionEn : product.shortDescriptionFr;
}

export function getCategoryName(category: CatalogCategory, locale: string) {
  return locale === 'en' ? category.nameEn : category.nameFr;
}

export function getColorName(color: CatalogColor, locale: string) {
  return locale === 'en' ? color.nameEn : color.nameFr;
}

export function getSellingPrice(product: CatalogProduct) {
  return product.promoPriceMillimes ?? product.priceMillimes;
}

export function getProductLongDescription(product: CatalogProductDetail, locale: string) {
  return locale === 'en' ? product.descriptionEn : product.descriptionFr;
}

export function getProductHighlights(product: CatalogProductDetail, locale: string) {
  return locale === 'en' ? product.highlightsEn : product.highlightsFr;
}

export function getProductSpecs(product: CatalogProductDetail, locale: string) {
  return locale === 'en' ? product.specsEn : product.specsFr;
}

export function getProductNfc(product: CatalogProductDetail, locale: string) {
  return locale === 'en' ? product.nfcEn : product.nfcFr;
}

export function getFieldLabel(field: CatalogCustomizationField, locale: string) {
  return locale === 'en' ? field.labelEn : field.labelFr;
}

export function getOptionLabel(option: CatalogCustomizationOption, locale: string) {
  return locale === 'en' ? option.labelEn : option.labelFr;
}

export function getImageAlt(image: CatalogProductImage, locale: string) {
  return locale === 'en' ? image.altEn : image.altFr;
}
