// src/lib/rateLimit.ts
const windowMs = 60_000; // 1 minute
const limit = 20; // 20 requests per minute
const map = new Map<string, { count: number, reset: number }>();

export function tooManyRequests(key: string) {
  const now = Date.now();
  const entry = map.get(key);
  if (!entry || now > entry.reset) {
    map.set(key, { count: 1, reset: now + windowMs });
    return false;
  }
  entry.count += 1;
  map.set(key, entry);
  return entry.count > limit;
}