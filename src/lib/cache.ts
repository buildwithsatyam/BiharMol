const responseCache = new Map<string, { data: unknown; expiresAt: number }>();

/**
 * In-memory TTL cache for deterministic AI and lookup calls.
 */
export async function withCache<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const now = Date.now();
  const cached = responseCache.get(key);
  if (cached && cached.expiresAt > now) {
    return cached.data as T;
  }

  const fresh = await fetcher();
  responseCache.set(key, { data: fresh, expiresAt: now + ttlMs });
  return fresh;
}

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

/**
 * Basic sliding-window in-memory rate limiter for API endpoints.
 */
export function checkRateLimit(
  identifier: string,
  maxRequests = 30,
  windowMs = 60_000
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const entry = rateLimitStore.get(identifier);

  if (!entry || entry.resetAt <= now) {
    rateLimitStore.set(identifier, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (entry.count >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }

  entry.count += 1;
  return { allowed: true, remaining: maxRequests - entry.count };
}
