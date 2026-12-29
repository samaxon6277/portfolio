/**
 * Translates raw network, JSON-parse, or server errors into calm, plain-English
 * messages so visitors never see stack traces or "Unexpected token" jargon.
 */

const DEFAULT_FALLBACK = 'Kuch gadbad ho gayi. Thodi der baad dobara try karo.';

const TECHNICAL_PATTERNS = [
  /unexpected token/i,
  /not valid json/i,
  /json\.parse/i,
  /syntaxerror/i,
  /a server e/i,
  /function_invocation_failed/i,
  /internal server error/i,
  /internal system error/i,
  /err_module_not_found/i,
  /cannot find module/i,
  /is not a function/i,
  /cannot read propert/i,
  /undefined is not/i,
  /typeerror:/i,
  /referenceerror:/i,
  /<!doctype html/i,
  /<html/i,
  /\bat\s+\w+\s+\(/,
  /econnrefused/i,
  /etimedout/i,
  /enotfound/i,
  /502 bad gateway/i,
  /503 service unavailable/i,
  /504 gateway/i,
  /bad gateway/i,
  /supabase/i,
  /api[_ ]?key/i,
  /service[_ ]role/i,
  /exceeds the .* size limit/i,
  /method not allowed/i,
  /unknown site config/i,
  /request body too large/i,
  /\b(400|401|403|404|405|413|500|502|503|504)\b.*(error|failed|invalid)/i,
  /storage bucket/i,
  /base64/i,
];

export function toFriendlyErrorMessage(
  err: unknown,
  fallback: string = DEFAULT_FALLBACK
): string {
  const raw =
    typeof err === 'string'
      ? err
      : err && typeof err === 'object' && 'message' in err
      ? String((err as { message?: unknown }).message ?? '')
      : '';

  const trimmed = raw.trim();
  if (!trimmed) return fallback;

  if (/abort|timed?\s*out/i.test(trimmed)) {
    return 'The request took too long to respond. Please try again in a moment.';
  }

  if (/failed to fetch|networkerror|load failed|network request failed/i.test(trimmed)) {
    return 'We could not reach the server right now. Please check your connection and try again.';
  }

  if (/rate limit|too many requests|429/i.test(trimmed)) {
    return 'Too many requests in a short time. Please wait a moment and try again.';
  }

  for (const pattern of TECHNICAL_PATTERNS) {
    if (pattern.test(trimmed)) {
      return fallback;
    }
  }

  // Hide overly long raw payloads or HTML-like text
  if (trimmed.length > 220 || (trimmed.includes('{') && trimmed.includes('}'))) {
    return fallback;
  }

  return trimmed;
}

export interface SafeJsonResult<T = any> {
  ok: boolean;
  status: number;
  data: T | null;
  error: string;
}

export async function safeParseJsonResponse<T = any>(
  response: Response,
  fallbackError: string = DEFAULT_FALLBACK
): Promise<SafeJsonResult<T>> {
  let rawText = '';
  try {
    rawText = await response.text();
  } catch {
    return {
      ok: false,
      status: response.status,
      data: null,
      error: toFriendlyErrorMessage('', fallbackError),
    };
  }

  let parsed: any = null;
  if (rawText.trim()) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return {
        ok: false,
        status: response.status,
        data: null,
        error: fallbackError,
      };
    }
  }

  if (!response.ok) {
    const serverMsg =
      parsed && typeof parsed === 'object' && typeof parsed.error === 'string'
        ? parsed.error
        : '';
    return {
      ok: false,
      status: response.status,
      data: parsed,
      error: toFriendlyErrorMessage(serverMsg, fallbackError),
    };
  }

  if (parsed === null || typeof parsed !== 'object') {
    return {
      ok: false,
      status: response.status,
      data: null,
      error: fallbackError,
    };
  }

  return {
    ok: true,
    status: response.status,
    data: parsed as T,
    error: '',
  };
}
