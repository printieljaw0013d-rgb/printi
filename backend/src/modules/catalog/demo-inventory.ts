import {
  decrementDemoStockQuantity,
  getDemoStockQuantity,
  incrementDemoStockQuantity,
  setDemoStockQuantity,
} from './demo-admin-store.js';

export function getDemoStock(productId: string, fallback: number) {
  return getDemoStockQuantity(productId, fallback);
}

export function decrementDemoStock(productId: string, quantity: number) {
  return decrementDemoStockQuantity(productId, quantity);
}

export function incrementDemoStock(productId: string, quantity: number) {
  return incrementDemoStockQuantity(productId, quantity);
}

export function setDemoStock(productId: string, quantity: number) {
  return setDemoStockQuantity(productId, quantity);
}
