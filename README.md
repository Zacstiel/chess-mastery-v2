# Chess Mastery

A local-first chess trainer for mobile and desktop. Choose **Play** for a game against the local engine, **Train** for courses, drills and game review, or **Analyze** to move both sides freely. **Home** keeps your daily session and active unit together. The first-run quick check is optional.

## Italian Game pilot

Open `/#italian` or choose **Try Italian Game** from Home or Openings. Play the indicated White move and Black replies automatically. Turn Guide off to work from the note alone. Open History to revisit an explanation. **Lines** lets you switch between Essentials and Full Mastery without clearing progress.

Start with the positional course. Compare **The Fried Liver Attack** with **When the sacrifice fails** under **Ng5 tactics**. Look for the location of Black’s queen knight before sacrificing. Finish two core lines to unlock the transfer quiz. Practice hides the answers. Your first review after Learn is due in ten minutes.

## Run locally

Use a current Node.js LTS release and npm. From the repository root run `npm ci`, then `npm run dev`. For the production PWA, stop the dev server and run `npm run build` followed by `npm run preview`. Open http://localhost:3000. Serve the contents of `dist/` at the site root over HTTPS for phone installation. Plain HTTP over a LAN does not enable service workers.

## Take it offline

1. Open the production app online and let the service worker install. Reload once if prompted.
2. In **Settings**, select **Include puzzle packs** if desired. Choose **Prepare for offline** and keep Settings open until **Ready offline** appears. Cancel keeps completed downloads. Retry on a stable connection.
3. Close the tab, disconnect and reopen the app. Play, Review, Endgame Lab, the local engine and all ten curriculum modules should work without visiting each screen first. Recheck after an update or browser cache cleanup.

A waiting update can be postponed. Finish the current session before applying it. Browser storage can be cleared or evicted. Export a JSON backup from Settings regularly and before replacing local data. Imports accept versions 1–5. A v5 archive missing its curriculum section is rejected before any data is replaced.

## Verify

Run these from a clean checkout with dependencies installed. Some content validators regenerate checked-in data. Inspect the diff before committing. Playwright uses system Chromium or Chrome when available. Otherwise install Chromium with `npx playwright install chromium`.

```sh
npm test
npm run validate
npm run validate:puzzles
npm run validate:review
npm run validate:endgames
npm run validate:curriculum
npm run validate:italian
npm run build
npm run e2e -- --workers=2
```

The build includes TypeScript checks and enforces a 1,280 KiB Workbox precache ceiling. To save the six-size visual suite, set `PHASE11_QA` to an existing absolute directory when running E2E.

## Engine

Stockfish.js 17.1 Lite runs in a local single-threaded worker. The [corresponding source](https://github.com/nmrugg/stockfish.js/tree/602fd7e1a571a2be71f242942db90483731f2a1f) and the GPLv3 license at `/engine/GPL.txt` are linked in Settings.
