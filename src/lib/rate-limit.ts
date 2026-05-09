// Sliding-window in-memory rate limiter.
//
// Caveat: state lives in this process. On multi-region or multi-instance
// Vercel deploys, an attacker can spread requests across instances to bypass
// the limit. For higher-scale needs, swap the underlying Map for a shared
// store (Upstash Redis, Vercel KV) — the public function signature is
// designed so call sites don't need to change.

interface Bucket {
  hits: number[];
}

const store = new Map<string, Bucket>();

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

  const bucket = store.get(key) ?? { hits: [] };
  // Drop hits older than the window. Hits are appended in order so a single
  // findIndex (or while-shift) is enough.
  while (bucket.hits.length > 0 && bucket.hits[0] <= cutoff) {
    bucket.hits.shift();
  }

  if (bucket.hits.length >= limit) {
    const oldest = bucket.hits[0];
    store.set(key, bucket);
    return { ok: false, remaining: 0, resetAt: oldest + windowMs };
  }

  bucket.hits.push(currentTs);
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
