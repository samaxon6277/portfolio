// Adapter between Next.js route handlers and the original Vercel/Express
// (req, res) handlers, which are ported verbatim under ./handlers/.
//
// Why: api/leads.ts, api/site-config.ts and server-lib/tools/*.ts in the source
// repo already contain the live production logic (validation, Supabase writes,
// honest env-missing errors). Rewriting them natively would risk behaviour
// drift, so this file only translates NextRequest -> legacy req and the
// legacy res calls -> NextResponse. New endpoints should be written natively.
//
// Express behaviours reproduced here (from portfolio-anim/server.ts):
// - JSON body size limits: 100kb default, 4mb for /api/upload-logo.
// - Global /api rate limit: 300 requests/minute/IP, plus per-route limits
//   passed in by each route.ts (same windows/maxima/messages as Express).
// - 429 body shape: { success: false, error, retryAfterSeconds } with
//   Retry-After / X-RateLimit-Limit / X-RateLimit-Remaining headers.
//
// Known limits: the rate-limit store is per-process memory (same as Express).
// On serverless each instance has its own store, so limits are approximate
// across instances; move to a shared store (e.g. Upstash/Redis) if exact
// global limits are ever required. CORS is allowlist-based via
// setCorsHeaders in ./supabase (handlers call it); site-wide security
// headers (CSP/HSTS/etc.) are set in next.config.ts headers().

import { NextResponse, type NextRequest } from 'next/server';

export interface LegacyRequest {
  method: string;
  url: string;
  headers: Record<string, string>;
  query: Record<string, string>;
  body: unknown;
}

export interface LegacyResponse {
  headersSent: boolean;
  setHeader(name: string, value: string): void;
  status(code: number): LegacyResponse;
  json(body: unknown): LegacyResponse;
  end(): LegacyResponse;
}

export type LegacyHandler = (
  req: LegacyRequest,
  res: LegacyResponse
) => Promise<unknown> | unknown;

export interface RateLimitOptions {
  windowMs: number;
  max: number;
  message?: string;
}

/** Express app.use('/api', apiLimiter): 300/min/IP on every API route. */
export const GLOBAL_API_RATE_LIMIT: RateLimitOptions = {
  windowMs: 60 * 1000,
  max: 300,
  message: 'API traffic threshold exceeded. Please slow down.',
};

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

// globalThis so the store survives dev HMR module reloads.
const globalStore = globalThis as typeof globalThis & {
  __samaxonRateLimitStore?: Map<string, RateLimitEntry>;
};
const rateLimitStore: Map<string, RateLimitEntry> =
  globalStore.__samaxonRateLimitStore ?? new Map();
globalStore.__samaxonRateLimitStore = rateLimitStore;

function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim() || '127.0.0.1';
  return request.headers.get('x-real-ip')?.trim() || '127.0.0.1';
}

export interface RateLimitResult {
  /** Non-null when the request must be rejected with this 429 response. */
  response: NextResponse | null;
  /** X-RateLimit-* headers to merge into the eventual response. */
  headers: Record<string, string>;
}

/**
 * Fixed-window in-memory limiter, same semantics as createRateLimiter in
 * server.ts (key = path + IP). Route-specific limits are skipped for OPTIONS
 * preflights so CORS preflight does not eat the submission quota; the global
 * limit still applies, as it did via Express middleware.
 */
export function applyRateLimits(
  request: NextRequest,
  routeLimits: RateLimitOptions[] = []
): RateLimitResult {
  const limits =
    request.method === 'OPTIONS'
      ? [GLOBAL_API_RATE_LIMIT]
      : [GLOBAL_API_RATE_LIMIT, ...routeLimits];
  const pathname = request.nextUrl.pathname;
  const ip = clientIp(request);
  const now = Date.now();
  const headers: Record<string, string> = {};

  // Lazy purge instead of Express's setInterval (serverless-friendly).
  if (rateLimitStore.size > 1000) {
    for (const [key, entry] of rateLimitStore.entries()) {
      if (now > entry.resetTime) rateLimitStore.delete(key);
    }
  }

  for (const limit of limits) {
    // Distinct key per limit config so global and route limits don't collide
    // (Express achieved this via separate middleware instances sharing one
    // store keyed by path:IP — which actually made them share a counter;
    // separating them is the intended behaviour of each configured limit).
    const key = `${pathname}:${limit.windowMs}:${limit.max}:${ip}`;
    const record = rateLimitStore.get(key);

    if (!record || now > record.resetTime) {
      rateLimitStore.set(key, { count: 1, resetTime: now + limit.windowMs });
      headers['X-RateLimit-Limit'] = String(limit.max);
      headers['X-RateLimit-Remaining'] = String(limit.max - 1);
      continue;
    }

    if (record.count >= limit.max) {
      const retryAfter = Math.ceil((record.resetTime - now) / 1000);
      return {
        response: NextResponse.json(
          {
            success: false,
            error:
              limit.message ||
              'Too many requests. Rate limit exceeded. Please try again later.',
            retryAfterSeconds: retryAfter,
          },
          {
            status: 429,
            headers: {
              'Retry-After': String(retryAfter),
              'X-RateLimit-Limit': String(limit.max),
              'X-RateLimit-Remaining': '0',
            },
          }
        ),
        headers,
      };
    }

    record.count += 1;
    headers['X-RateLimit-Limit'] = String(limit.max);
    headers['X-RateLimit-Remaining'] = String(limit.max - record.count);
  }

  return { response: null, headers };
}

