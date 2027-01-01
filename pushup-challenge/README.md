# PushUp Challenge

One push-up on January 1, 2027. 365 on December 31. A responsive web app for tracking every day of it, with streaks, statistics, achievements, friends and reminders. It installs to the Home Screen on iPhone and Android and works offline.

React 19 · TypeScript · Tailwind CSS 4 · Supabase · Recharts · Vite PWA

## Set up

The live project is already set up: its database is installed and `.env` holds its address and public key, so for that project skip steps 1 and 2. To run your own copy, follow them all.

You need Node 22.22 or later and a free [Supabase](https://supabase.com) project. Until the project is connected, the app shows a setup screen instead of a login.

### 1. Database

```bash
npm install
```

```bash
npx supabase login
```

```bash
npx supabase link --project-ref YOUR-PROJECT-REF
```

```bash
npx supabase db push
```

This creates every table, constraint, security policy, function and the `avatars` storage bucket. No dashboard work is needed.

### 2. Connect the app

`.env` points at the live project. For your own, copy `.env.example` to `.env.local` and fill in the project URL and the **publishable** key (Project Settings → API keys).

```bash
npm run dev
```

Open http://localhost:5173.

Values starting with `VITE_` end up in the browser. The publishable key is meant for that, because Row Level Security protects the data. Never put the secret key, `service_role` key or VAPID private key in one.

### 3. Sign-in links and emails

In the dashboard under **Authentication → URL Configuration**:

- **Site URL**: where the app is hosted, for example `https://pushups.example.com`
- **Redirect URLs**: add `https://pushups.example.com/**` and `http://localhost:5173/**`

**Emails need a decision before anyone else can join.** Supabase's built-in sender only delivers to members of your own Supabase team, and only a few messages per hour. Choose one:

- Add your own SMTP server under **Authentication → Emails → SMTP Settings**. This works on the free plan.
- Use Google sign-in (next step), which sends no email.
- Turn off **Confirm email**. People can then sign up without a working address, and password reset won't reach them.

With SMTP in place, also paste `supabase/templates/confirmation.html` into *Confirm signup* and `supabase/templates/recovery.html` into *Reset password* (new free projects can't change templates without it). Supabase's own templates work too, but ours include a 6-digit code. That matters on iPhone: links in Mail open in Safari, so someone using the Home Screen app needs the code.

### 4. Google sign-in (optional)

1. In [Google Cloud](https://console.cloud.google.com/apis/credentials), create an OAuth client of type *Web application*.
2. Add `https://YOUR-PROJECT.supabase.co/auth/v1/callback` as an authorized redirect URI.
3. In Supabase, under **Authentication → Sign In / Providers → Google**, paste the client ID and secret and switch it on.

The "Continue with Google" button appears by itself once the provider is on.

### 5. Reminders with the app closed (optional)

A closed browser can't wake itself, so a server has to send the reminder:

```
pg_cron (every minute) → send-reminders Edge Function → Apple / Google / Mozilla push service → service worker → notification
```

1. Create a key pair. The command prints what to do with each half.

   ```bash
   npm run vapid
   ```

2. Put the public key in `.env.local` and in your host's settings as `VITE_VAPID_PUBLIC_KEY`, and rebuild. Run the printed `supabase secrets set` command for the private half.
3. Choose a long random value and store it as `CRON_SECRET`.

   ```bash
   npx supabase secrets set CRON_SECRET=YOUR-LONG-RANDOM-VALUE
   ```

4. Deploy the function.

   ```bash
   npx supabase functions deploy send-reminders
   ```

5. Open `supabase/snippets/schedule_reminders.sql`, fill in the two values at the top, and run it in the SQL editor.

Everything above fits in Supabase's free plan, which allows two active projects. Free projects pause after a week without activity, and reminders stop while paused.

| Where | Reminders |
| --- | --- |
| iPhone, iPad (iOS 16.4+) | Only from the Home Screen app. Apple doesn't allow them in a Safari tab. The app explains this and shows how to install. |
| Android, Windows, macOS, Linux | Chrome, Edge and Firefox, installed or not. On desktop the browser itself has to be running. |
| Without steps 1–5 | Only while the app is open. |

Reminders follow each person's own time zone and skip finished days and rest days.

### 6. Publish

```bash
npm run build
```

Upload `dist/` to any static host with HTTPS. `vercel.json` and `public/_redirects` already send every path to `index.html` on Vercel, Netlify and Cloudflare Pages. Set the project root to `pushup-challenge` and, for your own project, add the `VITE_` variables. The app has to live at the root of its domain, not in a sub-folder.

## How the challenge works

- Day *N* asks for *N* push-ups. A missed day adds nothing to the next one.
- A day is **completed** when the recorded number reaches the goal.
- A **rest day** neither breaks a streak nor adds to it. The goal keeps rising.
- **Today** never breaks a streak until it is over.
- **Monthly completion** is completed days ÷ days so far. Rest days, and today until it is finished, are left out.
- Past days can be corrected from the calendar. Future days can't be filled in.
- **Challenge Completed** needs all 365 days closed, each one completed or marked as rest.

## Design notes

**One set of rules, two places.** `src/lib/challenge.ts` computes everything on screen from the person's own records, so it is instant and works offline. Leaderboards and achievements are computed in the database by `private.daily_metrics`. `tests/integration/parity.test.ts` feeds both the same random histories and checks that they agree.

**Offline edits.** Each edit is stored on the device first, then sent with the version it was based on and the time it was made. `save_daily_progress()` applies it if nothing changed in between; otherwise the most recent edit wins. An old offline edit can't replace newer data, and edits from before a reset are dropped. See `src/lib/progress-store.ts`.

**Privacy.** Friends never read each other's progress table. They only see what `get_leaderboard()` and `get_friend_progress()` return after applying that person's privacy settings. Every table has Row Level Security, and progress can only be written through the function above.

**iPhone.** Safe-area insets go through CSS variables (`--sat`, `--sab`, …) so tests can simulate a Dynamic Island. Launch images for every current iPhone and iPad are generated by `npm run assets`.

```
src/lib        rules, dates, offline store, Supabase, notifications (no React)
src/app        providers: session, data, progress, theme, toasts
src/components shared building blocks
src/features   larger pieces used by pages
src/pages      one file per screen
src/sw.ts      service worker: offline shell and push
supabase/      migrations, Edge Function, email templates, cron snippet
```

## Tests

```bash
npm test
```

The other two suites need Docker and a local Supabase. They refuse to run against anything that isn't local.

```bash
npm run db:start
```

```bash
npm run test:integration
```

For the browser tests, build the app against the local database first: put the `API_URL` and `PUBLISHABLE_KEY` from `npx supabase status -o json` in `.env.local`.

```bash
npm run build && npx playwright install chromium webkit && npm run test:e2e
```

They cover desktop and Android (Chromium) and iPhone in portrait and landscape (WebKit, Safari's engine).

### Check on a real iPhone

Automated tests can't install an app to the Home Screen or receive a real push. After publishing:

1. Open the site in Safari, tap Share → **Add to Home Screen**, and open it from there. It should start with the black launch screen and no Safari bars.
2. Sign in inside that app. It doesn't share its login with Safari.
3. Look at the top edge and the Home indicator in portrait and landscape, in Dark and Light.
4. Tap the number, type with the keyboard, hold **+**, and finish a day.
5. Turn on airplane mode, close the app fully, reopen it, and record something. Turn airplane mode off and check another device.
6. Under Settings → Reminders, set a time two minutes ahead, lock the phone and wait.
7. Share your invite link through Messages.
