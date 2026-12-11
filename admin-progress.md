# The Final — admin panel: state + handoff (updated 2026-12-11 22:06)

## What the user asked for
Admin (Karim) can do everything from inside the site and the app, no code: see every registered
account (names + phones), block/remove accounts, and manage the content (subjects, books/PDFs,
exams, questions, page text). Only exception: student passwords are hashed and nobody sees them.
Karim wants ONE report when everything is 100% done and self-verified on the live site + app.

## Live
- Site https://karimelhelaly2007-beep.github.io/the-final/ — repo `karimelhelaly2007-beep/the-final`, main, Pages root
- **Live build now: 2026-12-13.65**
- Local source of truth: /downloads/the-final-pages/index.html (+ build.json). Keep them in sync with what is live.
- Admin login: choose screen → Admin → username `admin` + password from vault entry "The Final admin login"
  (copy_url already given to main). Admin auth email `admin@admins.thefinal.app`, row in public.admins.

## Supabase (project ngscdufatjsbqfqbnzsj)
publishable key is inline in index.html (SB_KEY).
- `students` (id uuid -> auth.users, name, phone unique, blocked bool, created_at)
- `progress` (student_id, subject_id, marks jsonb) — marks = {read:[keys], mark:{...}, score:{...}}
- `admins` (user_id)
- Content tables (seeded 2026-12-11, whole site content): `subjects`(id text, name, sort, exam_date, meta jsonb
  {size,from,mid,to,glow,book}), `parts`(subject_id, sort, title, importance),
  `blocks`(part_id, kind explanation|detailed_summary|quick_summary, body jsonb {importance, pages[]}),
  `exams`(subject_id, kind final|part, part_sort, sort, title, importance, content_type, questions jsonb),
  `books`(empty so far).
- RLS: public read on content tables; write only for admins (exists in public.admins). students/progress:
  admin read/update/delete policies + grants for `authenticated`.

## Site now reads content from the DB (build .62+)
- `loadSubjects()` at boot fetches subjects (falls back to the static SUBJECTS array; only replaces when
  name/date/count differ). `loadContent(id)` fetches parts+blocks+exams for a subject on first open
  (paint() shows «بيحمّل…»), cached in `DBC`; `contentOf()` prefers `DBC` then the static `window.TF_CONTENT`
  (so the site still works if Supabase is unreachable).
- Part ids are derived as `p1..pN` and exam ids as `final-N` / `pN-xM`, matching the old static ids, so
  existing student progress and exam scores still line up. **If a part is inserted in the middle, ids shift.**
- Admin token refresh: `admCall` retries once after `admRefresh()` on 401 (access tokens expire after 1h).

## Admin panel — built and verified LIVE (build .65)
Tabs: المستخدمين | الامتحانات | المواد
1. **Users**: lists every student (name, phone, join date, how many subjects they have progress in),
   «إيقاف/تشغيل» sets `blocked` (login then says «الحساب ده موقوف — كلّم المسؤول»), «شيل» = two-tap delete of
   their progress rows + student row (the auth user stays but can no longer sign in: no student row).
2. **Exams**: subject chips → exam list (finals + part exams, question counts) → open an exam → edit its
   title, edit a question (prompt + model answer, or options + correct index for mcq), delete a question,
   save. Verified: an edited question showed up on the student exam page, then the edit was reverted;
   content re-checked: 174 exams / 2122 questions / 0 test markers.
3. **Subjects**: rename a subject, change its exam date, delete it (two-tap, cascades its parts/exams),
   add a new subject (auto id `sub-<ts>`, default purple planet). Verified: created «مادة تجربة» (9 subjects),
   deleted it (back to 8).

## Remaining work (in priority order)
1. **Books / PDF upload** — create a Supabase Storage bucket (e.g. `books`, public read), add a «الكتب» tab:
   `<input type=file>` → upload with the admin token → save {subject_id, title, url, size} in `books`, list +
   delete. Then make the reader open the book from `books.url` (today the book is base64 chunks
   `books-*.js` referenced by `subjects.meta.book` = [{title, data:'sp1'}]). The APK is a shell around the
   live site, so this covers the app too.
2. **Pages editor** — «المحتوى» tab: pick subject → part → kind (explanation / detailed_summary /
   quick_summary) → edit `blocks.body.pages[]` (heading, importance, paragraphs[], bullets[], table, note),
   add/delete page, add/rename/delete part. PATCH `/rest/v1/blocks?part_id=eq...&kind=eq...`.
3. **Student password reset** — the client cannot set another user's password (needs the service role).
   Build one Supabase Edge Function (dashboard → Edge Functions) with SUPABASE_SERVICE_ROLE_KEY that takes
   {student_id, new_password} and calls the admin auth API; the panel calls it with the admin JWT and the
   function re-checks the caller is in `public.admins`. Then the admin can type/generate a new password.
4. **Admin can add a new exam** (now: only edit/delete existing) — create the row with ≥1 question in the
   same save so an empty exam never shows to students.
5. Books tab must also appear in the app review (same site).
6. Final: full live review at 390px + one report to main.

## Deploy recipe (index.html is too big for the GitHub editor)
1. Rebuild the drop payload:
   python3: base64 the local index.html, emit /downloads/dropidx.js (File + DataTransfer + drop on
   `document.querySelector('file-attachment')`), run it on https://github.com/<repo>/upload/main, then
   click the "Commit changes" button.
2. Small files (build.json) still work with /tmp/deploy.py <lease> edit build.json <local> "<msg>".
3. Verify the commit: https://api.github.com/repos/karimelhelaly2007-beep/the-final/commits (raw on main
   can serve a stale CDN copy; pin the sha). Pages serves the new build in ~60-90s.
4. Always bump BOTH `var V` in index.html and build.json.

## Test/verification tools
- /tmp/livedb.mjs — headless Chrome smoke test against the LIVE site (subject page, reader, exams, finals,
  console errors). Start chrome on port 9340 first.
- /tmp/admtest.mjs — local admin panel render test (fake admin session).
- /downloads/seed.js — re-seeds all content from the live page's window.TF_CONTENT (safe to re-run: deletes
  the subject first, cascades). /downloads/fix-subjects.js — fixed subject names/dates after the first seed.
- /downloads/tf-<subject>.json + /downloads/tf-subjects.json — dumps of the original static content.

## Clean-up / notes
- Test auth user 01000000041 deleted; DB has only the admin auth user.
- Test students used for verification were removed from `students` and `progress`.
- The admin panel's exam list order ties finals and part exams at part_sort=0; add `&order=kind,sort` if it
  ever looks unstable.
