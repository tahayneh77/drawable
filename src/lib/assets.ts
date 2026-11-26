/**
 * Helpers that make image paths stored in Firestore / JSON / CSV render reliably.
 *
 * Accepted inputs:
 *   /assets/projects/dg-proj-001/cover.jpg   (preferred)
 *   assets/projects/dg-proj-001/cover.jpg    → /assets/...
 *   ./assets/projects/...                     → /assets/...
 *   projects/dg-proj-001/cover.jpg            → /assets/projects/...
 *   C:\...\assets\projects\x.jpg              → /assets/projects/x.jpg (pasted from Explorer)
 *   https://…                                 → unchanged
 *   https://drive.google.com/file/d/<id>/view → Drive thumbnail URL (file must be shared publicly)
 */

const ABSOLUTE_URL = /^(https?:|data:|blob:)/i;

function driveImageUrl(url: string): string | null {
  const byPath = url.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
  const byQuery = url.match(/drive\.google\.com\/(?:open|uc)\?(?:.*&)?id=([\w-]+)/);
  const id = byPath?.[1] ?? byQuery?.[1];
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w2000` : null;
}

function encodePath(p: string): string {
  // Avoid double-encoding paths that are already encoded.
  return /%[0-9a-f]{2}/i.test(p) ? p : encodeURI(p);
}

export function resolveAssetPath(input: string | null | undefined): string {
  if (!input) return '';
  let p = String(input).trim();
  if (!p) return '';

  if (ABSOLUTE_URL.test(p)) return driveImageUrl(p) ?? p;
  if (p.startsWith('//')) return p;

  p = p.replace(/\\/g, '/');

  // A pasted file-system path: keep everything from the "assets/" segment on.
  const idx = p.toLowerCase().lastIndexOf('/assets/');
  if (idx > 0) p = p.slice(idx);

  p = p.replace(/^\.\//, '');
  if (p.toLowerCase().startsWith('assets/')) p = '/' + p;
  if (!p.startsWith('/')) p = '/assets/' + p;

  const base = import.meta.env.BASE_URL || '/';
  const withBase = base !== '/' && !p.startsWith(base) ? base.replace(/\/$/, '') + p : p;
  return encodePath(withBase);
}

/** Normalise a path for *storage* (keeps the canonical `/assets/...` form, leaves URLs alone). */
export function normalizeStoredPath(input: string | null | undefined): string {
  if (!input) return '';
  const p = String(input).trim();
  if (!p) return '';
  if (ABSOLUTE_URL.test(p)) return p;
  let out = p.replace(/\\/g, '/');
  const idx = out.toLowerCase().lastIndexOf('/assets/');
  if (idx > 0) out = out.slice(idx);
  out = out.replace(/^\.\//, '');
  if (out.toLowerCase().startsWith('assets/')) out = '/' + out;
  if (!out.startsWith('/')) out = '/assets/' + out;
  return out;
}

export function isLikelyImagePath(p: string): boolean {
  return /\.(jpe?g|png|webp|avif|gif|svg)(\?.*)?$/i.test(p) || ABSOLUTE_URL.test(p);
}

/** Human label for an external link. */
export function describeExternalUrl(url: string): string {
  if (!url) return '';
  if (/drive\.google\.com/i.test(url)) return 'Google Drive archive';
  if (/\.pdf(\?|$)/i.test(url)) return 'PDF document';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'External link';
  }
}
