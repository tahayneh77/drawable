# Drawable Group — drawablegroup.com

Editorial portfolio + archive with a private CMS at `/admin`.
React 18 · TypeScript · Tailwind · Vite · Firebase (Auth + Firestore + Hosting — Spark-plan friendly, no Storage).

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173  ·  admin at /admin
npm run build      # type-check + production build → dist/
npm run preview    # serve dist/ locally
```

## Images — the `assets/` folder

Put exported images in `assets/` at the project root, e.g.

```
assets/projects/dg-proj-001/cover.jpg
assets/projects/dg-proj-001/a03-proposed-site-plan.jpg
```

- **Dev:** served at `/assets/...` straight from the folder (missing files return 404, not the SPA).
- **Build:** copied verbatim to `dist/assets/` (no hashing, so stored paths stay stable). Vite's own JS/CSS go to `/static/`.
- **Admin picker:** the image picker lists every image found in `assets/` (restart `npm run dev` / rebuild after adding files).
- Store paths as `/assets/...` or full URLs. `assets/…`, `./assets/…`, `projects/…` and Windows paths are normalised automatically; public Google Drive file links render via Drive thumbnails.
- If an image is missing, a drawing-sheet placeholder is shown with the expected path.

## Firebase setup (one-time)

1. **Firestore:** Firebase console → Build → Firestore Database → *Create database* (production mode).
2. **Auth:** Build → Authentication → *Sign-in method* → enable **Email/Password**, then *Users* → **Add user** (your admin login).
3. **Admin allowlist:** sign in at `/admin` once — the screen shows your UID. In Firestore create a document
   `admins/<your-uid>` with the string field `role: "owner"` (allowed roles: `owner`, `admin`, `editor`;
   a missing `role` counts as `owner`). Rules only allow writes from UIDs listed there with an allowed role.
   The login screen shows *Copy UID* and *Check again* buttons, and tells you whether access failed because the
   document is missing, the role is invalid, the rules are not deployed (permission denied) or you are offline.
4. **Deploy rules + site** (rules must be deployed — the console's default rules deny the admin check):
   ```bash
   npm install -g firebase-tools
   firebase login
   npm run build
   firebase deploy --only firestore:rules
   firebase deploy --only hosting
   ```
   Hosting serves `index.html` with `Cache-Control: no-cache` and the hashed bundles in `/static` as immutable,
   so a new deploy is picked up on the next page load. Missing files under `/assets` and `/static` return a real
   404 instead of the app shell.
5. In `/admin → Bulk Import → Seed sample content` to write the default site copy and the 13 sample entries (incl. `dg-proj-001`).
6. Hosting → *Add custom domain* → `drawablegroup.com`.

Until Firestore has content, the public site shows the built-in seed content so it is never empty.

## Firestore schema

| Path | Contents | Access |
| --- | --- | --- |
| `siteConfig/main` | brand, navigation, hero (+CTAs, meta), pillars, featured/archive headings, about, contact, footer | public read · admin write |
| `portfolioItems/{id}` | id, title, type (`project`·`case-study`·`article`), category, tags[], year, clientOrContext, featured, status (`published`·`draft`), readTimeMinutes, summary, coverImage, galleryImages[], externalUrl, externalLinks[], body, createdAt, updatedAt | public reads published only · admin all |
| `inquiries/{autoId}` | name, email, topic, message, status (`new`·`reviewed`·`archived`), createdAt | public create (validated) · admin read/update/delete |
| `admins/{uid}` | allowlist marker | console-only |

## Demo mode

`/admin` offers **Enter demo preview** in `npm run dev` (or when `VITE_ENABLE_DEMO=true`). It runs the whole CMS — and the
public site — off localStorage with the sample data, clearly labelled, without touching Firestore.

## Body text formatting

Plain text. `Heading:` lines (or `## Heading`) become numbered subheads, `- ` lines become bullets, blank lines split paragraphs.

## Bulk import

JSON (array of items, or `{ "items": [...] }`) or CSV with headers:
`id,title,type,category,tags,year,clientOrContext,featured,status,readTimeMinutes,summary,coverImage,galleryImages,externalUrl,externalLinks,body`.
List fields in CSV use `;` or `|`; externalLinks as `Label | https://url ; Label 2 | https://url2`. Download templates from the importer.
