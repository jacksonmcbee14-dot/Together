# Come, Follow Me in Together

## Where the lessons come from
There is no official Come, Follow Me API. Together ships a **schedule file**, `src/data/cfm.ts`,
generated from the official manuals on churchofjesuschrist.org by `tools/cfm_build.py`:

- *Come, Follow Me—For Home and Church: Old Testament 2026* (lessons Dec 29, 2025 – Dec 27, 2026)
- *Come, Follow Me—For Home and Church: New Testament 2027* (lessons Dec 28, 2026 – Dec 26, 2027)

For every week it stores the official date range, lesson title and scripture references (read from each
lesson page), the lesson URL, and each chapter's verse count (read from each chapter page; 709 chapters
were checked when it was built). Lessons run Monday–Sunday in the couple's timezone (America/Denver).

**"Together's daily reading"** is the app's own suggestion: it splits the week's chapters into seven
similar-sized passages. It's labelled that way so it's never confused with the official schedule.
Weeks without chapters (Easter, Christmas, introductions) just link to the lesson.

If a week isn't in the file, the study card says so, links to the official Come, Follow Me page, and
never shows an old lesson as current.

## Updating for a new year (e.g. 2028)
1. When the next manual is published, find its slug in the Gospel Library URL, e.g.
   `https://www.churchofjesuschrist.org/study/manual/come-follow-me-for-home-and-church-book-of-mormon-2028`.
2. Add it to `MANUALS` in `tools/cfm_build.py` with the Monday its first lesson starts:
   `('come-follow-me-for-home-and-church-book-of-mormon-2028', '2027-12-27')`.
   If it's a new book, add that book's names, URL codes and chapter counts to the `B` table (the codes are
   the ones the official lesson pages link to, e.g. `/study/scriptures/bofm/1-ne/1`).
3. Run `python3 tools/cfm_build.py` (needs internet access to churchofjesuschrist.org).
4. Check the printed lesson count (normally 52), commit `src/data/cfm.ts`, push. The site redeploys.

## Reminders (iPhone)
- Each partner turns reminders on in **More › Settings & themes › Come, Follow Me reminder** and picks a time
  (default 9:00 PM).
- iPhone only allows web-app notifications for apps **added to the Home Screen** (iOS 16.4 or later): open the
  site in Safari, tap Share › Add to Home Screen, then open Together from the icon and turn reminders on there.
- The server checks every 5 minutes. A reminder is sent once per local day, up to 3 hours after your chosen
  time, and is **skipped if either of you already checked off the day**. Tapping it opens that day's study.
- Server pieces: Supabase Edge Function `study-reminders` (`supabase/functions/study-reminders/index.ts`), a
  `pg_cron` job `study-reminders` that calls it every 5 minutes, and function secrets `VAPID_PUBLIC_KEY`,
  `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `CRON_SECRET`, `APP_URL`. The public VAPID key is also in `src/config.ts`.
  To rotate keys: generate a new pair (`npx web-push generate-vapid-keys`), update both, and each partner turns
  reminders off and on again.
