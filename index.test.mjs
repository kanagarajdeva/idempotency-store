import { describe, it, expect } from 'vitest';
import pkg from './index.js';

const { IdempotencyStore } = pkg;

describe('IdempotencyStore', () => {
  it('should process a new ID and return true', () => {
    const store = new IdempotencyStore();
    const result = store.process('evt_123');
    expect(result).toBe(true);
    store.stop();
  });

  it('should return false for a duplicate ID', () => {
    const store = new IdempotencyStore();
    store.process('evt_123');
    const result = store.process('evt_123');
    expect(result).toBe(false);
    store.stop();
  });

  it('should throw an error if no ID is provided', () => {
    const store = new IdempotencyStore();
    expect(() => store.process(null)).toThrow('ID is required');
    store.stop();
  });

  it('should allow processing again after the TTL expires', async () => {
    const store = new IdempotencyStore({ ttlMs: 10 });
    store.process('evt_123');
    await new Promise((resolve) => setTimeout(resolve, 20));
    const result = store.process('evt_123');
    expect(result).toBe(true);
    store.stop();
  });
});