export interface RunLegacyOptions {
  /** Per-route limits from server.ts, on top of the global limit. */
  rateLimits?: RateLimitOptions[];
  /** Express express.json limit: 100kb default, 4mb for upload-logo. */
  bodyLimitBytes?: number;
  /** Extra query params merged over the URL's (e.g. dynamic route params). */
  query?: Record<string, string>;
}

const DEFAULT_BODY_LIMIT_BYTES = 100 * 1024;

export async function runLegacyHandler(
  request: NextRequest,
  handler: LegacyHandler,
  options: RunLegacyOptions = {}
): Promise<NextResponse> {
  const rate = applyRateLimits(request, options.rateLimits ?? []);
  if (rate.response) return rate.response;

  // --- Body (Express express.json equivalent) ---
  let body: unknown = {};
  if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
    const raw = await request.text();
    const limit = options.bodyLimitBytes ?? DEFAULT_BODY_LIMIT_BYTES;
    if (new TextEncoder().encode(raw).byteLength > limit) {
      return NextResponse.json(
        { success: false, error: 'Request body too large.' },
        { status: 413, headers: rate.headers }
      );
    }
    if (raw.trim()) {
      try {
        body = JSON.parse(raw);
      } catch {
        // Pass the raw string through: the ported handlers parse string
        // bodies themselves (parseJsonBody / JSON.parse in try-catch),
        // matching how Vercel delivered unparsed bodies.
        body = raw;
      }
    }
  }

  const headers: Record<string, string> = {};
  request.headers.forEach((value, name) => {
    headers[name.toLowerCase()] = value;
  });

  const query: Record<string, string> = {};
  request.nextUrl.searchParams.forEach((value, name) => {
    query[name] = value;
  });
  Object.assign(query, options.query ?? {});

  const req: LegacyRequest = {
    method: request.method,
    url: `${request.nextUrl.pathname}${request.nextUrl.search}`,
    headers,
    query,
    body,
  };

  // --- Response capture (legacy res.* -> NextResponse) ---
  let statusCode = 200;
  let responseBody: string | null = null;
  const responseHeaders = new Headers(rate.headers);

  const res: LegacyResponse = {
    headersSent: false,
    setHeader(name, value) {
      responseHeaders.set(name, value);
    },
    status(code) {
      statusCode = code;
      return res;
    },
    json(payload) {
      if (!responseHeaders.has('Content-Type')) {
        responseHeaders.set('Content-Type', 'application/json; charset=utf-8');
      }
      responseBody = JSON.stringify(payload);
      res.headersSent = true;
      return res;
    },
    end() {
      res.headersSent = true;
      return res;
    },
  };

  try {
    await handler(req, res);
  } catch (err) {
    // Never leak internal error detail/stack to the client.
    console.error(`[api] Unhandled handler error for ${req.method} ${req.url}:`, err);
    if (!res.headersSent) {
      return NextResponse.json(
        {
          success: false,
          error: 'Something went wrong, please try again in a moment.',
        },
        { status: 500, headers: responseHeaders }
      );
    }
  }

  if (!res.headersSent) {
    // Same honest fallback the Vercel dispatchers returned on unhandled paths.
    return NextResponse.json(
      {
        success: false,
        error: 'Something went wrong, please try again in a moment.',
      },
      { status: 500, headers: responseHeaders }
    );
  }

  // 204/304 must not carry a body.
  const finalBody =
    statusCode === 204 || statusCode === 304 ? null : responseBody;
  return new NextResponse(finalBody, { status: statusCode, headers: responseHeaders });
}
