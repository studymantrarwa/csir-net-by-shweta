# CSIR NET BY SHWETA

CSIR NET Life Science mock-test platform, **Directed by Shweta Mishra** (no photo used anywhere).
Plain HTML/CSS/JS frontend + Vercel serverless functions. **No npm dependencies** — Node builtins and `fetch` only.

## Features

- Responsive premium design with animations; `assets/logo.svg` + `assets/favicon.svg`.
- Navigation has **only 4 options** (top bar and mobile bottom bar): **Home / Mock / Mini Mock / More**.
- **Login + Register are one combined screen inside More → Account** (toggle on a single card).
  There is no login/register entry in the top or bottom navigation.
- Home: hero, how-it-works, and the complete **13-unit syllabus** section.
- **6 full mock tests** + **13 chapter mini mocks** (one per unit) in `data/tests.json` —
  **168 unique previous-year-pattern questions** with explanations.
- Exam hall: countdown **timer** (auto-submit at zero), **question palette**
  (answered / marked / current), mark-for-review, clear answer, progress bar.
- Marking: **+2 correct, −0.5 wrong** (25% negative marking), 0 unattempted.
- **Result** screen: score ring, correct/wrong/skipped/accuracy, full answer key with explanations.
- **My Results** (More): attempt history — local device always, account when signed in.
- **More**: premium profile card + grouped menu — Login/Register (one screen),
  My Results, Syllabus (13 units), Exam Guide, Information (Directed by
  Shweta Mishra), Privacy, and **Admin Panel** (admin only).
- **Admin Panel** (More, admin role only): add / edit / update / delete mock
  tests (seed tests included), registered users (Make/Remove Admin), all
  results. Students can only attempt tests — there is no Add Test option in
  the student panel, and `api/add-test.js` requires admin (403 for students).
  Admin emails come from `ADMIN_EMAILS` (default `studymantrarwa@gmail.com`).

## Structure

```
index.html            Single-page app (Home / Mock / Mini Mock / More / Exam / Result)
css/style.css         Premium responsive theme + animations
js/app.js             SPA logic, exam engine, auth, results, admin panel
data/tests.json       Seed data: 13 units, 6 full mocks, 13 mini mocks, 168 questions
assets/logo.svg       Brand logo (DNA helix mark)
assets/favicon.svg    Favicon
api/_store.js         Shared helpers: Vercel Blob REST, scrypt hashing, sessions
api/register.js       POST  create account -> { token, user }
api/login.js          POST  login -> { token, user }
api/me.js             GET   current user (Bearer token)
api/tests.js          GET   server-added tests (frontend merges with seed tests)
api/start.js          POST  start an attempt (auth) -> { attemptId }
api/submit.js         POST  submit answers + score (auth)
api/results.js        GET   signed-in user's submitted attempts (auth)
api/add-test.js       POST  add a mock test (ADMIN only, 403 for students)
api/admin-tests.js    POST/PUT/DELETE  admin test add/edit/delete
api/admin-users.js    GET/POST  admin user list + role change
api/admin-results.js  GET   admin: all submitted attempts
vercel.json           Function + cache/security header config
```

## Backend storage (Vercel Blob)

Users, sessions, added tests and attempts persist as JSON blobs via the
**Vercel Blob REST API** (`put` / `list` / `get`) using `process.env.BLOB_READ_WRITE_TOKEN`:

```
csir-net-by-shweta/users.json
csir-net-by-shweta/sessions.json   (only SHA-256 hashes of session tokens)
csir-net-by-shweta/tests.json
csir-net-by-shweta/attempts.json
```

- Passwords are hashed with Node `crypto.scrypt` (per-user salt, timing-safe compare).
- Session tokens are random 32-byte values; only their hash is stored; 30-day expiry.
- `BLOB_ACCESS` defaults to `private` — create a **Private** Blob store (recommended,
  since user data is stored). If you use a public store instead, set `BLOB_ACCESS=public`.

### If the Blob token is missing

Every API route returns a clear `503` JSON error (`BLOB_TOKEN_MISSING`, with setup
instructions). The frontend still loads fully: seed mock tests work **read-only**,
and results / added tests are saved in the browser's local storage on that device.

## Setup / deploy (Vercel)

1. Push this folder to a GitHub repository (or import the folder in Vercel).
2. In Vercel: **Add New → Project**, import the repo. Framework preset: **Other**.
   No build command, no output directory change — it is a static site + `api/` functions.
