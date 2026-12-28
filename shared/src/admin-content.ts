export interface SiteBanner {
  id: string;
  titleFr: string;
  titleEn: string;
  subtitleFr: string | null;
  subtitleEn: string | null;
  imagePath: string | null;
  isActive: boolean;
  sortOrder: number;
}

export interface SiteFaq {
  id: string;
  questionFr: string;
  questionEn: string;
  answerFr: string;
  answerEn: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface SiteBannerInput {
  id?: string | undefined;
  titleFr: string;
  titleEn: string;
  subtitleFr?: string | null | undefined;
  subtitleEn?: string | null | undefined;
  imagePath?: string | null | undefined;
  isActive?: boolean | undefined;
  sortOrder?: number | undefined;
}

export interface SiteFaqInput {
  id?: string | undefined;
  questionFr: string;
  questionEn: string;
  answerFr: string;
  answerEn: string;
  sortOrder?: number | undefined;
  isPublished?: boolean | undefined;
}

export interface SiteSettings {
  shopName: string;
  contactEmail: string;
  contactPhone: string;
  whatsapp: string;
  customPrintPriceMillimes: number;
}

export interface PublicSiteContent {
  banner: SiteBanner | null;
  faqs: SiteFaq[];
  settings: SiteSettings;
}

export interface AdminUserRow {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  roles: string[];
}
