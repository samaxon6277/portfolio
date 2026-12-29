// Copied verbatim from portfolio-anim/server.ts (sanitizeServerInput).
export function sanitizeServerInput(input: unknown, maxLen = 500): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u0008\u000B-\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<[^>]*>?/gm, '')
    .replace(/(javascript|data|vbscript):/gi, '')
    .trim()
    .slice(0, maxLen);
}
