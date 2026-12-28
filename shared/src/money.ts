import { CURRENCY_DISPLAY, MILLIMES_PER_DINAR } from './constants.js';

/**
 * Convertit un montant en millimes entiers vers l'affichage tunisien.
 * Exemple : 35000 → "35,000 DT"
 */
export function formatPriceFromMillimes(millimes: number, locale: 'fr' | 'en' = 'fr'): string {
  if (!Number.isInteger(millimes)) {
    throw new Error('Les montants doivent être stockés en millimes entiers.');
  }

  const sign = millimes < 0 ? '-' : '';
  const absolute = Math.abs(millimes);
  const dinars = Math.floor(absolute / MILLIMES_PER_DINAR);
  const remainder = absolute % MILLIMES_PER_DINAR;
  const millimesPart = remainder.toString().padStart(3, '0');
  const groupedDinars = dinars.toLocaleString(locale === 'fr' ? 'fr-TN' : 'en-TN');

  return `${sign}${groupedDinars},${millimesPart} ${CURRENCY_DISPLAY}`;
}

export function dinarsToMillimes(dinars: number): number {
  return Math.round(dinars * MILLIMES_PER_DINAR);
}
