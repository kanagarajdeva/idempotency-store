export interface IdempotencyOptions {
  ttlMs?: number;
  cleanupIntervalMs?: number;
  redisClient?: any; // Using 'any' to avoid forcing a specific Redis library version
}

export class IdempotencyStore {
  constructor(options?: IdempotencyOptions);
  process(id: string): Promise<boolean>;
  cleanup(): void;
  stop(): void;
}
