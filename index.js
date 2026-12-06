class IdempotencyStore {
  /**
   * @param {object} [options]
   * @param {number} [options.ttlMs=86400000] - Time to live in milliseconds (default: 24 hours)
   * @param {number} [options.cleanupIntervalMs=60000] - How often to clean up expired keys (default: 1 min)
   */
  constructor(options = {}) {
    this.ttlMs = options.ttlMs || 24 * 60 * 60 * 1000; // 24 hours
    this.store = new Map();
    
    // Background cleanup to prevent memory leaks
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, options.cleanupIntervalMs || 60 * 1000);

    // Don't let the interval keep the Node process alive if the app stops
    if (this.cleanupInterval.unref) {
      this.cleanupInterval.unref();
    }
  }

  /**
   * Check if an ID exists, and if not, mark it as processed.
   * @param {string} id - The unique event ID (e.g., from the webhook header)
   * @returns {boolean} - Returns true if this is the FIRST time seeing the ID. False if it's a duplicate.
   */
  process(id) {
    if (!id) {
      throw new Error('ID is required');
    }

    const now = Date.now();

    if (this.store.has(id)) {
      const expiresAt = this.store.get(id);
      // Check if it's actually expired right now
      if (now > expiresAt) {
        this.store.delete(id); // It's expired, remove it and let it process
      } else {
        return false; // It's still valid, so it's a duplicate
      }
    }

    // First time seeing it (or it expired). Save it with a new expiration time.
    this.store.set(id, now + this.ttlMs);
    return true; 
  }

  /**
   * Manually remove expired keys
   */
  cleanup() {
    const now = Date.now();
    for (const [id, expiresAt] of this.store.entries()) {
      if (now > expiresAt) {
        this.store.delete(id);
      }
    }
  }

  /**
   * Stop the background cleanup (useful for tests or shutting down)
   */
  stop() {
    clearInterval(this.cleanupInterval);
  }
}

module.exports = { IdempotencyStore };
