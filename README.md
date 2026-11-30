# Together

A cooperative couples app for Jackson & Kaylee. Log hearts for the real things you do for each other, fill a shared meter, keep a together streak, run the weekly chores, groceries and meals.

Vite + React + TypeScript + Tailwind, Supabase (auth, Postgres, Realtime), hosted on GitHub Pages.

## Where things live

| What | File |
| --- | --- |
| **Every tweakable number** (points, tiers, cooling, levels, actions per stage, challenges, rewards) | `src/config.ts` |
| 50 meal recipes | `src/data/meals.ts` |
| All Supabase queries | `src/lib/api.ts` |
| Meter, cooling, level, streak, both-effort math | `src/lib/game.ts` |
| App state + realtime | `src/state/store.tsx` |
| One component per screen | `src/screens/*` |
| Database tables + RLS (run once in the SQL editor) | `supabase/migration.sql` |
| Deploy on push to `main` | `.github/workflows/deploy.yml` |

## Setup from scratch

### 1. Supabase
1. supabase.com → **New project** (or reuse an existing one). Wait for it to finish provisioning.
2. **SQL Editor → New query** → paste all of `supabase/migration.sql` → **Run**. It's safe to run again.
3. **Authentication → Sign In / Providers → Email**: turn **Confirm email** OFF → Save.
4. **Authentication → URL Configuration**:
   - Site URL: `https://<github-user>.github.io/<repo>/`
   - Redirect URLs: add `https://<github-user>.github.io/<repo>/**` and `http://localhost:5173/**`
5. **Project Settings → API** (or **Data API / API Keys**): copy the **Project URL** and the **anon public** key.

### 2. GitHub
1. github.com → **New repository** → name it `together` → Public → **Create** (no README).
2. (Optional: the workflow already defaults to the current project.) Repo → **Settings → Secrets and variables → Actions → Variables tab → New repository variable**:
   - `VITE_SUPABASE_URL` = the Project URL
   - `VITE_SUPABASE_ANON_KEY` = the anon public key
   (Secrets work too. The anon key is designed to be public, and RLS protects the data.)
3. Repo → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Push this folder to `main`. The **Actions** tab shows the deploy, which takes about a minute. The site is at `https://<github-user>.github.io/together/`.

### Local dev
```bash
npm install
cp .env.example .env.local   # fill in the two values
npm run dev
```

## What's in Together
- **Today**: what needs you (date picks, chores due, tonight's study, notes), pin one item, “Done today” with undo.
- **Plans**: *Pick our night* date rounds (two phones or pass-the-phone), *We've got 20 minutes*, surprise dates with hints, saved matches and ideas.
- **Memories**: date nights (photo + both partners' notes), notes, photos.
- **More**: Chores (library, owners, schedules), Come, Follow Me (see `docs/STUDY.md`), meter & hearts, groceries & meals, rewards, settings & themes.
- Database: `supabase/migration.sql` (safe to re-run). Votes and surprise details are private per person via RLS.

## Mechanics cheat sheet
- **Warmth 0–400**, four tiers of 100. Each heart adds its warmth. Each *finished* Denver day with zero hearts cools 10 (20 in Hot Together), never below 100. Computed from history on load, so no cron is needed.
- **Both-effort**: over the last 7 days, if you've self-logged 4+ more hearts than your partner, your self-logged hearts add half warmth until they log one. Appreciations, Felt it and the challenge always count in full. XP is never halved.
- **Appreciate** = log a heart with your partner as the doer (+3). **Felt it** on your partner's self-logged heart = +2 to them.
- **Streak**: one tap per day (either of you). One single missed day per Sun–Sat week is covered by the freeze.
- **Weekly** resets Sunday 00:00 America/Denver (chores, rewards, challenge).
- Colors: whoever created the couple is pink, the other is orange.
