import { describe, it, expect } from 'vitest';
import pkg from './index.js';

const { IdempotencyStore } = pkg;

describe('IdempotencyStore', () => {
  it('should process a new ID and return true', async () => {
    const store = new IdempotencyStore();
    const result = await store.process('evt_123');
    expect(result).toBe(true);
    store.stop();
  });

  it('should return false for a duplicate ID', async () => {
    const store = new IdempotencyStore();
    await store.process('evt_123');
    const result = await store.process('evt_123');
    expect(result).toBe(false);
    store.stop();
  });

  it('should throw an error if no ID is provided', async () => {
    const store = new IdempotencyStore();
    await expect(store.process(null)).rejects.toThrow('ID is required');
    store.stop();
  });

  it('should allow processing again after the TTL expires', async () => {
    const store = new IdempotencyStore({ ttlMs: 10 });
    await store.process('evt_123');
    await new Promise((resolve) => setTimeout(resolve, 20));
    const result = await store.process('evt_123');
    expect(result).toBe(true);
    store.stop();
  });
});
