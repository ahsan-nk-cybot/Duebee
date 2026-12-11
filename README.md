# DueBee Firebase package

Prepared 2026-12-06.

- Firebase project: duebee-app
- Hosting site: duebee (https://duebee.web.app/)
- public/index.html: the DueBee app (exported from the live Muse copy) with Firebase accounts and saved data wired in. Design, features, name (DueBee), motto, Buzzy, games, wardrobe and themes are unchanged.

## Status — Firebase version built 2026-12-06

- Rasitha confirmed Firebase Authentication setup and Firestore creation are done, and the Hosting site is "duebee".
- Firestore rules in firestore.rules lock each student's data to their own account branch: users/<uid>/...
- The Firebase web config (project duebee-app) is embedded in the app code in public/index.html, as intended for client web apps. It is not repeated in notes or memory.

### What was built

- **Sign-in gate:** the app opens behind a friendly sage-and-cream welcome screen (Buzzy, DueBee wordmark, "Never miss a deadline") so nobody sees a flash of the wrong data. It shows a short loading state until Firebase reports the sign-in state.
- **Accounts:** Sign in, Create account (name + email + password), Forgot password (reset email), and "Look around as a guest". Errors use short, warm, plain words (wrong password, email already in use, password too short, no connection, …).
- **Account chip:** the menu bar shows the signed-in student's name, a save status ("Saving…" / "Saved ✓"), and a Sign out button. Guests see a Guest chip with a Sign in button. The chip now sits fixed at the top-right of the menu bar, always visible without scrolling (see the hamburger update below).
- **Saved data:** when signed in, the student's whole DueBee state is stored as one Firestore document, `users/<uid>/state/app`, plus a small profile doc at `users/<uid>`. It covers homework, to-dos, calendar events, weekly goals, notes, focus-session log (Study Stats), streak/XP state, Buzzy's wardrobe (owned + worn + XP spent), game bests and the chosen theme. The app already funnels every change through one render function, so the Firebase layer watches that and saves a debounced copy on change (and once more when the page closes). On sign-in the saved state is loaded and applied; a brand-new account starts from the friendly sample content, which is then saved as theirs.
- **Sign-out privacy:** signing out resets the app back to the sample content, so the next person on the same device never sees the previous student's data.
- **Guest mode:** unchanged from the Muse copy — everything works in-page, nothing is saved.
- **Offline fallback:** if Firebase can't load or the saved data can't be reached, the student gets a plain-words message and can keep using DueBee in-page rather than being locked out.

### Update (2026-12-06, evening) — hamburger menu + visible sign-out

- The top menu no longer scrolls sideways. A **hamburger (☰) button** in the menu bar opens a drop-down panel listing every destination (Home stays as its own button in the bar; the panel holds Today, Calendar, Homework, To-Dos, Notes, Timer, Goals, Rewards, Study Stats, Games, Themes, Parent View and Help, grouped as Plan / Do / Progress / More) as big full-width rows (about 46px tall). The panel closes when a destination is chosen, when tapping outside it, on Escape, or by tapping the hamburger again. Search, the help bar, page transitions, scroll memory and the focus timer work exactly as before.
- The **account chip** (Buzzy + name + Saving…/Saved ✓ + Sign out; Guest + Sign in for guests) now sits at the **top-right of the menu bar**, always visible at phone and desktop widths — no more hunting through a scrolling row. The same Sign out / Sign in also appears as a row at the bottom of the drop-down panel.
- Verified locally: all script blocks pass node --check; headless Chromium tests confirmed the panel opens/closes (hamburger, outside tap, item choice), a panel item navigates, the menu bar has no horizontal scrolling at 1280px and 390px widths, the chip is visible at both widths, and guest mode still works (with Firebase stubbed, since this sandbox cannot reach Google's module CDN; the no-network guest fallback was also re-tested).
- **To publish this change, redeploy:** `firebase deploy --only hosting:duebee,firestore:rules` (steps below).

### Verified (2026-12-06, local tests with a stubbed Firebase)

- All script blocks in the file parse (node --check), including the new Firebase module.
- Headless-browser smoke test with the real app + a fake in-memory Firebase: sign-in screen renders in DueBee style; wrong password shows the warm error; creating an account hides the gate, shows the name chip, and writes the starter state + profile docs; adding homework syncs it to the state doc; signing out returns to the sign-in screen with the app reset; signing back in restores the saved homework. No JS errors.
- Headless test with no network: the loading screen offers guest mode instead of spinning forever, and the app behind it is fully intact.

### Not yet tested (needs the live project)

- A real sign-in against the actual duebee-app Firebase project (no credentials were available to the builder): creating a real account, real Firestore reads/writes under the deployed security rules, and password-reset email delivery.
- First live test after deploying: create an account, add homework, sign out, sign back in, and confirm the same data returns.

## Deploy (from a computer signed into Rasitha's Firebase account)

1. Install Node.js, then: npm install -g firebase-tools
2. firebase login
3. Open this folder and run: firebase deploy --only hosting:duebee,firestore:rules

Deploy only after the live-project test above passes.

### Update (2026-12-08) — Reminders + "I'm Stuck" helper

- **Reminders page** (menu → More → Reminders, plus a Home tile): master on/off switch, an evening-before reminder (default 7:00 PM, for homework due tomorrow) and a morning reminder (default 7:00 AM, for homework due today), each with its own on/off and time picker. Settings and the "already fired today" flags are part of the synced account state (`reminderSettings` / `reminderFired` in `users/<uid>/state/app`), so each reminder fires at most once per day per type.
- **How reminders fire today:** while DueBee is open on the device, a once-a-minute check compares the clock with the chosen times and shows a browser Notification (permission requested via the "Turn on notifications" button, with plain-words fallbacks if denied or unsupported). Home also always shows an in-app reminder banner for anything due today/tomorrow, even with notifications off. The page says this honestly — it does **not** promise closed-app pushes yet.
- **Phone push groundwork (wired, not live):** `public/firebase-messaging-sw.js` is registered by the app and handles background push display + notification clicks. A messaging module at the end of `index.html` saves the device's FCM token to `users/<uid>` (`fcmToken`) when a student is signed in and has granted permission. Two steps remain before closed-app pushes actually arrive: (1) generate a Web Push certificate key pair in the Firebase console (Project settings → Cloud Messaging) and paste the public key as `FCM_VAPID_KEY` in `index.html` — until then no token is requested; (2) add a scheduled sender (e.g. a Cloud Function) that reads each student's `reminderSettings` + `fcmToken` and sends the evening/morning pushes. Neither step is faked in the app.
- **"I'm Stuck" homework helper** (menu → Do → I'm Stuck, Home tile, a 🆘 button on every unfinished homework item, and a shortcut in Buzzy's panel): pick the homework (optional) and the kind of stuck — math word problem, math calculation/fractions, writing/essay, science question, reading, or "I don't understand the question" — then walk pre-written, hint-first steps one at a time (never the final answer), with a cheer per step and a finish screen ("Try it now — you've got this") whose button starts a focus timer on that homework. Fully self-contained; no external AI calls. Buzzy answers "How do reminders work?" and "I'm stuck on my homework"; Help and search cover both features.
- Verified locally: all 6 script blocks + the service worker pass node --check; the Firebase auth module is byte-identical except the two added sync fields (config untouched). Headless Chromium smoke test (stubbed Firebase, guest mode): 17/17 checks — auth gate intact, reminder banner/settings/toggle, evening reminder fires exactly once, stuck flow from a homework item through to the timer starting, Buzzy answers, search coverage, Quiz Me untouched, no JS errors. The service worker's own code was additionally verified to register and activate with the real Firebase compat SDK served locally (this sandbox's proxy blocks gstatic for service workers, so that one check used local copies of the SDK files; only the importScripts URLs differed).
- **To publish this change, redeploy:** `firebase deploy --only hosting:duebee,firestore:rules` (the whole `public/` folder, including the new service worker, uploads with the hosting deploy).
