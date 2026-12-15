# AGENTS.md — Appel Family CineVault (`ebenappel/cinevault`)

## Overview
Private family movie, TV, and anime tracker PWA hosted on GitHub Pages (`https://ebenappel.github.io/cinevault/`), tailored for Australian streaming services. Includes:
- A zero-build, single-file vanilla HTML/CSS/ES6+ PWA (`index.html`, `sw.js`, `manifest.webmanifest`) with an embedded WattleWrite writing/movie-night module (`window.IrisWrite`), offline Australian English (`en-AU`) spellcheck, and IndexedDB storage.
- A zero-dependency Node.js daily digest runner (`digest/`) executed by GitHub Actions, publishing push alerts to `ntfy.sh` and encrypted digest history (`digests.enc`) to an orphan `digest-data` branch.
- Android WebView & Windows launcher wrapper sources (`platform/`).

### Related Repositories
- `ebenappel/cinevault-public-departures`: Separate public repo publishing `https://ebenappel.github.io/cinevault-public-departures/departures.json`, polled by `index.html` (`P27_DEFAULT_URL`). Requires `schema: 1`, `country: "AU"`, ≤ 5,000 items, ≤ 100 sources, and Movie of the Night attribution in UI/exports.
- `ebenappel/iris`: Loaded via `<script src="../iris/iris-bridge.js" data-app="CineVault" defer>` for cross-app actions (`show_catalog`, `show_discover`, `show_plan`, `show_watch`, `show_family`, `find_title`).
- `ebenappel/wattlesuite`: Central suite hub/installer (`/install/index.html` redirects to `https://ebenappel.github.io/wattlesuite/install/`).
- `ebenappel/wattlewrite`: Source for the writing module bundled inline inside `index.html`.

## Tech Stack & Layout
- **PWA (`index.html`, `sw.js`, `manifest.webmanifest`)**: Vanilla HTML/CSS/JS, no `package.json`, no bundler, no Tailwind CDN (removed in v173; `window.__cvNoTw = 1`).
  - `index.html` (~72k lines):
    - Top: polyfills, build metadata (`<meta name="cinevault-build">`, `window.CINEVAULT_BUILD`), activity/error telemetry, and IndexedDB KV shim (`window.__CV_KV`, DB `cinevault-store`, store `kv`).
    - Consolidated inline CSS (`#cv-styles`, `#v122-css`–`#v127-css`, `#cv173-styles`).
    - `<script id="cv-app-source" type="text/plain">`: Core application organized into numbered regions + `// ---- vNN:` incremental layers, built-in self-tests (`cvSelfTests()`), and embedded service worker template (`V109SW`). Executed dynamically after `DOMContentLoaded` + IndexedDB hydration.
    - `#cv-addons`, `#v81-help-tpl` / `#v81-help-js` (in-app help), Iris bridge hookup, and minified WattleWrite + `en-AU` Hunspell dictionary + `fflate` bundle at the bottom.
  - `sw.js`: Service worker precaching `index.html` and `help/help-01.webp`–`help-25.webp`, handling `push`, `notificationclick`, `periodicsync` (`cv-idle`, `cv-digest`), and `cv-release-version`.
- **Daily Digest (`digest/`)**: Node.js ESM (`*.mjs`, Node 20+, CI runs Node 22), zero npm dependencies.
  - `digest/digest.mjs`: TVMaze & Movie of the Night AU checks, Friday movie-night pick, `ntfy.sh` publishing, `.digest-cache/state.json` deduplication.
  - `digest/run-and-save.mjs`: Runs `digest.mjs` and encrypts the last 7 digests (AES-256-GCM + PBKDF2-SHA256, 150k iterations, keyed by `NTFY_TOPIC`) to `digests.enc`.
  - `digest/digest.test.mjs`: Self-contained `node:assert` unit test suite with mocked HTTP/ntfy.
- **Platform Wrappers (`platform/`)**: Android Java shell (`au.iris.cinevault`, minSdk 26, targetSdk 35), `device.js`, Windows C# launcher (`Launch.cs`), NSIS (`package.nsi`), and PowerShell (`Shortcut.ps1`).
  - `platform/v193/`: Archived snapshot of Android v193 (pre-WattleWrite); do not modify unless intentionally updating archives.
- **Assets & Docs**: `help/help-01.webp`–`help-25.webp`, `icon-*.png`, `screenshot-*.png`, `install/` (redirect + bundled third-party licences).
- `apply-digest-update.py`: Historical one-shot v166 migration script (already applied; do not re-run).

## Commands
There is no build, lint, format, or package-install step.

```bash
# Run digest unit tests
node digest/digest.test.mjs

# Local dry-run of daily digest (prints text only when SHOW_TEXT=true)
DRY_RUN=true SHOW_TEXT=true CV_FOLLOW_JSON='...' node digest/digest.mjs

# Send a test ping via ntfy
PING=true NTFY_TOPIC='...' node digest/digest.mjs

# Preview the PWA locally (HTTP origin required for SW, manifest, and ../iris/iris-bridge.js)
python3 -m http.server 8000
```

