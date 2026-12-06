const { IdempotencyStore } = require('./index');

// 1. Initialize with a very short TTL (100 milliseconds) for testing
const store = new IdempotencyStore({ ttlMs: 100, cleanupIntervalMs: 1000 });

const eventId = 'evt_12345';

console.log('--- Test 1: First time processing ---');
const firstTime = store.process(eventId);
console.log('Result:', firstTime, '(expect true)');

console.log('\n--- Test 2: Duplicate event ---');
const secondTime = store.process(eventId);
console.log('Result:', secondTime, '(expect false)');

console.log('\n--- Test 3: Different event ---');
const differentEvent = store.process('evt_99999');
console.log('Result:', differentEvent, '(expect true)');

console.log('\n--- Test 4: Waiting for TTL to expire... ---');
setTimeout(() => {
  // After 150ms, the 100ms TTL should be expired
  const afterExpiry = store.process(eventId);
  console.log('Result:', afterExpiry, '(expect true, because it expired)');
  
  // Clean up the background process so Node can exit
  store.stop();
}, 200);
