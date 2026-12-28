import { randomUUID } from 'node:crypto';
import type { SiteBanner, SiteBannerInput, SiteFaq, SiteFaqInput, SiteSettings } from '@printi/shared';

const demoBanners: SiteBanner[] = [
  {
    id: 'banner-home',
    titleFr: "De l'idée à l'objet.",
    titleEn: 'From idea to object.',
    subtitleFr: 'Impression 3D et objets NFC personnalisés, fabriqués en Tunisie.',
    subtitleEn: '3D printing and custom NFC objects, made in Tunisia.',
    imagePath: '/images/hero-home.jpg',
    isActive: true,
    sortOrder: 0,
  },
];

const demoFaqs: SiteFaq[] = [
  {
    id: 'faq-1',
    questionFr: 'Livrez-vous dans toute la Tunisie ?',
    questionEn: 'Do you deliver across Tunisia?',
    answerFr: 'Oui, Printi_el_Jaw livre dans les 24 gouvernorats. Le paiement se fait à la livraison.',
    answerEn: 'Yes, Printi_el_Jaw delivers to all 24 governorates. Payment is cash on delivery.',
    sortOrder: 1,
    isPublished: true,
  },
  {
    id: 'faq-2',
    questionFr: 'Puis-je personnaliser un produit NFC ?',
    questionEn: 'Can I customize an NFC product?',
    answerFr: 'Oui. Les cartes, porte-clés et plaques peuvent recevoir votre logo, vos coordonnées ou un lien.',
    answerEn: 'Yes. Cards, keychains and plaques can include your logo, contact details or a link.',
    sortOrder: 2,
    isPublished: true,
  },
  {
    id: 'faq-3',
    questionFr: 'Comment commander une impression sur mesure ?',
    questionEn: 'How do I order a custom print?',
    answerFr: 'Décrivez votre projet depuis la page Sur mesure. Nous revenons vers vous avec un devis.',
    answerEn: 'Describe your project on the Custom page. We will get back to you with a quote.',
    sortOrder: 3,
    isPublished: true,
  },
];

let demoSettings: SiteSettings = {
  shopName: 'Printi_el_Jaw',
  contactEmail: 'printieljaw0013d@gmail.com',
  contactPhone: '',
  whatsapp: '',
  customPrintPriceMillimes: 25000,
};

export function listDemoBanners() {
  return [...demoBanners].sort((a, b) => a.sortOrder - b.sortOrder);
}

export function upsertDemoBanner(input: SiteBannerInput) {
  if (input.id) {
    const banner = demoBanners.find((item) => item.id === input.id);
    if (!banner) {
      return null;
    }
    Object.assign(banner, input);
    return banner;
  }
  const banner: SiteBanner = {
    id: randomUUID(),
    titleFr: input.titleFr ?? '',
    titleEn: input.titleEn ?? '',
    subtitleFr: input.subtitleFr ?? null,
    subtitleEn: input.subtitleEn ?? null,
    imagePath: input.imagePath ?? '/images/hero-home.jpg',
    isActive: input.isActive ?? true,
    sortOrder: input.sortOrder ?? demoBanners.length,
  };
  demoBanners.push(banner);
  return banner;
}

export function listDemoFaqs() {
  return [...demoFaqs].sort((a, b) => a.sortOrder - b.sortOrder);
}

export function upsertDemoFaq(input: SiteFaqInput) {
  if (input.id) {
    const faq = demoFaqs.find((item) => item.id === input.id);
    if (!faq) {
      return null;
    }
    Object.assign(faq, input);
    return faq;
  }
  const faq: SiteFaq = {
    id: randomUUID(),
    questionFr: input.questionFr ?? '',
    questionEn: input.questionEn ?? '',
    answerFr: input.answerFr ?? '',
    answerEn: input.answerEn ?? '',
    sortOrder: input.sortOrder ?? demoFaqs.length + 1,
    isPublished: input.isPublished ?? true,
  };
  demoFaqs.push(faq);
  return faq;
}

export function getDemoSettings() {
  return { ...demoSettings };
}

export function updateDemoSettings(input: Partial<SiteSettings>) {
  demoSettings = { ...demoSettings, ...input };
  return getDemoSettings();
}
