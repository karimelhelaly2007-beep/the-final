# The Final — admin panel: state + handoff (updated 2026-12-11 22:50)

## What the user asked for
Admin (Karim) can do everything from inside the site and the app, no code: see every registered
account (names + phones), block/remove accounts, reset a student's password, and manage all content
(subjects, parts, pages, exams, questions, books/PDFs). Only exception: student passwords are hashed
and nobody sees them — the admin can only *set* a new one.

## Live
- Site https://karimelhelaly2007-beep.github.io/the-final/ — repo `karimelhelaly2007-beep/the-final`, main, Pages root
- **Live build now: 2026-12-13.71** (commits `b90b5700` then the .71 commit)
- Local source of truth: this folder (`index.html` + `build.json`). Keep them in sync with what is live.
- Admin login: choose screen → Admin → username `admin` + password from vault entry "The Final admin login".
  Admin auth email `admin@admins.thefinal.app`, row in public.admins.
- Android app: Capacitor WebView, `server.url` = the live site, so it picks up every deploy automatically.
  Release asset: releases/download/apk-latest/The-Final.apk

## Supabase (project ngscdufatjsbqfqbnzsj)
publishable key inline in index.html (SB_KEY). No service key anywhere in the client.
- `students` (id uuid -> auth.users, name, phone unique, blocked bool, created_at)
- `progress` (student_id, subject_id, marks jsonb) — marks = {read:[keys], mark:{...}, score:{...}}
- `admins` (user_id)
- Content: `subjects`(id text, name, sort, exam_date, meta), `parts`(subject_id, sort, title, importance, **pid**),
  `blocks`(part_id, kind explanation|detailed_summary|quick_summary, body jsonb {importance, pages[]}),
  `exams`(subject_id, kind final|part, part_sort, sort, title, importance, content_type, questions jsonb, **pid**, **part_pid**),
  `books`(subject_id, title, url, size_bytes, sort)
- Storage bucket `books` (public read, admin-only write).

### Stable ids (added build .69)
Part ids used to be positional (`p1..pN`) and exam ids derived from `sort`, so reordering or deleting
shifted them and students' saved progress/exam scores pointed at the wrong thing. Now:
- `parts.pid` — stable, backfilled `p1..pN`; new parts get `p<epoch-ms>`.
- `exams.pid` — backfilled `final-N` / `<partpid>-x<N>` (identical to the old ids), new exams get `f<epoch-ms>` / `x<epoch-ms>`.
- `exams.part_pid` — which part a part-exam belongs to. `part_sort` is kept in sync as a denormalized index.
- `dbShape()` uses pid/part_pid with a fallback to position, so old static content still works.

### Admin RPCs (security definer, owner postgres, guard `public.tf_is_admin()` = auth.uid() in admins)
- `admin_reset_password(target uuid, newpass text)` — bcrypt-updates `auth.users.encrypted_password`
  via `extensions.crypt`/`gen_salt('bf')`. Verified: new password logs in, old one returns invalid_credentials.
- `admin_part_add(subject text, title text)` — inserts a part with the next sort and a fresh pid.
- `admin_part_move(part uuid, dir int)` — swaps sort with the neighbour and re-syncs exams.part_sort.
- `admin_part_delete(part uuid)` — deletes its blocks + its part-exams + the part, then renumbers.
- `admin_student_detail(target uuid)` — returns the student row plus, per subject: total pages, pages read
  (length of `marks.read`), the exam score map and the bookmark. The users tab's «تفاصيل» button renders it.
  Source kept at `sql-admin-student-detail.sql` in this folder.
- PUBLIC execute revoked on all four; granted to `authenticated` only. Anonymous calls are refused
  (`permission denied` / `not_admin`).

