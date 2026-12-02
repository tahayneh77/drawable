import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type Firestore,
} from 'firebase/firestore';
import { db } from './firebase';
import { normalizeItem } from './items';
import { defaultSiteConfig, seedItems } from '../data/seedData';
import type {
  DataSource,
  Inquiry,
  InquiryInput,
  InquiryStatus,
  PortfolioItem,
  SiteConfig,
} from '../types/cms';

/* ------------------------------------------------------------------ */
/* Collections                                                          */
/* ------------------------------------------------------------------ */

export const COLLECTIONS = {
  siteConfig: 'siteConfig',
  items: 'portfolioItems',
  inquiries: 'inquiries',
  admins: 'admins',
} as const;
const SITE_DOC_ID = 'main';
const BATCH_LIMIT = 400;

/* ------------------------------------------------------------------ */
/* Mode: Firestore (live) vs local demo (localStorage)                 */
/* ------------------------------------------------------------------ */

const LS = {
  demo: 'dg:demo-mode',
  site: 'dg:local:siteConfig',
  items: 'dg:local:portfolioItems',
  inquiries: 'dg:local:inquiries',
};

export type DataMode = 'firestore' | 'local';

export function isDemoMode(): boolean {
  try {
    return localStorage.getItem(LS.demo) === '1';
  } catch {
    return false;
  }
}

export function setDemoMode(on: boolean): void {
  try {
    if (on) localStorage.setItem(LS.demo, '1');
    else localStorage.removeItem(LS.demo);
  } catch {
    /* storage unavailable */
  }
}

export function getDataMode(): DataMode {
  return !db || isDemoMode() ? 'local' : 'firestore';
}

function requireDb(): Firestore {
  if (!db) throw new Error('Firestore is not configured.');
  return db;
}

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

function readLocal<T>(key: string, fallback: () => T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    /* ignore */
  }
  const value = fallback();
  writeLocal(key, value);
  return value;
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('[storage] could not write local data', e);
  }
}

export function resetLocalDemoData(): void {
  try {
    [LS.site, LS.items, LS.inquiries].forEach((k) => localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
}

const localConfig = () => mergeSiteConfig(readLocal<unknown>(LS.site, () => clone(defaultSiteConfig)));
const localItems = () => readLocal<PortfolioItem[]>(LS.items, () => clone(seedItems)).map((i) => normalizeItem({ ...i }, i.id));
const localInquiries = () => readLocal<Inquiry[]>(LS.inquiries, () => []);

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Timestamp);
}

/** Deep-merge stored config onto defaults so new fields never break older documents. */
function deepMerge<T>(base: T, patch: unknown): T {
  if (!isPlainObject(base) || !isPlainObject(patch)) {
    if (Array.isArray(base)) return (Array.isArray(patch) ? patch : base) as T;
    return (patch === undefined || patch === null ? base : patch) as T;
  }
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(patch)) {
    out[k] = k in base ? deepMerge((base as Record<string, unknown>)[k], v) : v;
  }
  return out as T;
}

export function mergeSiteConfig(stored: unknown): SiteConfig {
  const merged = deepMerge(clone(defaultSiteConfig), stored);
  const updatedAt = (stored as { updatedAt?: unknown } | undefined)?.updatedAt;
  if (updatedAt instanceof Timestamp) merged.updatedAt = updatedAt.toMillis();
  return merged;
}

function toMillis(v: unknown): number {
  if (v instanceof Timestamp) return v.toMillis();
  if (typeof v === 'number') return v;
  return 0;
}

function itemToFirestore(item: PortfolioItem, isNew: boolean): DocumentData {
  const { id: _id, createdAt, updatedAt: _u, ...rest } = item;
  void _id;
  void _u;
  return {
    ...rest,
    externalLinks: rest.externalLinks ?? [],
    createdAt: isNew || !createdAt ? serverTimestamp() : Timestamp.fromMillis(createdAt),
    updatedAt: serverTimestamp(),
  };
}

const sortByYear = (a: PortfolioItem, b: PortfolioItem) => b.year - a.year || a.title.localeCompare(b.title);

/* ------------------------------------------------------------------ */
/* Public site                                                          */
/* ------------------------------------------------------------------ */

export interface PublicData {
  config: SiteConfig;
  items: PortfolioItem[];
  source: DataSource;
}

/**
 * Loads site config + published items.
 *  - Demo mode / no Firebase  → localStorage (seeded on first use)
 *  - Firestore not yet seeded → built-in seed data (so the site is never empty)
 *  - Firestore error          → seed data, with a console warning
 */
