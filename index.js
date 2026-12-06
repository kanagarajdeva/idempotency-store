class IdempotencyStore {
  /**
   * @param {object} [options]
   * @param {number} [options.ttlMs=86400000] - Time to live in milliseconds (default: 24 hours)
   * @param {number} [options.cleanupIntervalMs=60000] - How often to clean up expired keys (default: 1 min)
   * @param {object} [options.redisClient] - Optional connected Redis client (e.g., from the 'redis' package)
   */
  constructor(options = {}) {
    this.ttlMs = options.ttlMs || 24 * 60 * 60 * 1000;
    this.redisClient = options.redisClient || null;
    this.store = new Map();
    
    // Only run background cleanup if we are NOT using Redis (Redis handles TTL automatically)
    if (!this.redisClient) {
      this.cleanupInterval = setInterval(() => {
        this.cleanup();
      }, options.cleanupIntervalMs || 60 * 1000);

      if (this.cleanupInterval.unref) {
        this.cleanupInterval.unref();
      }
    }
  }

  /**
   * Check if an ID exists, and if not, mark it as processed.
   * @param {string} id - The unique event ID (e.g., from the webhook header)
   * @returns {Promise<boolean>} - Returns true if this is the FIRST time seeing the ID. False if it's a duplicate.
   */
  async process(id) {
    if (!id) {
      throw new Error('ID is required');
    }

    // IF REDIS IS CONNECTED: Use Redis SET NX (Set if Not Exists)
    if (this.redisClient) {
      const key = `idempotency:${id}`;
      const result = await this.redisClient.set(key, 'processed', { PX: this.ttlMs, NX: true });
      return result === 'OK';
    }

    // FALLBACK: Use local memory (Map)
    const now = Date.now();
    if (this.store.has(id)) {
      const expiresAt = this.store.get(id);
      if (now > expiresAt) {
        this.store.delete(id);
      } else {
        return false;
      }
    }

    this.store.set(id, now + this.ttlMs);
    return true; 
  }

  /**
   * Manually remove expired keys (Only applicable for local memory)
   */
  cleanup() {
    if (this.redisClient) return; // Redis handles this automatically
    const now = Date.now();
    for (const [id, expiresAt] of this.store.entries()) {
      if (now > expiresAt) {
        this.store.delete(id);
      }
    }
  }

  /**
   * Stop the background cleanup
   */
  stop() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
  }
}

module.exports = { IdempotencyStore };