## Admin panel (build .69) — tabs
المستخدمين | الامتحانات | المواد | المحتوى | الكتب
1. **Users**: every student (name, phone, join date, subjects with progress), «إيقاف/تشغيل» (login then says
   «الحساب ده موقوف»), «ريسيت» (generated 8-char password, editable; on save shows the new password once so
   the admin can pass it on), «شيل» (two-tap: deletes progress + student row; the auth user remains but can't sign in).
2. **Exams**: subject chips → exam list → edit title / edit a question / delete a question / add a question;
   «+ امتحان نهائي جديد»; and from the content tab «+ امتحان الجزء» per part.
3. **Subjects**: rename, exam date, delete (two-tap, cascades), add.
4. **Content**: subject → parts list with ▲▼ reorder, «اسم» rename, «حذف» (two-tap), «فتح»;
   «+ جزء جديد». Inside a part: three kind chips → page list with ▲▼ reorder, edit, delete, «+ صفحة جديدة».
5. **Books**: subject → list (title, size, فتح, اسم, حذف) → upload (title + PDF). «اسم» renames a book after upload.
   Deleting a book also deletes the storage object (it used to leave the PDF orphaned in the bucket). Multiple books per subject supported.
6. **Exam order** (build .71): ▲▼ on every exam row — finals swap with the neighbouring final, part exams with the
   neighbouring exam of the same part. Only `sort` changes; ids are stable so student scores stay attached.
   The admin exam list is ordered `kind, part_sort, sort`, so finals come first and part exams follow.

## Running SQL without a PAT
The dashboard SQL editor is Monaco. Pasting a long script through the accessibility textarea truncates it;
set the model instead: `window.monaco.editor.getModels()[0].setValue(sql)` in the page, then click Run.
Destructive statements (delete/DDL) pop a confirmation: click «Run query».

## Deploy recipe (index.html is too big for the GitHub web editor)
1. `https://github.com/karimelhelaly2007-beep/the-final/upload/main`.
   The page's own file input path (`tools cloud_browser upload-file`) stages the files but the commit then
   fails with **HTTP 400**; what works is dispatching a `drop` DragEvent with a DataTransfer on
   `document.querySelector('file-attachment')` (File built in-page from the file's text, gzip+base64 if the
   script has to travel through a tool call). Then fill "Commit summary" and click "Commit changes".
2. Bump BOTH `var V` in index.html and build.json in the same commit (a mismatch makes clients reload in a loop).
3. Verify: `https://api.github.com/repos/karimelhelaly2007-beep/the-final/commits` and
   `build.json` on the live URL. Pages serves the new build in ~45-90s.

## SQL access (for maintenance)
The project's DB password is in vault ("Supabase DB the-final"); a scoped Supabase PAT (project the-final,
Database read/write, 7 days) can run SQL through `POST https://api.supabase.com/v1/projects/ngscdufatjsbqfqbnzsj/database/query`.
Delete any PAT you create when you are done.

## Security notes (checked 2026-12-11)
- anon cannot read `students`/`progress` (permission denied) and cannot execute the admin RPCs.
- `admins` has only a "read own row" policy: an authenticated user cannot insert themselves as admin.
- Removed the old `student updates own row` UPDATE policy on `students`: it let a blocked student PATCH
  their own row (e.g. `blocked=false`) through the API. The app never updates `students` as a student.
- Content tables: public SELECT, writes only for rows in `admins`.

## Test/verification tools
- /downloads/seed.js re-seeds content from the live page's window.TF_CONTENT; /downloads/fix-subjects.js
  fixed subject names/dates after the first seed.

## State after the 2026-12-11 22:49 pass (build .71)
8 subjects · 50 parts · 150 blocks · 174 exams · 0 books · 0 students · 0 progress rows · 1 auth user (admin).
Every admin action above was exercised on the live site and reverted; the DB was re-checked afterwards.
Note: the progress push is debounced 1.2s — in a *background* browser tab Chrome throttles that timer, so
progress can look unsaved while testing headlessly. In a real foreground tab it saves normally.

## Nice-to-haves not built
- Editing a student's name/phone from the panel; exporting the accounts list; seeing per-question answers a
  student gave in an exam. Nothing blocks daily use.
