import type { ShippingZone } from '@printi/shared';

export const demoShippingZones: ShippingZone[] = [
  { code: 'tunis', nameFr: 'Tunis', nameEn: 'Tunis', feeMillimes: 7000, freeShippingThresholdMillimes: 150000, estimatedDays: 1 },
  { code: 'ariana', nameFr: 'Ariana', nameEn: 'Ariana', feeMillimes: 7000, freeShippingThresholdMillimes: 150000, estimatedDays: 1 },
  { code: 'ben_arous', nameFr: 'Ben Arous', nameEn: 'Ben Arous', feeMillimes: 7000, freeShippingThresholdMillimes: 150000, estimatedDays: 1 },
  { code: 'manouba', nameFr: 'Manouba', nameEn: 'Manouba', feeMillimes: 7000, freeShippingThresholdMillimes: 150000, estimatedDays: 2 },
  { code: 'nabeul', nameFr: 'Nabeul', nameEn: 'Nabeul', feeMillimes: 8000, freeShippingThresholdMillimes: 150000, estimatedDays: 2 },
  { code: 'zaghouan', nameFr: 'Zaghouan', nameEn: 'Zaghouan', feeMillimes: 8000, freeShippingThresholdMillimes: 150000, estimatedDays: 2 },
  { code: 'bizerte', nameFr: 'Bizerte', nameEn: 'Bizerte', feeMillimes: 8000, freeShippingThresholdMillimes: 150000, estimatedDays: 2 },
  { code: 'beja', nameFr: 'Béja', nameEn: 'Beja', feeMillimes: 9000, freeShippingThresholdMillimes: 180000, estimatedDays: 3 },
  { code: 'jendouba', nameFr: 'Jendouba', nameEn: 'Jendouba', feeMillimes: 9000, freeShippingThresholdMillimes: 180000, estimatedDays: 3 },
  { code: 'kef', nameFr: 'Le Kef', nameEn: 'Kef', feeMillimes: 9000, freeShippingThresholdMillimes: 180000, estimatedDays: 3 },
  { code: 'siliana', nameFr: 'Siliana', nameEn: 'Siliana', feeMillimes: 9000, freeShippingThresholdMillimes: 180000, estimatedDays: 3 },
  { code: 'sousse', nameFr: 'Sousse', nameEn: 'Sousse', feeMillimes: 8000, freeShippingThresholdMillimes: 150000, estimatedDays: 2 },
  { code: 'monastir', nameFr: 'Monastir', nameEn: 'Monastir', feeMillimes: 8000, freeShippingThresholdMillimes: 150000, estimatedDays: 2 },
  { code: 'mahdia', nameFr: 'Mahdia', nameEn: 'Mahdia', feeMillimes: 8000, freeShippingThresholdMillimes: 150000, estimatedDays: 2 },
  { code: 'sfax', nameFr: 'Sfax', nameEn: 'Sfax', feeMillimes: 8000, freeShippingThresholdMillimes: 150000, estimatedDays: 2 },
  { code: 'kairouan', nameFr: 'Kairouan', nameEn: 'Kairouan', feeMillimes: 9000, freeShippingThresholdMillimes: 180000, estimatedDays: 3 },
  { code: 'kasserine', nameFr: 'Kasserine', nameEn: 'Kasserine', feeMillimes: 9000, freeShippingThresholdMillimes: 180000, estimatedDays: 3 },
  { code: 'sidi_bouzid', nameFr: 'Sidi Bouzid', nameEn: 'Sidi Bouzid', feeMillimes: 9000, freeShippingThresholdMillimes: 180000, estimatedDays: 3 },
  { code: 'gabes', nameFr: 'Gabès', nameEn: 'Gabes', feeMillimes: 10000, freeShippingThresholdMillimes: 200000, estimatedDays: 3 },
  { code: 'medenine', nameFr: 'Médenine', nameEn: 'Medenine', feeMillimes: 10000, freeShippingThresholdMillimes: 200000, estimatedDays: 3 },
  { code: 'tataouine', nameFr: 'Tataouine', nameEn: 'Tataouine', feeMillimes: 10000, freeShippingThresholdMillimes: 200000, estimatedDays: 4 },
  { code: 'gafsa', nameFr: 'Gafsa', nameEn: 'Gafsa', feeMillimes: 10000, freeShippingThresholdMillimes: 200000, estimatedDays: 3 },
  { code: 'tozeur', nameFr: 'Tozeur', nameEn: 'Tozeur', feeMillimes: 10000, freeShippingThresholdMillimes: 200000, estimatedDays: 4 },
  { code: 'kebili', nameFr: 'Kébili', nameEn: 'Kebili', feeMillimes: 10000, freeShippingThresholdMillimes: 200000, estimatedDays: 4 },
];

export const demoCoupon = {
  id: 'demo-coupon-bienvenue10',
  code: 'BIENVENUE10',
  discountType: 'percent' as const,
  discountValue: 10,
  minAmountMillimes: 30000,
  isActive: true,
};

export interface DemoCouponRecord {
  id: string;
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minAmountMillimes: number;
  isActive: boolean;
}

const demoCoupons: DemoCouponRecord[] = [{ ...demoCoupon }];

export function listDemoCoupons() {
  return [...demoCoupons];
}

export function findDemoCoupon(code: string) {
  return demoCoupons.find((coupon) => coupon.code === code.trim().toUpperCase()) ?? null;
}

export function createDemoCoupon(input: Omit<DemoCouponRecord, 'id'>) {
  const coupon: DemoCouponRecord = { ...input, id: `demo-coupon-${Date.now()}`, code: input.code.trim().toUpperCase() };
  demoCoupons.unshift(coupon);
  return coupon;
}

export function deleteDemoCoupon(id: string) {
  const index = demoCoupons.findIndex((item) => item.id === id);
  if (index < 0) {
    return false;
  }
  demoCoupons.splice(index, 1);
  return true;
}

export function updateDemoCoupon(id: string, input: Partial<Omit<DemoCouponRecord, 'id'>>) {
  const coupon = demoCoupons.find((item) => item.id === id);
  if (!coupon) {
    return null;
  }
  Object.assign(coupon, input, input.code ? { code: input.code.trim().toUpperCase() } : {});
  return coupon;
}

export function updateDemoShippingZone(
  code: string,
  input: { feeMillimes: number; freeShippingThresholdMillimes: number | null; estimatedDays: number },
) {
  const zone = demoShippingZones.find((item) => item.code === code);
  if (!zone) {
    return null;
  }
  zone.feeMillimes = input.feeMillimes;
  zone.freeShippingThresholdMillimes = input.freeShippingThresholdMillimes;
  zone.estimatedDays = input.estimatedDays;
  return zone;
}