- **In-app diagnostics**: Open app → `More → Settings → Advanced → Open diagnostics → Run self-test` (runs `cvSelfTests()`).
- **Deployment**: Pushing to `main` publishes via GitHub Pages. Always deploy `index.html` and `sw.js` together.

## CI / Workflows & Secrets
- **`.github/workflows/daily-digest.yml`** (`CineVault daily digest`):
  - Runs daily at 5:17 pm `Australia/Sydney` (`cron: '17 17 * * *'`) or via `workflow_dispatch` (`preview`, `send`, or `test-ping`).
  - Caches `.digest-cache` (`actions/cache@v4`), runs `digest/run-and-save.mjs`, force-pushes `digests.enc` to orphan branch `digest-data`, and writes `digest/.keepalive` on the 1st of each month (Sydney date) to keep scheduled workflows active.
- **Secrets & Env Vars**:
  - `NTFY_TOPIC` (required): Private ntfy topic (`^cv-[a-z2-9]{24}$`); also the passphrase for `digests.enc`.
  - `CV_FOLLOW_JSON` (required): Exported follow list JSON (`{ v: 1, sv: [...], shows: [...], movies: [...] }`, no profile names).
  - `MOTN_API_KEY` (optional): Movie of the Night Streaming Availability API v4 key (`X-API-Key`).
  - `CV_SITE_URL` (optional var, defaults to `https://ebenappel.github.io/cinevault/`).

## Conventions & Architecture Rules
- **Incremental layering in `index.html`**: Add new features as a new `// ---- vNN: ...` section at the end of `#cv-app-source` rather than rewriting earlier regions.
- **Persistence**: Save state via `StorageService` (backed by `__CV_KV` IndexedDB `cinevault-store` for `afcv_*` / `cinevault_*` keys).
- **Safe DOM & CSP**: CSP is `default-src 'self'; script-src 'self' 'unsafe-inline'; object-src 'none'`. Prefer `e23node`, `v21El`, or `v83El` over `innerHTML` with untrusted content. Never reuse another section's element IDs.
- **Error isolation & visibility hooks**: Wrap optional renderers in `try/catch` and log via `cvLog(err, ctx)`. Register visibility handlers with `cvOnVisibility(fn)` rather than adding raw `document` `visibilitychange` listeners (checked by `cvSelfTests()`).

## Critical Gotchas & Invariants
1. **Public repo privacy**: Never commit personal watch history, backups, family profiles, or API keys. In `digest/` and GitHub Actions logs, log only item counts and status — never title names or follow-list contents (unless local `SHOW_TEXT=true` is set).
2. **Keep ALL version stamps in sync on every release**:
   - `index.html`: `<meta name="cinevault-build">`, `window.CINEVAULT_BUILD`, `<title>`, `var V109SW` (embedded SW string), and `#v81-help-js` (`var VERSION`).
   - `sw.js`: `SHELL = 'cv-shell-vNNN'`, header comment, and `cv-release-version` message response.
   - `platform/AndroidManifest.xml` (`versionCode`/`versionName`) and `platform/README.md` when updating the native wrapper.
   - *Note*: `cvSelfTests()` explicitly asserts that `V109SW` matches `CINEVAULT_BUILD`; if `V109SW` or `#v81-help-js` drift behind `CINEVAULT_BUILD`, the `"Version stamps agree"` self-test fails.
3. **Never write literal `</script>` inside `<script id="cv-app-source" type="text/plain">`**: HTML parsing terminates the script element immediately and breaks app boot.
4. **Always bump `sw.js` alongside `index.html`**: Installed PWAs rely on `sw.js` byte changes and `SHELL` cache-name bumps to refresh cached assets.
5. **Attribution**: Preserve Movie of the Night attribution (`Streaming availability information is provided by Streaming Availability API by Movie of the Night` linking to `https://www.movieofthenight.com/about/api`) wherever departure data is surfaced.

## ⚠️ No Local Builds (Quota Shield)
**All AI agents MUST follow this to protect Antigravity 5-hour quotas.**
- **NEVER** run local Android APK builds, `aapt`/`aapt2`, `zipalign`, `apksigner`, `apt-get`, Mono (`mcs`), or headless Chromium/Playwright inside agent sessions.
- **ONLY** run fast static checks (e.g. `node --check sw.js`, `node digest/digest.test.mjs`, YAML lint) and leave all APK/Windows compilation and verification to GitHub Actions (`.github/workflows/release-wattle.yml`, which builds automatically on merge to `main`).
- Never touch or commit to `ebenappel/iris-data`. Use free-tier GitHub Actions only and Australian English.
- Optional repository secret `NTFY_TOPIC` sends a "CineVault Ready" push notification when a release is published.
