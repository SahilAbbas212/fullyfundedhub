// Shared title/description shaping so the prerendered initial HTML and the
// React-rendered head agree (previously detail/guide titles were shortened
// server-side but overwritten with the long form after hydration).

export const SITE_ORIGIN = 'https://fullyfundedhub.com';

/** Keep <title> within ~65 chars: drop the brand suffix first, then
 *  truncate at a word boundary. The full title still appears as the H1. */
export function seoTitle(title, suffix = ' — FullyFundedHub') {
  const clean = String(title ?? '').replace(/\s+/g, ' ').trim();
  if ((clean + suffix).length <= 65) return clean + suffix;
  if (clean.length <= 65) return clean;
  const cut = clean.slice(0, 64);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 30 ? cut.slice(0, lastSpace) : cut).trim() + '…';
}

/** Meta/OG/Twitter description: single line, word-boundary truncated.
 *  Visible page copy is never truncated — only the head tags. */
export function metaDescription(text, maxLength = 155) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;
  const cut = clean.slice(0, maxLength - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 60 ? cut.slice(0, lastSpace) : cut).trim() + '…';
}

/** Canonical path: leading slash, no trailing slash (except root), no query. */
export function canonicalPath(pathname) {
  const path = String(pathname ?? '/').split(/[?#]/)[0];
  const withSlash = path.startsWith('/') ? path : '/' + path;
  return withSlash.replace(/\/+$/, '') || '/';
}
