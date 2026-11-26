import {
  ITEM_TYPES,
  type ExternalLink,
  type ItemStatus,
  type ItemType,
  type PortfolioItem,
} from '../types/cms';
import { normalizeStoredPath } from './assets';

/* ------------------------------------------------------------------ */
/* Primitive coercion                                                  */
/* ------------------------------------------------------------------ */

export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}

function str(v: unknown): string {
  if (v === null || v === undefined) return '';
  return String(v).trim();
}

export function toBool(v: unknown): boolean {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  return ['true', 'yes', 'y', '1', 'x', 'featured', 'on'].includes(str(v).toLowerCase());
}

/** Accepts an array, a JSON array string, or a delimited string (`;` `|` newline, falling back to `,`). */
export function toStringArray(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(str).filter(Boolean);
  const s = str(v);
  if (!s) return [];
  if (s.startsWith('[')) {
    try {
      const parsed = JSON.parse(s);
      if (Array.isArray(parsed)) return parsed.map(str).filter(Boolean);
    } catch {
      /* fall through */
    }
  }
  const sep = /[;|\n]/.test(s) ? /[;|\n]/ : /,/;
  return s.split(sep).map((x) => x.trim()).filter(Boolean);
}

function toLinks(v: unknown): ExternalLink[] {
  if (Array.isArray(v)) {
    return v
      .map((l) => {
        if (l && typeof l === 'object') {
          const o = l as Record<string, unknown>;
          return { label: str(o.label), url: str(o.url) };
        }
        return { label: '', url: str(l) };
      })
      .filter((l) => l.url);
  }
  const s = str(v);
  if (!s) return [];
  if (s.startsWith('[')) {
    try {
      return toLinks(JSON.parse(s));
    } catch {
      /* fall through */
    }
  }
  // "Label | https://url ; Label 2 | https://url2"
  return s
    .split(/;|\n/)
    .map((chunk) => {
      const part = chunk.trim();
      const bar = part.lastIndexOf('|');
      if (bar === -1) return { label: '', url: part };
      return { label: part.slice(0, bar).trim(), url: part.slice(bar + 1).trim() };
    })
    .filter((l) => l.url);
}

function toMillis(v: unknown): number | undefined {
  if (v === null || v === undefined || v === '') return undefined;
  if (typeof v === 'number') return v;
  if (typeof v === 'object' && typeof (v as { toMillis?: unknown }).toMillis === 'function') {
    return (v as { toMillis: () => number }).toMillis();
  }
  const t = Date.parse(String(v));
  return Number.isNaN(t) ? undefined : t;
}

export function normalizeType(v: unknown): ItemType | null {
  const s = str(v).toLowerCase().replace(/[\s_]+/g, '-');
  if (!s) return null;
  if (s === 'casestudy' || s === 'case-studies' || s === 'case') return 'case-study';
  if (s === 'projects' || s === 'work') return 'project';
  if (s === 'articles' || s === 'essay' || s === 'post' || s === 'writing') return 'article';
  return (ITEM_TYPES as readonly string[]).includes(s) ? (s as ItemType) : null;
}

export function normalizeStatus(v: unknown): ItemStatus | null {
  const s = str(v).toLowerCase();
  if (!s) return null;
  if (['published', 'publish', 'live', 'public', 'true', 'yes'].includes(s)) return 'published';
  if (['draft', 'hidden', 'private', 'unpublished', 'false', 'no'].includes(s)) return 'draft';
  return null;
}

/* ------------------------------------------------------------------ */
/* Item normalisation + validation                                     */
/* ------------------------------------------------------------------ */

