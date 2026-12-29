import { describe, expect, it } from 'vitest';
import { restoreNetlifyPath } from '../src/netlify-path.js';

describe('restoreNetlifyPath', () => {
  it('conserve les chemins API déjà complets', () => {
    expect(restoreNetlifyPath('/api/v1/products')).toBe('/api/v1/products');
    expect(restoreNetlifyPath('/health')).toBe('/health');
    expect(restoreNetlifyPath('/health/live')).toBe('/health/live');
  });

  it('retire le préfixe de fonction Netlify', () => {
    expect(restoreNetlifyPath('/.netlify/functions/api/v1/products')).toBe('/api/v1/products');
    expect(restoreNetlifyPath('/.netlify/functions/api/health')).toBe('/health');
    expect(restoreNetlifyPath('/.netlify/functions/api/health/live')).toBe('/health/live');
  });
});
