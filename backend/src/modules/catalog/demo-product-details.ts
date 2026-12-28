import type {
  CatalogCustomizationField,
  CatalogProduct,
  CatalogProductDetail,
  CatalogProductImage,
  CatalogVariant,
} from '@printi/shared';
import { demoCatalogProducts, demoColors } from './demo-catalog.js';

const nfcCardFields: CatalogCustomizationField[] = [
  {
    key: 'color',
    type: 'color',
    labelFr: 'Couleur',
    labelEn: 'Color',
    required: true,
    maxLength: null,
    priceDeltaMillimes: 0,
    defaultValue: 'noir',
    acceptedFileTypes: null,
    options: [
      { value: 'noir', labelFr: 'Noir', labelEn: 'Black', priceDeltaMillimes: 0 },
      { value: 'blanc', labelFr: 'Blanc', labelEn: 'White', priceDeltaMillimes: 0 },
      { value: 'bleu-marine', labelFr: 'Bleu marine', labelEn: 'Navy', priceDeltaMillimes: 0 },
      { value: 'orange', labelFr: 'Orange', labelEn: 'Orange', priceDeltaMillimes: 2000 },
    ],
  },
  {
    key: 'company_name',
    type: 'text',
    labelFr: 'Votre nom ou entreprise',
    labelEn: 'Your name or company',
    required: true,
    maxLength: 80,
    priceDeltaMillimes: 0,
    defaultValue: null,
    acceptedFileTypes: null,
    options: [],
  },
  {
    key: 'target_url',
    type: 'url',
    labelFr: 'Lien à programmer',
    labelEn: 'Link to program',
    required: true,
    maxLength: 300,
    priceDeltaMillimes: 0,
    defaultValue: null,
    acceptedFileTypes: null,
    options: [],
  },
  {
    key: 'logo',
    type: 'file',
    labelFr: 'Importer votre logo',
    labelEn: 'Upload your logo',
    required: false,
    maxLength: null,
    priceDeltaMillimes: 5000,
    defaultValue: null,
    acceptedFileTypes: ['image/png', 'image/jpeg', 'image/svg+xml'],
    options: [],
  },
];

function galleryFor(product: CatalogProduct): CatalogProductImage[] {
  return [0, 1, 2].map((index) => ({
    src: product.imageSrc,
    altFr: `${product.nameFr} ${index + 1}`,
    altEn: `${product.nameEn} ${index + 1}`,
  }));
}

function variantsFor(product: CatalogProduct): CatalogVariant[] {
  const colors = product.colorSlugs.length ? product.colorSlugs : ['noir'];
  return colors.map((colorSlug) => ({
    id: `${product.id}-${colorSlug}`,
    sku: `${product.sku}-${colorSlug.toUpperCase()}`,
    colorSlug,
    priceMillimes: null,
    stockQuantity: product.stockQuantity,
  }));
}

