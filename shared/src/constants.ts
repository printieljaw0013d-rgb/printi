export const APP_NAME = 'Printi_el_Jaw';
export const APP_VERSION = '0.1.0';
export const DEFAULT_TIMEZONE = 'Africa/Tunis';
export const DEFAULT_LOCALE = 'fr';
export const SUPPORTED_LOCALES = ['fr', 'en'] as const;
export const CURRENCY_CODE = 'TND';
export const CURRENCY_DISPLAY = 'DT';
export const MILLIMES_PER_DINAR = 1000;
export const TUNISIA_PHONE_PREFIX = '+216';
export const TUNISIA_PHONE_DIGITS = 8;

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];
