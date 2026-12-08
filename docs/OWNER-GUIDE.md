# Drawable Group: Owner's Guide

How to run **drawablegroup.com** day to day: what visitors see, how to edit it in **Studio CMS** at `/admin`, and how to ship code changes.

> **The two kinds of change.**
> - **Content** (text, projects, articles, inquiries) is stored in Firestore. Edit it in `/admin`. It goes live **as soon as you save**, with no deploy.
> - **Code and images** (anything in `src/` or `assets/`) live in this repository. They go live only after `npm run build` and `firebase deploy --only hosting`.

---

## Contents

1. [Website overview & public experience](#1-website-overview--public-experience)
2. [Accessing & navigating Studio CMS](#2-accessing--navigating-studio-cms-admin)
3. [Content workflows](#3-content-workflows)
   - [3.1 Site Content](#31-editing-site-sections-site-content)
   - [3.2 Portfolio & Articles](#32-portfolio--articles)
   - [3.3 Bulk Import](#33-bulk-import)
   - [3.4 Inquiry Inbox](#34-inquiry-inbox)
4. [Developer & deployment cheat sheet](#4-developer--deployment-cheat-sheet)
5. [Troubleshooting](#5-troubleshooting)

---

## 1. Website overview & public experience

### 1.1 Where the data comes from

The public site reads two Firestore sources once per page load:

| Firestore location | What it holds | Who can read it |
|---|---|---|
| `siteConfig/main` | Every heading, paragraph, link, FAQ, service tier and contact detail | Everyone |
| `portfolioItems/{id}` | Projects, case studies and articles | Everyone, but only entries with `status: "published"` |
| `inquiries/{id}` | Contact-form messages | Admins only. The public can only *create* them. |
| `admins/{uid}` | Who may use Studio CMS | Only the user it describes; never writable from the site |

**Fallback.** If Firestore has **no** `siteConfig/main` **and no** published items, or if it can't be reached, the site shows the built-in seed content from `src/data/seedData.ts`. The site is therefore never blank, but in that state you are not seeing your live data.

**Title styling.** In any section title, wrap words in `*asterisks*` to show them in the accent style. Example: `See how your building works. Then *draw it right.*`

### 1.2 The home page, top to bottom

| # | Section | Anchor | Edited in Site Content panel | What visitors do |
|---|---|---|---|---|
| — | **Navbar** | — | A · Brand, B · Navigation | Jump to sections. Light/dark toggle. Mobile menu. |
| 01 | **Hero** | top | C · Hero | Read the headline and side index, then click the two CTAs. The **showcase** card on the right shows one project. |
| 02 | **The Issue** (thesis) | `#issue` | C2 · The Issue | Read the narrative. The callout (`Term: explanation`) has its term highlighted. |
| 03 | **What's in your set** (framework) | `#framework` | C3 · Framework | Three tabs: **tappable terms**, a **radial map** of areas scored 1–5, and a **phase roadmap** (P1–P6). |
| 04 | **Meet the types** (directory) | `#types` | C4 · Types | Cards that link into the archive (`/archive?category=…`, `?tag=…`, `?type=…`). Each card shows a live entry count. |
| 05 | **How it's built** (01 / 02 / 03) | `#approach` | D · Pillars | Numbered steps, stats and a CTA. |
| 06 | **In their words** (proof strip) | `#proof` | D2 · Testimonials | A horizontal scroller. With no quotes entered, it shows **featured projects** instead, so nothing is made up. |
| 07 | **About** | `#about` | F · About | Bio, optional portrait, location tags and stats. |
| 08 | **Featured work → Services → Library** | `#work`, `#services`, `#library` | E · Featured & archive headings, D3 · Services | See 1.3. |
| 09 | **Questions** (FAQ) | `#faq` | D4 · FAQ | An accordion; click a question to open it. |
| 10 | **Contact** | `#contact` | G · Contact | The inquiry form. See 1.4. |
| — | **Footer** | — | H · Footer | Note, navigation repeat, contact email, copyright. |

There is also a standalone **Archive page** at `/archive`. It uses the **E · Archive** eyebrow, title and intro, plus the same explorer.

### 1.3 Featured Work, Archive Explorer and the entry reader

**Featured Work** (`#work`) shows entries that are **both** `featured: true` **and** `status: "published"`.
- Sorted newest year first.
- Capped at **E · Max items** (default 5).
- The first entry is the large lead card.

**Hero showcase** shows the entry whose ID is in **C · Showcase item ID**. If that field is empty, it shows the latest featured item.

**Archive Explorer** (in `#library` and on `/archive`) searches and filters every **published** entry. Its state lives in the URL, so any filtered view can be bookmarked or shared:

| URL parameter | Example | Meaning |
|---|---|---|
| `q` | `?q=retaining wall` | Search over title, summary, category, client, type, year, tags and body |
| `type` | `?type=project` | `project`, `case-study` or `article` |
| `category` | `?category=Residential Architecture` | Exact category |
| `tag` | `?tag=Extension&tag=Remodel` | One or more tags |
| `year` | `?year=2026` | Year |
| `sort` | `?sort=year-asc` | `year-asc` (oldest first) or `title`; default is newest first |
| `page` | `?page=2` | Page of results |

**Entry reader.** Clicking any card opens a side panel and adds `?item=<id>` to the URL. Example:

```
https://drawablegroup.com/archive?item=dg-proj-001-oxfordshire-residence-extension
```

The reader shows:
- the cover and gallery
- the formatted body (see 3.2.4)
- external links
- up to three related entries, matched on category and shared tags

**Copy link** copies the direct URL. A draft or deleted ID shows "This entry is not available."

### 1.4 The Contact / Inquiry form

1. The visitor fills in **Name** (2–120 characters), **Email**, **Topic**, and **Message** (20–5,000 characters).
   - The Topic choices come from **G · Inquiry topics**.
2. On **Send inquiry**, the site writes a new document to `inquiries/{auto-id}` with `status: "new"` and the server time.
   - Firestore rules reject anything malformed or with extra fields.
3. The visitor sees **G · Confirmation message** plus a 6-character reference: the last 6 characters of the document ID, in capitals.
4. The message appears in **Studio CMS → Inquiry Inbox → New** (see 3.4).

A hidden spam-trap field quietly discards bot submissions.

---

## 2. Accessing & navigating Studio CMS (`/admin`)

### 2.1 Signing in

1. Go to **https://drawablegroup.com/admin**.
2. Enter the **Email** and **Password** of your Firebase Authentication user, then click **Sign in**.
   - To reset the password, click **Forgot password**. Firebase emails you a reset link.
3. You land on **Site Content** (`/admin/site`).

Login error messages:

| Message | Cause |
|---|---|
| "Email or password is incorrect." | Wrong email or password |
| "Email/password sign-in is not enabled…" | Turn on Email/Password in Firebase console → Authentication → Sign-in method |
| "Too many attempts…" | Firebase throttling; wait a few minutes |

### 2.2 How admin authorization works

Signing in proves **who** you are. Being an admin is a separate check: Studio CMS reads `admins/{your-uid}` in Firestore. The Firestore rules run the same check on every write.

To be an admin, **all three** must be true:
- you are signed in
- the document `admins/{uid}` exists
- its `role` field is `owner`, `admin` or `editor` (a missing `role` counts as `owner`)

**First-time setup (or adding a person):**

1. The person signs in at `/admin`. The screen shows **"Signed in as …, but this account does not have Studio access."** with their **UID**.
2. Click **Copy UID**.
3. Open the **Firebase console** → project **drawable-group** → **Firestore Database** → **Start collection** (or open `admins`).
4. **Document ID**: paste the UID. Add a field: **`role`** (string) = **`owner`**. Click **Save**.
5. Back on `/admin`, click **Check again**. The CMS opens.

**To remove someone:** delete their `admins/{uid}` document. Optionally disable their user in Authentication too.

If the login screen says **"Firestore refused the check"**, the security rules are not deployed. Run `firebase deploy --only firestore:rules` (section 4).

### 2.3 Tour of the four tabs

The left sidebar (a ☰ menu on mobile) has:

| # | Tab | URL | Purpose |
|---|---|---|---|
| 01 | **Site Content** | `/admin/site` | Every word on the public site (`siteConfig/main`) |
| 02 | **Portfolio & Articles** | `/admin/archive` | Create, edit, publish, feature and delete entries. Shows the entry count. |
| 03 | **Bulk Import** | `/admin/import` | Import JSON/CSV, export a backup, seed sample content |
| 04 | **Inquiry Inbox** | `/admin/inbox` | Contact-form messages. Shows a badge with the number of **new** messages. |

The sidebar also has:
- **View site ↗**
- a **Dark/Light** toggle
- **Sign out**

If you try to leave Site Content with unsaved edits, the CMS asks you to confirm first.

**Demo mode.** Demo mode only exists in local development (`npm run dev`). It shows **Local / demo preview** on the login screen and a yellow banner on the site.
- Everything you do there is saved **only in that browser** (localStorage), never in Firestore.
- Use **Exit demo** to return to real data.
- It is not available on the live site.

---

## 3. Content workflows

### 3.1 Editing site sections (Site Content)

The page is a long form split into lettered panels. A **sticky save bar** at the bottom shows its state:
- **● Unsaved changes** — you have edits that are not saved yet
- **All changes saved** — nothing to save
- after saving, the result of the save

**Every edit follows the same routine:**

1. Open **Site Content**.
2. Scroll to the panel (the table in 1.2 maps panels to sections).
3. Edit the fields.
4. Click **Save changes**. The bar shows **"Published to Firestore — the live site now shows these changes."**
5. Reload drawablegroup.com to see the change.

The other two buttons in the bar:
- **Discard** reverts to the last saved version.
- **Load defaults** fills the form with the built-in copy. Nothing is saved until you click **Save changes**.

If you see **"No siteConfig/main document exists…"**, the live site is showing defaults. Clicking **Save changes** once creates the document.

**Panel reference:**

| Panel | Fields |
|---|---|
| **A · Brand** | **Name** (navbar, footer, browser tab), **Monogram**, **Tagline** |
| **B · Navigation** | A list of **label + link**. Use `/#work`, `/#about`, `/#contact` for home anchors, `/archive?type=article` for filtered archive views, or full `https://` URLs. |
| **C · Hero** | **Eyebrow**, **Headline**, **Showcase item ID**, **Positioning summary**, **Primary CTA**, **Secondary CTA**, **Side index** (label/value pairs) |
| **C2 · The Issue** | **Eyebrow**, **Title**, **Narrative**, **Callout** (`Term: explanation`), **CTA** |
| **C3 · Framework** | **Eyebrow**, **Title**, **Intro**, then one block per tab: Tab 1 terms (name, large value, description, example), Tab 2 map areas (name, description, **score 1–5**), Tab 3 phases (code, title, description) |
| **C4 · Types** | **Eyebrow**, **Title**, **Intro**, and cards (name, description, **href**). Counts are calculated from the href. |
| **D · How it's built** | **Eyebrow**, **Title**, **Intro**, pillars (number, title, description), **Stats under the steps**, **Note**, **CTA** |
| **D2 · Testimonials** | **Eyebrow**, **Title**, **Intro**, quotes (quote, name, role, context). Only add real quotes you have permission to use. |
| **D3 · Services** | **Eyebrow**, **Title**, **Intro**, tiers (name, tagline, price note, **includes** lines, button label, highlighted). The comparison table matches identical *includes* wording across tiers. |
| **D4 · FAQ** | **Eyebrow**, **Title**, and question/answer pairs |
| **E · Featured & archive headings** | **Featured eyebrow/title/intro**, **Max items**, **Archive eyebrow/title/intro** |
| **F · About** | **Eyebrow**, **Title**, **Bio** (blank line = new paragraph), **Portrait** (Browse `/assets`), **Location / context tags** (one per line), **Stats** |
| **G · Contact** | **Eyebrow**, **Title**, **Intro**, **Email**, **Phone** (empty = hidden), **Location**, **Availability**, **Inquiry topics** (one per line), **Confirmation message** |
| **H · Footer** | **Footer note**, **Copyright name** |

**Working with lists** (navigation, FAQ, pillars, tiers, and so on):
- **Add …** appends a row.
- **↑ / ↓** reorder rows. The order on screen is the order on the site.
- **✕** removes a row.

**Example: add an FAQ item.**

1. Go to **D4 · FAQ** and click **Add question**.
2. Fill in:
   - **Question:** *Do you produce permit-ready drawing sets for Fairfax County?*
   - **Answer:** *Yes — architectural (A-series) and structural (S-series) sets…*
3. Move it with **↑** to where you want it.
4. Click **Save changes**. Check `/#faq`.

**Example: point the hero at your flagship project.**

1. In **C · Hero → Showcase item ID**, enter `dg-proj-001-oxfordshire-residence-extension`.
2. Click **Save changes**.

### 3.2 Portfolio & Articles

#### 3.2.1 The list

- **Filter chips:** **all**, **published**, **draft**, **featured** (each with a count).
- **Search:** title, ID, tag or client.
- **Type filter**, and sort by **Year**, **Title** or **Last updated**.
- 25 rows per page.
- Each row has two switches: **Published** and **Featured**. They save **instantly**, with no Save button.
- Each row also has **Edit**, **Duplicate** and **Delete**.

#### 3.2.2 Creating an entry

1. Click **+ New entry**.
2. At the top of the editor, set the **Published** switch (off = draft) and the **Featured** switch.
3. Fill in the fields below.
4. Click **Create**. On later edits the button says **Save**; **Cancel** closes without saving.

| Field | Required? | Rules / example |
|---|---|---|
| **Title** | **Yes** | `Residential Remodel, Rear Extension & Garage — Great Falls, VA` |
| **ID (document key)** | **Yes** | Generated from the title. You can override it with your own numbering, e.g. `dg-proj-014-…`. No spaces or slashes. Must be unique. **Can't be changed after creation.** |
| **Type** | **Yes** | **Project**, **Case Study** or **Article** |
| **Category** | Recommended | Pick an existing one or type a new one, e.g. `Residential Architecture`. Missing becomes `Uncategorised`. |
| **Year** | Recommended | 1900–2100. Defaults to the current year. |
| **Read time (min)** | Optional | Calculated from the text (about 220 words per minute) if left empty |
| **Client / context** | Optional | `Top Line for Remodeling and Reinvention LLC` |
| **Tags** | Optional | Comma-separated: `Residential, Extension, Remodel, Structural Framing` |
| **Summary** | Recommended | 1–2 sentences, shown on cards |
| **Cover image** | Recommended | `/assets/projects/dg-proj-001/cover.jpg`, or use **Browse /assets** |
| **Gallery** | Optional | Type a path and press **Enter**, or use **Browse /assets**. Reorder with **↑ / ↓**, remove with **✕**. |
| **Primary external URL** | Optional | e.g. a Google Drive PDF of the full set. Must start with `https://`. |
| **Additional links** | Optional | Label + URL pairs |
| **Narrative** | Optional | Use **Write / Preview** to check the formatting (3.2.4) |

The editor lists any errors at the top (missing title, ID already used, bad year, and so on). **Create/Save is blocked until they are fixed.**

#### 3.2.3 Images and assets

Images are **not** uploaded through the CMS. There is no Firebase Storage. They are files in the repository's `assets/` folder, served from `https://drawablegroup.com/assets/...`.

1. Put the files under `assets/projects/<short-id>/`. For example, for your real project the paths are:
   ```
   assets/projects/dg-proj-001/cover.jpg
   assets/projects/dg-proj-001/a03-proposed-site-plan.jpg
   assets/projects/dg-proj-001/a07-ground-floor-plan.jpg
   assets/projects/dg-proj-001/a08-first-floor-plan.jpg
   assets/projects/dg-proj-001/a10-elevations.jpg
   ```
   > **Currently that folder only contains `.gitkeep`.** These five images still need to be added. Until then the site shows a drawing-sheet placeholder with the expected path.
2. Use lowercase file names with hyphens. Paths are **case-sensitive** online: `Cover.JPG` ≠ `cover.jpg`.
3. Run `npm run build` and `firebase deploy --only hosting` (section 4). Images only go live with a deploy.
4. In the editor, the paths can be typed even before the files exist. **Browse /assets** lists only the files that were in `assets/` when the CMS was last built or deployed.

Full `https://` image URLs (for example a public CDN) also work in any image field.

#### 3.2.4 Formatting the narrative (body)

Plain text with a few simple rules:

```
Project Overview:
Architectural and structural plan sets for a residential remodeling…

Architectural Scope (A-Series):
- Site plans and proposed extension footprints…
- Exterior elevations, building sections, and life safety plans.

## Structural Scope
Foundation plan, framing plans and steel beams (W12x40, W10x39)…
```

| You type | You get |
|---|---|
| A line ending in `:` (up to 80 characters) | A subheading |
| `## Heading` (or `#` / `###`) | A subheading |
| `- item`, `* item` or `• item` | A bullet list |
| A blank line | A new paragraph |

#### 3.2.5 Publishing, featuring, ordering

- **Draft vs Published:** drafts are invisible to the public (blocked by the Firestore rules, not just hidden). Flip the row's **Published** switch to go live.
- **Featured:** shows the entry in **Featured Work** and in the proof strip, as long as it's also published.
- **Ordering:** there is no manual order. The public site sorts by **Year (newest first)**. The first featured entry is the newest one.
  - To control which entry leads, adjust **Year**.
  - Or reduce **E · Max items** so fewer entries show.
  - The **Showcase item ID** sets the hero project separately.
- **Categories and tags** feed the Archive filters and the **C4 · Types** card counts. Keep the spelling consistent. `Residential Architecture` and `Residential architecture` count as two different categories.

#### 3.2.6 Duplicating and deleting

- **Duplicate** opens a new draft with the ID `<id>-copy` and title `<title> (copy)`. Change the ID before clicking **Create** if you use numbered IDs.
- **Delete** asks for confirmation, then **permanently** removes the Firestore document. Images in `assets/` are not touched.
- To hide an entry without losing it, switch **Published** off instead.
- Take a backup first: **Bulk Import → Export all as JSON**.

### 3.3 Bulk Import

#### 3.3.1 Format

Click **JSON template** or **CSV template** in panel **A · Source data** to download a ready-to-fill file.

**JSON:** an array of objects, or `{ "items": [ … ] }`. Example (a new entry following your numbering):

```json
[
  {
    "id": "dg-proj-014-mclean-basement-finish",
    "title": "Basement Finish & Egress Window — McLean, VA",
    "type": "project",
    "category": "Residential Architecture",
    "tags": ["Residential", "Basement", "Permit Set"],
    "year": 2026,
    "clientOrContext": "Private client",
    "featured": false,
    "status": "draft",
    "summary": "Permit drawing set for a basement finish with a new egress window and bathroom.",
    "coverImage": "/assets/projects/dg-proj-014/cover.jpg",
    "galleryImages": ["/assets/projects/dg-proj-014/a01-plan.jpg"],
    "externalUrl": "https://drive.google.com/file/d/FILE_ID/view",
    "externalLinks": [{ "label": "Full drawing set (PDF)", "url": "https://drive.google.com/file/d/FILE_ID/view" }],
    "body": "Overview:\nScope of work…\n\nDeliverables:\n- A-101 Basement plan\n- A-201 Sections"
  }
]
```

**CSV:** the first row must be a header and must include at least `title`. All columns:

```
id,title,type,category,tags,year,clientOrContext,featured,status,readTimeMinutes,summary,coverImage,galleryImages,externalUrl,externalLinks,body
```

CSV rules:
- `tags` and `galleryImages` are separated by `;` or `|`. Example: `Residential;Basement;Permit Set`
- `externalLinks` format: `Full set (PDF) | https://… ; Site photos | https://…`
- Wrap any cell that contains commas or line breaks in `"double quotes"`.

**Rules for both formats:**

| Field | Rule |
|---|---|
| `title`, `type` | **Required.** If either is missing, that row is an error and is skipped. |
| `type` | `project`, `case-study` or `article`. Common variants such as `projects`, `case study` and `essay` are accepted. |
| `status` | `published` or `draft` (also accepts `live`, `hidden`, `true`, `false`…). **Missing means draft.** |
| `featured` | `true/false`, `yes/no`, `1/0` |
| `year` | 1900–2100. Missing means the current year (a warning). |
| `id` | No spaces or slashes. Missing means it is generated from the title (a warning). |
| Images | `/assets/…` or `https://…`. Paths like `assets/…` or `projects/…` are corrected automatically. |

#### 3.3.2 Importing safely, step by step

1. **Back up first:** at the bottom, click **Export all as JSON**. It saves `drawable-archive-YYYY-MM-DD.json`.
2. **Load your data:** drop the `.json`/`.csv` onto the dashed box, click **browse**, or paste into the text area.
   - The format is detected automatically; you can force **JSON** or **CSV**.
3. **Read the preview (panel B).** The header shows: *rows · valid · with errors · new · existing*. Each row is marked:
   - **New**: the ID doesn't exist yet, so it will be created.
   - **Update** or **Skip**: the ID already exists (see step 4).
   - **Error**: the row is skipped. The reason is listed, for example *Title is required*, *Unknown type*, or *Duplicate ID in this file*.
   - Yellow **warnings** don't block the import, but read them.
4. **Choose what happens to existing IDs:**
   - **Overwrite** replaces the existing entry with the row.
   - **Skip** leaves existing entries untouched and creates only new ones. **This is the safest choice when you're adding entries.**
5. Click **Import N entries** and confirm the dialog. A progress counter runs, then the result shows, e.g. *"Imported 12 entries, skipped 3 existing."*
6. Check **Portfolio & Articles**. Imported drafts need the **Published** switch turned on.

**Avoiding duplicates:**
- Always give every row an explicit `id` (e.g. `dg-proj-014-…`). The ID is the document key, so re-importing the same file updates entries instead of copying them.
- Rows that share an ID **within one file** are both marked as errors.
- If you leave `id` out, it is generated from the title. Re-importing after a title change then creates a *second* entry.

#### 3.3.3 Other tools on this page

- **Export all as CSV** opens in Excel or Google Sheets for bulk editing. Re-import it with **Overwrite**.
- **Seed sample content (N entries)** is for a fresh, empty database only.
  - It writes the default site copy only if `siteConfig/main` doesn't exist yet.
  - It writes the sample entries, including `dg-proj-001-oxfordshire-residence-extension`.
  - It never overwrites existing IDs.

### 3.4 Inquiry Inbox

#### 3.4.1 Reading and managing messages

1. Open **Inquiry Inbox**. The sidebar badge shows how many messages are **New**.
2. Use the filter chips **New**, **Reviewed**, **Archived** and **All**, or the search box (name, email, topic, message).
3. Click a message to read it. **Opening a New message marks it Reviewed automatically.**
4. Actions on the open message:
   - **Reply by email** opens your mail app with the subject `Re: <topic> — Drawable Group`.
   - **Mark new**, **Mark reviewed** or **Mark archived** change its status.
   - **Delete** removes it permanently after a confirmation. Prefer **Mark archived** to keep a record.

Status workflow: **New → Reviewed** (on opening) **→ Archived** (once handled). The Firestore rules only let admins change the status; a message's content can never be edited.

#### 3.4.2 Testing the form end to end

1. Open **https://drawablegroup.com/#contact** in a private window, so you're not signed in.
2. Fill in:
   - **Name:** `QA Test`
   - **Email:** your own address
   - **Topic:** any topic
   - **Message:** at least 20 characters, e.g. `Test inquiry — please ignore. Checking the form end to end.`
3. Click **Send inquiry**. You should see the confirmation message and a 6-character reference.
4. In `/admin` → **Inquiry Inbox → New**, the message appears at the top. Its reference matches the last 6 characters of its document ID in the Firestore console.
5. Open it to check it moves to **Reviewed**, then **Mark archived** or **Delete** it.

If step 3 shows *"Your message could not be accepted…"*, the rules rejected it: the rules or the fields don't match. Redeploy the rules (section 4).

There are no email notifications. Check the inbox regularly; the badge counts what's new.

---

## 4. Developer & deployment cheat sheet

Run all commands in the project folder (`C:\Users\user\Desktop\drawable\drawable`).

### 4.1 One-time setup

```powershell
npm install
```
```powershell
npm install -g firebase-tools
```
```powershell
firebase login
```

The Firebase project is already set in `.firebaserc` (`drawable-group`). Check it with:

```powershell
firebase use
```

### 4.2 Everyday commands

| Task | Command | Notes |
|---|---|---|
| Run locally | `npm run dev` | Opens http://localhost:5173. Hot reload. Images are served from `assets/`. Demo mode is available. |
| Type-check only | `npm run typecheck` | |
| Production build | `npm run build` | Type-checks, then builds to `dist/`. JS/CSS go to `dist/static/`, and `assets/` is copied to `dist/assets/`. |
| Preview the build | `npm run preview` | Serves `dist/` locally |
| Deploy the website | `firebase deploy --only hosting` | Run `npm run build` first |
| Deploy security rules | `firebase deploy --only firestore:rules` | After any change to `firestore.rules` |
| Build + deploy everything | `npm run deploy` | Hosting + rules + indexes |

**Typical release:**

```powershell
npm run build
```
```powershell
firebase deploy --only hosting
```

Then open https://drawablegroup.com and hard-reload (**Ctrl+F5**).

### 4.3 Syncing with GitHub (`tahayneh77/drawable`)

Normal routine after a change:

```powershell
git status
```
```powershell
git add -A
```
```powershell
git commit -m "Describe the change"
```
```powershell
git push origin main
```

- Never commit `.env` files or service-account keys.
- The Firebase web config in `src/lib/firebase.ts` is public by design. It is protected by the Firestore rules, not by secrecy.

> **⚠ Current state, December 2026.** The GitHub `main` branch has one commit (`f873281 "drawable"`). It contains only `.claude/launch.json` and a `drawable` folder pointer, and shares **no history** with this project, so `git push` will be **rejected**. Pick one fix, once:
> - **Make GitHub match this project** (replaces that one remote commit):
>   ```powershell
>   git push --force-with-lease origin main
>   ```
> - **Keep both histories** (merge, then push):
>   ```powershell
>   git pull origin main --allow-unrelated-histories
>   ```
>   ```powershell
>   git push origin main
>   ```
> After that, plain `git push` works again.

### 4.4 Where things live

| Path | What |
|---|---|
| `src/App.tsx` | Public routes (`/`, `/archive`, 404) and the lazy `/admin/*` route |
| `src/components/public/` | The 10 home sections, Archive Explorer, entry reader, contact form |
| `src/components/admin/` | Studio CMS (layout, login, the four tabs, item editor) |
| `src/lib/storage.ts` | All Firestore reads and writes, admin check, demo fallback |
| `src/lib/items.ts` | Entry normalisation, validation, CSV, body formatting |
| `src/data/seedData.ts` | Built-in default copy and sample entries |
| `assets/` | Images, served at `/assets/...` |
| `firestore.rules` | Security rules |
| `firebase.json` | Hosting: SPA rewrite, cache headers |
| `docs/QA-REPORT.md` | QA audit and fixes |

---

## 5. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Site still shows the old version after a deploy | The browser has old HTML or JS | Press **Ctrl+F5**. `index.html` is sent `no-cache`, so a normal reload usually works; if a page was open during the deploy, it reloads itself once. |
| Content edit not visible | The page was loaded before you saved | Reload. Content changes need no deploy. |
| New image shows a placeholder | The file isn't deployed, or the path doesn't match (case-sensitive) | Check that the file exists in `assets/…` with the exact name, then build and deploy hosting. Open the image URL directly; a **404** means it isn't there. |
| **Browse /assets** doesn't list a new image | The list was made at build time | Rebuild and deploy, or type the path by hand |
| Login: *"…auth/unauthorized-domain…"* | The domain isn't allowed in Firebase Auth | Firebase console → **Authentication → Settings → Authorized domains** → add `drawablegroup.com` (and `www.drawablegroup.com` if used) |
| Login: *"Email/password sign-in is not enabled"* | Provider turned off | Authentication → Sign-in method → enable **Email/Password** |
| *"…does not have Studio access"* | No `admins/{uid}` document, or it has the wrong role | Section 2.2: **Copy UID**, create the document with `role: "owner"`, then click **Check again** |
| *"Firestore refused the check"* or *"Missing or insufficient permissions"* when saving | The rules aren't deployed, or are out of date | `firebase deploy --only firestore:rules` |
| *"Firestore could not be reached"* | Network problem | Check the connection, then click **Check again** |
| Site shows sample or default content | Firestore has no config or published items, or it's unreachable | Save **Site Content** once, publish at least one entry, check the console for errors |
| Contact form: *"could not be accepted"* | The rules rejected the fields | Redeploy the rules. Make sure the message is at least 20 characters. |
| Entry link says *"not available"* | The entry is a draft, was deleted, or the ID is wrong | Publish it, or fix the link |
| `/admin/something-odd` shows *"This page does not exist"* | Unknown CMS address | Click **Go to Site Content** |
| `git push` rejected | The remote has unrelated history | See 4.3 |
| `firebase deploy` asks for login / *"not authorized"* | Session expired, or wrong Google account | `firebase logout`, then `firebase login`, then `firebase use drawable-group` |