function fieldsFor(product: CatalogProduct): CatalogCustomizationField[] {
  if (product.slug === 'carte-nfc-personnalisee') {
    return nfcCardFields;
  }

  if (!product.isCustomizable) {
    return product.colorSlugs.length
      ? [
          {
            key: 'color',
            type: 'color',
            labelFr: 'Couleur',
            labelEn: 'Color',
            required: true,
            maxLength: null,
            priceDeltaMillimes: 0,
            defaultValue: product.colorSlugs[0] ?? null,
            acceptedFileTypes: null,
            options: product.colorSlugs.map((slug) => {
              const color = demoColors.find((item) => item.slug === slug);
              return {
                value: slug,
                labelFr: color?.nameFr ?? slug,
                labelEn: color?.nameEn ?? slug,
                priceDeltaMillimes: 0,
              };
            }),
          },
        ]
      : [];
  }

  return [
    {
      key: 'color',
      type: 'color',
      labelFr: 'Couleur',
      labelEn: 'Color',
      required: true,
      maxLength: null,
      priceDeltaMillimes: 0,
      defaultValue: product.colorSlugs[0] ?? 'noir',
      acceptedFileTypes: null,
      options: product.colorSlugs.map((slug) => {
        const color = demoColors.find((item) => item.slug === slug);
        return {
          value: slug,
          labelFr: color?.nameFr ?? slug,
          labelEn: color?.nameEn ?? slug,
          priceDeltaMillimes: 0,
        };
      }),
    },
    {
      key: 'company_name',
      type: 'text',
      labelFr: 'Votre nom ou entreprise',
      labelEn: 'Your name or company',
      required: true,
      maxLength: 80,
      priceDeltaMillimes: 0,
      defaultValue: null,
      acceptedFileTypes: null,
      options: [],
    },
    {
      key: 'target_url',
      type: 'url',
      labelFr: 'Lien à programmer',
      labelEn: 'Link to program',
      required: product.categorySlug.includes('nfc') || product.categorySlug.includes('plaques'),
      maxLength: 300,
      priceDeltaMillimes: 0,
      defaultValue: null,
      acceptedFileTypes: null,
      options: [],
    },
  ];
}

const nfcCategories = ['cartes-nfc', 'porte-cles-nfc', 'plaques-nfc'];

export function getDemoProductDetail(product: CatalogProduct): CatalogProductDetail {
  const similar = demoCatalogProducts
    .filter((item) => item.categorySlug === product.categorySlug && item.id !== product.id)
    .slice(0, 4);
  const isNfcCard = product.slug === 'carte-nfc-personnalisee';
  const isNfc = nfcCategories.includes(product.categorySlug);

  return {
    ...product,
    descriptionFr: isNfcCard
      ? 'La carte NFC personnalisée de Printi_el_Jaw est une carte connectée élégante et moderne qui vous permet de partager instantanément vos coordonnées, vos réseaux sociaux, votre site web et tous vos services en un seul geste, via un simple contact avec un smartphone compatible NFC.'
      : `${product.shortDescriptionFr} Fabrication locale Printi_el_Jaw, prête à personnaliser selon votre usage.`,
    descriptionEn: isNfcCard
      ? 'The Printi_el_Jaw custom NFC card is an elegant connected card that lets you share contacts, socials, website and services in one tap with a compatible smartphone.'
      : `${product.shortDescriptionEn} Locally made by Printi_el_Jaw and ready to customize.`,
    images: galleryFor(product),
    variants: variantsFor(product),
    customizationFields: fieldsFor(product),
    specsFr: [
      `SKU : ${product.sku}`,
      `Stock : ${product.stockQuantity}`,
      product.isCustomizable ? 'Personnalisable' : 'Produit standard',
    ],
    specsEn: [
      `SKU: ${product.sku}`,
      `Stock: ${product.stockQuantity}`,
      product.isCustomizable ? 'Customizable' : 'Standard product',
    ],
    highlightsFr: isNfcCard
      ? [
          'Design professionnel et personnalisable (logo, nom, couleur)',
          'Partage rapide et sans application',
          'Idéale pour les professionnels, entrepreneurs et événements',
        ]
      : ['Fabrication locale en Tunisie', 'Paiement à la livraison', 'Personnalisation possible'],
    highlightsEn: isNfcCard
      ? [
          'Professional and customizable design (logo, name, color)',
          'Fast sharing without an app',
          'Ideal for professionals, entrepreneurs and events',
        ]
      : ['Made locally in Tunisia', 'Cash on delivery', 'Customization available'],
    nfcFr: isNfc
      ? 'Compatible avec les smartphones Android et les iPhone récents équipés du NFC. Aucune application n’est nécessaire : un simple contact ouvre le lien programmé.'
      : null,
    nfcEn: isNfc
      ? 'Compatible with Android smartphones and recent NFC iPhones. No app is required: one tap opens the programmed link.'
      : null,
    similar,
  };
}
