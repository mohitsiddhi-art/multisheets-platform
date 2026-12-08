import { NextRequest, NextResponse } from 'next/server';

/**
 * Lightweight in-memory sliding-window rate limiter for public API routes and /og.
 *
 * Note: state lives in the middleware runtime instance's memory, so it is
 * per-instance and resets on redeploy/cold start — it is a best-effort shield
 * against bot floods / CPU spikes, not a distributed limiter. For strict global
 * limits a shared store (Redis/Upstash) would be required.
 */

const WINDOW_MS = 60_000;

// Per-route-group request budget per client IP per window.
const GROUP_LIMITS: { match: (pathname: string) => boolean; name: string; limit: number }[] = [
  { match: (p) => p.startsWith('/api/download'), name: 'download', limit: 12 },
  { match: (p) => p.startsWith('/api/search'), name: 'search', limit: 40 },
  { match: (p) => p.startsWith('/api/indexnow'), name: 'indexnow', limit: 10 },
  { match: (p) => p === '/og', name: 'og', limit: 30 },
  { match: (p) => p.startsWith('/api/'), name: 'api', limit: 60 },
];

const hits = new Map<string, number[]>();

function getClientIp(req: NextRequest): string {
  // Hostinger CDN docs: Node.js apps must read X-Real-IP, or only the LAST
  // entry of X-Forwarded-For (Hostinger appends the address that connected to
  // it). Earlier XFF entries are client-supplied and spoofable, so never key
  // the limiter on the leftmost value.
  const realIp = req.headers.get('x-real-ip');
  if (realIp && realIp.trim()) return realIp.trim();

  const xff = req.headers.get('x-forwarded-for');
  if (xff) {
    const chain = xff
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (chain.length > 0) return chain[chain.length - 1];
  }

  return 'unknown';
}

function check(key: string, limit: number): { limited: boolean; retryAfter: number } {
  const now = Date.now();
  const window = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);

  if (window.length >= limit) {
    hits.set(key, window);
    const retryAfter = Math.max(1, Math.ceil((WINDOW_MS - (now - window[0])) / 1000));
    return { limited: true, retryAfter };
  }

  window.push(now);
  hits.set(key, window);

  // Opportunistic cleanup so the map cannot grow unbounded.
  if (hits.size > 5000) {
    for (const [k, v] of hits) {
      if (v.length === 0 || now - v[v.length - 1] > WINDOW_MS) hits.delete(k);
    }
  }

  return { limited: false, retryAfter: 0 };
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const group = GROUP_LIMITS.find((g) => g.match(pathname));
  if (!group) return NextResponse.next();

  const ip = getClientIp(req);
  const { limited, retryAfter } = check(`${ip}:${group.name}`, group.limit);

  if (limited) {
    return new NextResponse(JSON.stringify({ message: 'Too many requests. Please slow down.' }), {
      status: 429,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Retry-After': String(retryAfter),
        'Cache-Control': 'no-store',
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/api/:path*', '/og'],
};
