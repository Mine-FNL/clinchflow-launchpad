// Sliding-window in-memory rate limiter.
//
// Caveat: state lives in this process. On multi-region or multi-instance
// Vercel deploys, an attacker can spread requests across instances to bypass
// the limit. For higher-scale needs, swap the underlying Map for a shared
// store (Upstash Redis, Vercel KV) — the public function signature is
// designed so call sites don't need to change.
//
// Memory: the bucket store is bounded by `MAX_BUCKETS` (LRU-evicted). Without
// a cap, an attacker can spray unique keys (one per source IP) to exhaust
// memory. The cap trades a worst-case memory footprint for occasional false
// misses on the oldest keys — acceptable for a per-IP rate limiter because
// we expect a relatively stable set of clients.

interface Bucket {
  hits: number[];
  lastTouched: number;
}

const store = new Map<string, Bucket>();

/** Hard cap on the number of tracked buckets. ~10k entries is ~1.5MB. */
const MAX_BUCKETS = 10_000;

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
  resetAt: number;
}

interface RateLimitOptions {
  /** Window length in milliseconds. */
  windowMs: number;
  /** Maximum hits allowed in that window. */
  limit: number;
  /** Override `Date.now` for tests. */
  now?: () => number;
}

function evictIfFull() {
  if (store.size < MAX_BUCKETS) return;
  // Evict the oldest-touched bucket. Repeat until we're below the cap.
  // The naive "evict one per call" approach overshoots under sustained
  // spray because new buckets keep arriving faster than we evict.
  while (store.size >= MAX_BUCKETS) {
    let oldestKey: string | null = null;
    let oldestTs = Infinity;
    for (const [key, bucket] of store) {
      if (bucket.lastTouched < oldestTs) {
        oldestTs = bucket.lastTouched;
        oldestKey = key;
      }
    }
    if (oldestKey === null) break; // safety: shouldn't happen
    store.delete(oldestKey);
  }
}

/**
 * Records a hit against `key` and returns whether the caller is within the
 * configured budget. The first `limit` hits in any rolling `windowMs` window
 * pass; subsequent hits inside the window return `ok: false`.
 */
export function checkRateLimit(key: string, options: RateLimitOptions): RateLimitResult {
  const { windowMs, limit, now = Date.now } = options;
  if (limit <= 0) return { ok: false, remaining: 0, resetAt: now() + windowMs };

  const currentTs = now();
  const cutoff = currentTs - windowMs;

  const bucket = store.get(key) ?? { hits: [], lastTouched: currentTs };
  // Drop hits older than the window. Hits are appended in order so a single
  // findIndex (or while-shift) is enough.
  while (bucket.hits.length > 0 && bucket.hits[0] <= cutoff) {
    bucket.hits.shift();
  }

  // Enforce the cap BEFORE recording the new hit. The cap is on distinct
  // keys; the new key is not yet in the store, so we evict one existing
  // key first if we'd cross the cap.
  if (!store.has(key) && store.size >= MAX_BUCKETS) {
    evictIfFull();
  }

  if (bucket.hits.length >= limit) {
    bucket.lastTouched = currentTs;
    store.set(key, bucket);
    const oldest = bucket.hits[0];
    return { ok: false, remaining: 0, resetAt: oldest + windowMs };
  }

  bucket.hits.push(currentTs);
  bucket.lastTouched = currentTs;
  store.set(key, bucket);

  return {
    ok: true,
    remaining: limit - bucket.hits.length,
    resetAt: bucket.hits[0] + windowMs,
  };
}

/** Test-only helper to wipe the underlying state between scenarios. */
export function resetRateLimitStore() {
  store.clear();
}

/** Test-only helper to inspect the current bucket count. */
export function _getBucketCount(): number {
  return store.size;
}

/** Test-only helper to expose the cap. */
export const _MAX_BUCKETS = MAX_BUCKETS;
