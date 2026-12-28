import { describe, expect, it } from 'vitest';
import {
  dinarsToMillimes,
  formatPriceFromMillimes,
  isValidTunisianPhone,
  normalizeTunisianPhone,
} from '@printi/shared';

describe('formatPriceFromMillimes', () => {
  it('affiche un prix tunisien à trois décimales', () => {
    expect(formatPriceFromMillimes(35000)).toBe('35,000 DT');
    expect(formatPriceFromMillimes(15000)).toBe('15,000 DT');
    expect(formatPriceFromMillimes(25000)).toBe('25,000 DT');
  });

  it('refuse un montant non entier', () => {
    expect(() => formatPriceFromMillimes(35.5)).toThrow();
  });
});

describe('dinarsToMillimes', () => {
  it('convertit les dinars en millimes entiers', () => {
    expect(dinarsToMillimes(35)).toBe(35000);
  });
});

describe('téléphone tunisien', () => {
  it('normalise un numéro local à 8 chiffres', () => {
    expect(normalizeTunisianPhone('20 123 456')).toBe('+21620123456');
    expect(isValidTunisianPhone('+216 20 123 456')).toBe(true);
  });

  it('rejette un numéro invalide', () => {
    expect(isValidTunisianPhone('123')).toBe(false);
  });
});
