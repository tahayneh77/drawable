# QA report: drawablegroup.com (public site + /admin CMS)

Date: 2026-12-02 · Scope: the code at commit `772052d` (the build currently live) plus the fixes in the following commit.

## Verdict

**Before fixes: not production-ready.** A Critical routing loop made the CMS unusable after the first nav click. Also, the admin access check could not tell "not an admin" apart from "rules not deployed" or "offline".

**After fixes: ready to deploy.** Four things are left for the owner: deploy the Firestore rules, create `admins/{uid}` with `role: "owner"`, upload the missing images into `assets/`, and run `firebase deploy --only hosting`.

| Severity | Found | Fixed in code | Owner action |
|---|---|---|---|
| Critical | 1 | 1 | – |
| High | 4 | 3 | 1 (deploy rules) |
| Medium | 3 | 3 | – |
| Low | 6 | 5 | 1 (upload images) |
| **Total** | **14** | **12** | **2** |

## Test matrix

| ID | Area | Test | Before | Severity | Result after fix |
|---|---|---|---|---|---|
| R-01 | Routing | Click any admin nav link twice (`/admin/site` → Archive → Import) | **FAIL**: URL grows to `/admin/site/archive/site/site/...`. The `<Navigate to="site">` index then loops with "Maximum update depth exceeded". | Critical | PASS: hrefs are absolute (`/admin/site`, ...) |
| R-02 | Routing | Unknown admin path `/admin/foo`, or an old recursive URL | **FAIL**: falls into the loop or shows a blank `<main>` | Medium (part of R-01) | PASS: admin 404 card with a link to Site Content |
| R-03 | Routing | `/admin` bare | PASS (redirect) | – | PASS: redirects to `/admin/site` (replace) |
| R-04 | Routing | Unknown public path `/xyz` | PASS (public 404) | – | PASS |
| R-05 | Routing | Browser back/forward through admin sections | **FAIL** (polluted history from R-01) | (R-01) | PASS: `/admin/site` ← `/admin/inbox` ← `/admin/import` |
| R-06 | Routing | Click a `#section` link you are already on | **FAIL**: no scroll, because the effect only depended on `[pathname, hash]` | Low | PASS: keyed on `location.key` |
| R-07 | Routing | Deep link `/archive?item=<id>` on cold load | **FAIL**: shows "This entry is not available" until Firestore answers | Medium | PASS: "Loading entry…" first, then the entry |
| A-01 | Auth | Sign in with a UID that has `admins/{uid}` | PASS | – | PASS |
| A-02 | Auth | Admin doc has `role: "viewer"` (invalid role) | **FAIL**: granted (only `exists()` was checked) | High | PASS: rules and client both require `owner`/`admin`/`editor` |
| A-03 | Auth | Rules not deployed / permission-denied / offline | **FAIL**: reported as "not an admin", with no way to retry | High | PASS: specific message, *Check again* and *Copy UID* buttons |
| A-04 | Auth | Fast sign-out or sign-in while the admin check is in flight | **FAIL**: a stale result could overwrite state | (A-03) | PASS: sequence guard |
| A-05 | Auth | Live project rules match the repo `firestore.rules` | **FAIL**: not deployed | High | **Owner action**: `firebase deploy --only firestore:rules` |
| C-01 | CMS | Create, edit, delete a portfolio item (demo + Firestore paths) | PASS | – | PASS |
| C-02 | CMS | Duplicate an item | **FAIL**: the editor regenerates the ID from the title, ignoring the preset `-copy` ID | Low | PASS |
| C-03 | CMS | Site Editor: edit, then click another admin section or sign out | **FAIL**: edits silently lost | Medium | PASS: confirm dialog (a tab close already had `beforeunload`) |
| C-04 | CMS | Inquiry: admin changes status | PASS, but rules allowed admins to rewrite any field | (hardening) | PASS: rules allow `status` only, with valid values |
| C-05 | CMS | Bulk JSON/CSV import + seed | PASS | – | PASS |
| U-01 | UI | Archive search: type, then quickly toggle a filter | **FAIL**: the debounced update used stale `params` and could undo the filter | Low | PASS: reads the live URL |
| U-02 | UI | "Copy link" in the entry modal | **FAIL**: no feedback, no fallback | Low | PASS: "Copied ✓", or a prompt fallback |
| U-03 | UI | A render error or a failed lazy chunk | **FAIL**: white screen | High | PASS: `ErrorBoundary` fallback; reloads once automatically on a stale chunk |
| U-04 | UI | Responsive layout, dark mode | No defects found in code review | – | No layout code changed by these fixes; not re-tested at each width in this pass |
| H-01 | Hosting | `index.html` caching after a deploy | **FAIL**: default `max-age=3600`, so old HTML points to deleted bundles | High | PASS: `no-cache` for the shell, immutable for `/static/**` |
| H-02 | Hosting | Request a missing `/assets/x.jpg` or `/static/x.js` | **FAIL**: 200 `text/html` (SPA rewrite). Images break silently and JS chunks fail with a MIME error. | Medium | PASS: rewrite excludes `/assets` and `/static`, so a real 404 |
| H-03 | Hosting | SPA rewrite for `/admin/...`, `/archive` deep links | PASS | – | PASS |
| B-01 | Build | `tsc --noEmit`, `vite build` | PASS | – | PASS |
| B-02 | Build | `dist/assets/README.md` deployed publicly | **FAIL** | Low | PASS: `.md` excluded from the copy |
| S-01 | Assets | Seed images exist (e.g. `assets/projects/dg-proj-001/cover.jpg`) | **FAIL**: not uploaded | Low | **Owner action**: add the files. The placeholder shows the expected path. |