3. In the project: **Storage → Create Database → Blob**, choose **Private** access,
   and connect it to the project. This sets `BLOB_READ_WRITE_TOKEN` automatically.
   (For a public store, also add env var `BLOB_ACCESS=public`.)
4. Deploy. Open the site, go to **More → Account**, register, attempt a mock,
   and confirm the result appears in **More → My Results**.

## Local testing

```bash
# syntax-check all API files
for f in api/*.js js/app.js; do node --check "$f"; done

# serve the static site
python3 -m http.server 8000
# open http://localhost:8000  (API calls will 404 locally without `vercel dev`;
# seed tests still load read-only and results save on-device)

# full local stack (needs Vercel CLI + linked Blob store)
vercel dev
```

## Notes & limits

- Seed questions are previous-year-**pattern** practice questions written in CSIR NET
  Life Science style with explanations; they are not reproduced official papers.
  Confirm the official pattern/syllabus/dates with CSIR / NTA.
- Each collection is a single JSON blob (read-modify-write). This is simple and
  dependency-free and fine for a growing platform; under heavy simultaneous writes
  a real database (e.g. Postgres) would be the next step.
- Scores are computed in the browser and stored on submit; seed answers ship in
  `data/tests.json` for the read-only fallback and instant explanations.

## Admin Panel
- Admin emails: env `ADMIN_EMAILS` (comma-separated), default `studymantrarwa@gmail.com`. Registering/logging in with that email automatically gets role `admin`.
- Admin sees **More → Admin Panel**: add/edit/update/delete mock tests (seed tests too — edits save as server overrides, deletes as tombstones), view registered users, promote/remove admin, view all results.
- APIs: `api/admin-tests.js` (GET/POST/PUT/DELETE), `api/admin-users.js` (GET/POST role), `api/admin-results.js` (GET) — all guarded by `requireAdmin` in `api/_store.js`.

## Update — Deep analysis round (17 Dec 2026)
- More sub-pages (Account, My Results, Syllabus, Exam Guide, Information, Admin, Privacy) ab FULL PAGE khulte hain — menu gayab, Back button, deep-link `#more/<page>`, browser back support. Admin user/result detail bhi full page.
- **Grand Mock (Real CSIR Pattern):** 2 grand mocks `data/grand-mocks.json` — Part A 20 (attempt 15, +2/−0.5), Part B 50 (attempt 35, +2/−0.5), Part C 75 (attempt 25, +4/−1) = 145 questions, 200 marks, 180 min. Attempt limit enforce hoti hai, section tabs, grouped palette, instructions page, submit summary, part/unit-wise result, progress auto-save/resume.
- Admin users/email/results fix: har admin section alag load (ek fail = baki dikhen), 30s timeout, role server se fresh, backend Blob cache, slim payloads, tombstone delete propagation.
- Professional: search/filter mocks, best-score badge, share result, password toggle, offline banner, SEO/OG/manifest/robots/sitemap, focus/skip-link/print styles.

## Update — Grand Mock Builder in Admin Panel (17 Dec 2026)
- **More → Admin Panel → Tests → 🏆 + New Grand Mock (145 Q)** full-page builder khulta hai. Grand Mock ka **Edit** bhi yahi builder kholta hai (purana text-form Grand par nahi lagta, structure safe rehta hai).
- Builder: Part A 20 / Part B 50 / Part C 75 tabs with live counts + progress, attempt limits 15/35/25, marks +2/+2/+4, negative −0.5/−0.5/−1, duration 180 min (sab admin badal sakta hai, max marks auto-calculate). Har Part me **bulk paste/import** (7-line text blocks, `Answer: B` format, ya JSON array / poora Grand Mock JSON — sirf us Part wale questions aayenge; `.json`/`.txt` file import bhi) **append ya replace**, plus **structured one-question form** (question, 4 options, sahi answer, unit, topic, explanation) with edit/delete/move up-down. Draft device par auto-save, JSON export backup.
- Validation save se pehle live dikhti hai (counts, attempt, marks, adhoore questions) aur **server bhi** `normalizeTest` (`api/_store.js`) me Grand counts 20/50/75, attempt/marks/negative validate karke canonical sections + maxMarks banata hai — galat Grand Mock save nahi hoga.
- Save `POST /api/admin-tests` (naya, `grand-<timestamp>` id) / `PUT /api/admin-tests` (edit, seed Grand edit = server override, same id) se hota hai; naya Grand Mock turant **Mock list** me Grand badge ke saath dikhta hai. Students ko builder nahi dikhta, API student par 403.