export async function fetchPublicData(): Promise<PublicData> {
  if (getDataMode() === 'local') {
    return { config: localConfig(), items: localItems().filter((i) => i.status === 'published').sort(sortByYear), source: 'local' };
  }
  try {
    const database = requireDb();
    const [cfgSnap, itemSnap] = await Promise.all([
      getDoc(doc(database, COLLECTIONS.siteConfig, SITE_DOC_ID)),
      getDocs(query(collection(database, COLLECTIONS.items), where('status', '==', 'published'))),
    ]);
    if (!cfgSnap.exists() && itemSnap.empty) {
      return { config: clone(defaultSiteConfig), items: seedItems.filter((i) => i.status === 'published'), source: 'seed' };
    }
    return {
      config: mergeSiteConfig(cfgSnap.data()),
      items: itemSnap.docs.map((d) => normalizeItem(d.data(), d.id)).sort(sortByYear),
      source: 'firestore',
    };
  } catch (error) {
    console.warn('[storage] Firestore unavailable, showing built-in content.', error);
    return { config: clone(defaultSiteConfig), items: seedItems.filter((i) => i.status === 'published'), source: 'seed' };
  }
}

export async function submitInquiry(input: InquiryInput): Promise<string> {
  const payload = {
    name: input.name.trim(),
    email: input.email.trim(),
    topic: input.topic.trim(),
    message: input.message.trim(),
  };
  if (getDataMode() === 'local') {
    const id = `local-${Date.now().toString(36)}`;
    writeLocal(LS.inquiries, [{ ...payload, id, status: 'new', createdAt: Date.now() } satisfies Inquiry, ...localInquiries()]);
    return id;
  }
  const ref = await addDoc(collection(requireDb(), COLLECTIONS.inquiries), {
    ...payload,
    status: 'new',
    source: 'website',
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

/* ------------------------------------------------------------------ */
/* Admin: auth allowlist                                                */
/* ------------------------------------------------------------------ */

/** Roles accepted for Studio CMS access. Must match isAdmin() in firestore.rules. */
export const ADMIN_ROLES = ['owner', 'admin', 'editor'] as const;

export type AdminCheck =
  | { ok: true; role: string }
  | { ok: false; reason: 'no-admin-doc' | 'invalid-role' | 'permission-denied' | 'network' | 'unknown'; detail?: string };

/**
 * Verifies `admins/{uid}`. Distinguishes "not an admin" from "could not check"
 * (rules not deployed, offline, Firestore not created) so the UI can say which.
 * A missing `role` field is treated as "owner" (matches the rules).
 */
export async function checkIsAdmin(uid: string): Promise<AdminCheck> {
  try {
    const snap = await getDoc(doc(requireDb(), COLLECTIONS.admins, uid));
    if (!snap.exists()) return { ok: false, reason: 'no-admin-doc' };
    const role = String(snap.get('role') ?? 'owner').trim().toLowerCase();
    if (!(ADMIN_ROLES as readonly string[]).includes(role)) return { ok: false, reason: 'invalid-role', detail: role };
    return { ok: true, role };
  } catch (error) {
    const code = (error as { code?: string })?.code ?? '';
    console.warn('[storage] admin check failed', error);
    if (code === 'permission-denied') return { ok: false, reason: 'permission-denied' };
    if (code === 'unavailable' || code === 'deadline-exceeded' || /offline/i.test((error as Error)?.message ?? '')) {
      return { ok: false, reason: 'network' };
    }
    return { ok: false, reason: 'unknown', detail: (error as Error)?.message };
  }
}

/* ------------------------------------------------------------------ */
/* Admin: site config                                                   */
/* ------------------------------------------------------------------ */

export async function fetchSiteConfig(): Promise<{ config: SiteConfig; exists: boolean }> {
  if (getDataMode() === 'local') return { config: localConfig(), exists: true };
  const snap = await getDoc(doc(requireDb(), COLLECTIONS.siteConfig, SITE_DOC_ID));
  return { config: mergeSiteConfig(snap.data()), exists: snap.exists() };
}

export async function saveSiteConfig(config: SiteConfig): Promise<void> {
  const { updatedAt: _ignored, ...rest } = config;
  void _ignored;
  if (getDataMode() === 'local') {
    writeLocal(LS.site, { ...rest, updatedAt: Date.now() });
    return;
  }
  await setDoc(doc(requireDb(), COLLECTIONS.siteConfig, SITE_DOC_ID), { ...rest, updatedAt: serverTimestamp() });
}

/* ------------------------------------------------------------------ */
/* Admin: portfolio items                                               */
/* ------------------------------------------------------------------ */

export async function fetchAllItems(): Promise<PortfolioItem[]> {
  if (getDataMode() === 'local') return localItems().sort(sortByYear);
  const snap = await getDocs(collection(requireDb(), COLLECTIONS.items));
  return snap.docs.map((d) => normalizeItem(d.data(), d.id)).sort(sortByYear);
}

export async function saveItem(item: PortfolioItem, isNew: boolean): Promise<PortfolioItem> {
  if (!item.id) throw new Error('Item needs an ID.');
  const now = Date.now();
  const saved: PortfolioItem = { ...item, createdAt: isNew ? now : item.createdAt ?? now, updatedAt: now };
  if (getDataMode() === 'local') {
    const items = localItems().filter((i) => i.id !== item.id);
    writeLocal(LS.items, [saved, ...items]);
    return saved;
  }
  const ref = doc(requireDb(), COLLECTIONS.items, item.id);
  if (isNew) {
    const existing = await getDoc(ref);
    if (existing.exists()) throw new Error(`An item with ID "${item.id}" already exists.`);
  }
  await setDoc(ref, itemToFirestore(item, isNew));
  return saved;
}

export async function patchItem(id: string, patch: Partial<Pick<PortfolioItem, 'status' | 'featured'>>): Promise<void> {
  if (getDataMode() === 'local') {
    writeLocal(
      LS.items,
      localItems().map((i) => (i.id === id ? { ...i, ...patch, updatedAt: Date.now() } : i)),
    );
    return;
  }
  await updateDoc(doc(requireDb(), COLLECTIONS.items, id), { ...patch, updatedAt: serverTimestamp() });
}

export async function deleteItem(id: string): Promise<void> {
  if (getDataMode() === 'local') {
    writeLocal(LS.items, localItems().filter((i) => i.id !== id));
    return;
  }
  await deleteDoc(doc(requireDb(), COLLECTIONS.items, id));
}

export interface BulkResult {
  written: number;
  skipped: number;
}

/** Upsert many items. `skipExisting` leaves items with an existing ID untouched. */
export async function bulkUpsertItems(
  items: PortfolioItem[],
  opts: { skipExisting: boolean; onProgress?: (done: number, total: number) => void },
): Promise<BulkResult> {
  const existing = new Set((await fetchAllItems()).map((i) => i.id));
  const toWrite = opts.skipExisting ? items.filter((i) => !existing.has(i.id)) : items;
  const skipped = items.length - toWrite.length;

  if (getDataMode() === 'local') {
    const map = new Map(localItems().map((i) => [i.id, i]));
    const now = Date.now();
    for (const it of toWrite) map.set(it.id, { ...it, createdAt: map.get(it.id)?.createdAt ?? now, updatedAt: now });
    writeLocal(LS.items, Array.from(map.values()));
    opts.onProgress?.(toWrite.length, toWrite.length);
    return { written: toWrite.length, skipped };
  }

  const database = requireDb();
  let done = 0;
  for (let i = 0; i < toWrite.length; i += BATCH_LIMIT) {
    const batch = writeBatch(database);
    for (const it of toWrite.slice(i, i + BATCH_LIMIT)) {
      batch.set(doc(database, COLLECTIONS.items, it.id), itemToFirestore(it, !existing.has(it.id)));
    }
    await batch.commit();
    done = Math.min(toWrite.length, i + BATCH_LIMIT);
    opts.onProgress?.(done, toWrite.length);
  }
  return { written: toWrite.length, skipped };
}

/** Writes the default site config and all seed items (used once to initialise Firestore). */
export async function seedSampleContent(opts: { overwriteConfig: boolean; skipExistingItems: boolean }): Promise<BulkResult> {
  const { exists } = getDataMode() === 'local' ? { exists: true } : await fetchSiteConfig();
  if (opts.overwriteConfig || !exists) await saveSiteConfig(clone(defaultSiteConfig));
  return bulkUpsertItems(clone(seedItems), { skipExisting: opts.skipExistingItems });
}

/* ------------------------------------------------------------------ */
/* Admin: inquiries                                                     */
/* ------------------------------------------------------------------ */

export async function fetchInquiries(): Promise<Inquiry[]> {
  if (getDataMode() === 'local') return localInquiries().sort((a, b) => b.createdAt - a.createdAt);
  const snap = await getDocs(query(collection(requireDb(), COLLECTIONS.inquiries), orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      name: String(data.name ?? ''),
      email: String(data.email ?? ''),
      topic: String(data.topic ?? ''),
      message: String(data.message ?? ''),
      status: (['new', 'reviewed', 'archived'].includes(data.status) ? data.status : 'new') as InquiryStatus,
      createdAt: toMillis(data.createdAt),
    };
  });
}

export async function setInquiryStatus(id: string, status: InquiryStatus): Promise<void> {
  if (getDataMode() === 'local') {
    writeLocal(LS.inquiries, localInquiries().map((q) => (q.id === id ? { ...q, status } : q)));
    return;
  }
  await updateDoc(doc(requireDb(), COLLECTIONS.inquiries, id), { status });
}

export async function deleteInquiry(id: string): Promise<void> {
  if (getDataMode() === 'local') {
    writeLocal(LS.inquiries, localInquiries().filter((q) => q.id !== id));
    return;
  }
  await deleteDoc(doc(requireDb(), COLLECTIONS.inquiries, id));
}

/** Friendly message for Firebase errors shown in the admin UI. */
export function describeError(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  if (code === 'permission-denied') return 'Permission denied — make sure your account has an admins/{uid} document and the rules are deployed.';
  if (code === 'unavailable') return 'Firestore is unreachable. Check your connection and try again.';
  if (code === 'failed-precondition') return 'Firestore is not enabled for this project yet (create the database in the Firebase console).';
  return (error as Error)?.message ?? 'Something went wrong.';
}