export function estimateReadTime(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

/** Lenient conversion of any record (Firestore doc, JSON row, CSV row) into a PortfolioItem. */
export function normalizeItem(raw: Record<string, unknown>, fallbackId?: string): PortfolioItem {
  const title = str(raw.title) || 'Untitled entry';
  const body = typeof raw.body === 'string' ? raw.body.replace(/\r\n/g, '\n') : str(raw.body);
  const yearNum = Number.parseInt(str(raw.year), 10);
  const readNum = Number.parseInt(str(raw.readTimeMinutes), 10);
  const id = str(raw.id) || fallbackId || slugify(title);
  const externalLinks = toLinks(raw.externalLinks);

  const item: PortfolioItem = {
    id,
    title,
    type: normalizeType(raw.type) ?? 'project',
    category: str(raw.category) || 'Uncategorised',
    tags: toStringArray(raw.tags),
    year: Number.isFinite(yearNum) ? yearNum : new Date().getFullYear(),
    clientOrContext: str(raw.clientOrContext ?? raw.client),
    featured: toBool(raw.featured),
    status: normalizeStatus(raw.status) ?? 'draft',
    readTimeMinutes: Number.isFinite(readNum) && readNum > 0 ? readNum : estimateReadTime(`${raw.summary ?? ''} ${body}`),
    summary: str(raw.summary),
    coverImage: normalizeStoredPath(str(raw.coverImage)),
    galleryImages: toStringArray(raw.galleryImages).map(normalizeStoredPath).filter(Boolean),
    externalUrl: str(raw.externalUrl),
    body,
    createdAt: toMillis(raw.createdAt),
    updatedAt: toMillis(raw.updatedAt),
  };
  if (externalLinks.length) item.externalLinks = externalLinks;
  return item;
}

export interface ValidationResult {
  item: PortfolioItem;
  errors: string[];
  warnings: string[];
}

const URLISH = /^(https?:\/\/|\/assets\/)/i;

/** Strict validation for the importer and the item editor. */
export function validateItem(raw: Record<string, unknown>): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!str(raw.title)) errors.push('Title is required.');
  if (!str(raw.type)) errors.push('Type is required (project, article, case-study).');
  else if (!normalizeType(raw.type)) errors.push(`Unknown type "${str(raw.type)}".`);

  const yearRaw = str(raw.year);
  const year = Number.parseInt(yearRaw, 10);
  if (!yearRaw) warnings.push('Year missing — defaulted to the current year.');
  else if (!Number.isFinite(year) || year < 1900 || year > 2100) errors.push(`Year "${yearRaw}" is not valid.`);

  if (!str(raw.status)) warnings.push('Status missing — imported as draft.');
  else if (!normalizeStatus(raw.status)) errors.push(`Unknown status "${str(raw.status)}" (use published or draft).`);

  const id = str(raw.id);
  if (id && (/[/\s]/.test(id) || id === '.' || id === '..' || id.length > 150)) {
    errors.push(`ID "${id}" cannot contain slashes or spaces.`);
  }
  if (!id && str(raw.title)) warnings.push('No ID — generated from the title.');
  if (!str(raw.category)) warnings.push('Category missing.');
  if (!str(raw.summary)) warnings.push('Summary missing.');

  const item = normalizeItem(raw);
  if (item.coverImage && !URLISH.test(item.coverImage)) warnings.push('Cover image is not an /assets/ path or URL.');
  if (item.externalUrl && !/^https?:\/\//i.test(item.externalUrl)) warnings.push('External URL should start with https://');

  return { item, errors, warnings };
}

/* ------------------------------------------------------------------ */
/* CSV                                                                 */
/* ------------------------------------------------------------------ */

export const CSV_COLUMNS = [
  'id',
  'title',
  'type',
  'category',
  'tags',
  'year',
  'clientOrContext',
  'featured',
  'status',
  'readTimeMinutes',
  'summary',
  'coverImage',
  'galleryImages',
  'externalUrl',
  'externalLinks',
  'body',
] as const;