Not covered: real Firebase sign-in in the browser (credentials are the owner's), and production Firestore writes. These were verified by code review and the rules logic. The demo mode exercised the same UI paths.

## Root causes and fixes

1. **R-01 / R-02: Recursive admin URLs.** `BrowserRouter` runs with `v7_relativeSplatPath`, so a relative `to="site"` inside the `admin/*` splat resolves against the *current full URL*. Nav links and the index `<Navigate>` now use absolute `ADMIN_BASE` paths (`src/components/admin/AdminLayout.tsx`). There is also an admin `*` route that renders a 404 card.
2. **A-02: Role not checked.** `isAdmin()` in `firestore.rules` now checks `data.get('role','owner') in ['owner','admin','editor']`. `checkIsAdmin` in `src/lib/storage.ts` mirrors it via `ADMIN_ROLES`.
3. **A-03 / A-04: Errors read as "not an admin".** `checkIsAdmin` returns an `AdminCheck` with a reason. `useAdminSession` maps permission and network errors to a new `check-error` status, discards stale checks, and exposes `retry()`. `AdminLogin` shows a reason-specific message.
4. **C-03: Unsaved edits lost.** `src/lib/unsavedChanges.ts` holds a module-level dirty flag set by `SiteEditor`. The admin nav and sign-out call `confirmDiscardChanges()`.
5. **C-04: Inquiry updates too broad.** The update rule is limited to `affectedKeys().hasOnly(['status'])`.
6. **U-03: White screens.** `src/components/ErrorBoundary.tsx` wraps the public outlet and the lazy admin app. Chunk-load errors trigger one reload, guarded by a 30-second sessionStorage stamp so it cannot loop.
7. **H-01 / H-02: Hosting.** `firebase.json` now has `cleanUrls`, the negated-glob rewrite `!/@(assets|static)/**`, and cache headers: `no-cache` for the shell, `max-age=31536000, immutable` for `/static/**`, and 1 day for `/assets/**`.
8. **R-06, R-07, C-02, U-01, U-02, B-02:** these are small, local fixes in `App.tsx`, `ItemDetailModal.tsx`, `ItemEditor.tsx`, `ArchiveExplorer.tsx` and `vite.config.ts`.

## Verify

```bash
npm run build                               # tsc + vite; must finish with no errors
firebase deploy --only firestore:rules
firebase deploy --only hosting
```

Then:

1. Open `/admin` and sign in. If you see "not an admin", use *Copy UID* and create `admins/<uid>` with `role: "owner"`, then click *Check again*.
2. Click every admin nav item several times. The URL must stay `/admin/<section>`.
3. Open `/admin/anything`. You should see the admin 404 card.
4. Run `curl -I https://drawablegroup.com/` and check for `cache-control: no-cache`. Run `curl -I https://drawablegroup.com/assets/missing.jpg` and check for a 404.
5. Edit Site Content and click another section. A discard prompt should appear.
