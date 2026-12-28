import { TUNISIA_PHONE_DIGITS, TUNISIA_PHONE_PREFIX } from './constants.js';

const TUNISIAN_PHONE_REGEX = /^[2-9]\d{7}$/;

export function normalizeTunisianPhone(input: string): string | null {
  const digits = input.replace(/\D/g, '');
  const local = digits.startsWith('216') ? digits.slice(3) : digits;

  if (local.length !== TUNISIA_PHONE_DIGITS || !TUNISIAN_PHONE_REGEX.test(local)) {
    return null;
  }

  return `${TUNISIA_PHONE_PREFIX}${local}`;
}

export function isValidTunisianPhone(input: string): boolean {
  return normalizeTunisianPhone(input) !== null;
}