/** RFC 4180 CSV parser: quoted fields, escaped quotes, embedded commas/newlines. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  const src = text.replace(/^﻿/, '');

  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += c;
      continue;
    }
    if (c === '"') inQuotes = true;
    else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += c;
  }
  if (field !== '' || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell.trim() !== ''));
}

export function csvToObjects(text: string): Record<string, string>[] {
  const [header, ...rows] = parseCsv(text);
  if (!header) return [];
  const keys = header.map((h) => h.trim());
  return rows.map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i] ?? ''])));
}

function csvCell(v: string): string {
  return /[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export function itemsToCsv(items: PortfolioItem[]): string {
  const lines = [CSV_COLUMNS.join(',')];
  for (const it of items) {
    const values: Record<(typeof CSV_COLUMNS)[number], string> = {
      id: it.id,
      title: it.title,
      type: it.type,
      category: it.category,
      tags: it.tags.join('; '),
      year: String(it.year),
      clientOrContext: it.clientOrContext,
      featured: it.featured ? 'true' : 'false',
      status: it.status,
      readTimeMinutes: String(it.readTimeMinutes),
      summary: it.summary,
      coverImage: it.coverImage,
      galleryImages: it.galleryImages.join('; '),
      externalUrl: it.externalUrl,
      externalLinks: (it.externalLinks ?? []).map((l) => `${l.label} | ${l.url}`).join('; '),
      body: it.body,
    };
    lines.push(CSV_COLUMNS.map((c) => csvCell(values[c])).join(','));
  }
  return lines.join('\n');
}

export type ImportFormat = 'json' | 'csv';

export interface ParsedImport {
  format: ImportFormat;
  rows: Record<string, unknown>[];
  error?: string;
}

export function detectFormat(text: string): ImportFormat {
  const t = text.trim();
  return t.startsWith('[') || t.startsWith('{') ? 'json' : 'csv';
}

export function parseImportText(text: string, format: ImportFormat | 'auto' = 'auto'): ParsedImport {
  const fmt = format === 'auto' ? detectFormat(text) : format;
  if (!text.trim()) return { format: fmt, rows: [], error: 'Nothing to import yet.' };
  if (fmt === 'json') {
    try {
      const parsed: unknown = JSON.parse(text);
      const arr = Array.isArray(parsed)
        ? parsed
        : parsed && typeof parsed === 'object' && Array.isArray((parsed as { items?: unknown }).items)
          ? (parsed as { items: unknown[] }).items
          : [parsed];
      const rows = arr.filter((r): r is Record<string, unknown> => !!r && typeof r === 'object' && !Array.isArray(r));
      if (rows.length !== arr.length) return { format: fmt, rows, error: 'Some JSON entries are not objects and were ignored.' };
      return { format: fmt, rows };
    } catch (e) {
      return { format: fmt, rows: [], error: `Invalid JSON: ${(e as Error).message}` };
    }
  }
  const rows = csvToObjects(text);
  if (!rows.length) return { format: fmt, rows: [], error: 'CSV needs a header row and at least one data row.' };
  if (!('title' in rows[0])) return { format: fmt, rows, error: 'CSV header must include at least a "title" column.' };
  return { format: fmt, rows };
}

/* ------------------------------------------------------------------ */
/* Body → blocks (lightweight, safe text formatting)                   */
/* ------------------------------------------------------------------ */

export type BodyBlock =
  | { kind: 'heading'; text: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'list'; items: string[] };

export function parseBody(body: string): BodyBlock[] {
  const blocks: BodyBlock[] = [];
  let para: string[] = [];
  let list: string[] = [];

  const flushPara = () => {
    if (para.length) blocks.push({ kind: 'paragraph', text: para.join(' ') });
    para = [];
  };
  const flushList = () => {
    if (list.length) blocks.push({ kind: 'list', items: list });
    list = [];
  };

  for (const rawLine of body.replace(/\r\n/g, '\n').split('\n')) {
    const line = rawLine.trim();
    if (!line) {
      flushPara();
      flushList();
      continue;
    }
    const bullet = line.match(/^[-*•]\s+(.*)$/);
    if (bullet) {
      flushPara();
      list.push(bullet[1]);
      continue;
    }
    const md = line.match(/^#{1,3}\s+(.*)$/);
    if (md || (line.endsWith(':') && line.length <= 80 && !line.includes('. '))) {
      flushPara();
      flushList();
      blocks.push({ kind: 'heading', text: (md ? md[1] : line.slice(0, -1)).trim() });
      continue;
    }
    flushList();
    para.push(line);
  }
  flushPara();
  flushList();
  return blocks;
}

/* ------------------------------------------------------------------ */
/* Search                                                               */
/* ------------------------------------------------------------------ */

export function searchHaystack(item: PortfolioItem): string {
  return [item.title, item.summary, item.category, item.clientOrContext, item.type, String(item.year), item.tags.join(' '), item.body]
    .join(' ')
    .toLowerCase();
}

export function matchesQuery(haystack: string, query: string): boolean {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  return tokens.every((t) => haystack.includes(t));
}

/** Unique cover + gallery list for a detail view. */
export function allImages(item: PortfolioItem): string[] {
  return Array.from(new Set([item.coverImage, ...item.galleryImages].filter(Boolean)));
}

export function emptyItem(): PortfolioItem {
  return {
    id: '',
    title: '',
    type: 'project',
    category: '',
    tags: [],
    year: new Date().getFullYear(),
    clientOrContext: '',
    featured: false,
    status: 'draft',
    readTimeMinutes: 3,
    summary: '',
    coverImage: '',
    galleryImages: [],
    externalUrl: '',
    externalLinks: [],
    body: '',
  };
}
