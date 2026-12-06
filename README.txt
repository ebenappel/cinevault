CINEVAULT v145 - UPDATE PACK
Built 6 December 2026. Replaces v139 to v144 (v145 includes everything from all of them).

THIS BUILD HAS NO GOOGLE AI KEY IN IT
No Google key is built in. Until you add one, Discover uses the bundled curated picks.
Reminder: v141 to v144 contained the old key. Copies already on GitHub Pages and in the repository history still show it, so delete or rotate that old key in Google AI Studio.

WHAT TO UPLOAD
  index.html   (replace the one in the repository root)
  sw.js        (replace the one in the repository root)
Do NOT upload the help/ folder again; it has not changed since v135.
On GitHub: Add file > Upload files, drop index.html and sw.js, then Commit changes to main.
Wait a minute or two for GitHub Pages. Open the app, close it fully and open it once more so the new service worker takes over.

HOW TO CHECK THE INSTALL
  1. Library Tools > App diagnostics and recovery says v145.
  2. The page title reads: Appel Family CineVault - Studio 10.5 (v145).
  3. The first line of sw.js says: CineVault v145 service worker.
  4. Run self-test in that panel: all 21 checks pass.

ADDING YOUR NEW KEY
  Discover > Curated and AI > AI settings. Paste the key, leave "Remember on this device" ticked (now ticked by default), tap Use this key, then Test key.
  Both AIza... and AQ.... keys are accepted.

BACKING UP THE KEY
  Plan > Setup status > Move settings > Save to a file (choose a passphrase of 8+ characters). The file is locked with that passphrase and holds your Google AI key and model, plus your TMDB, OMDb, Trakt, Simkl, Movie of the Night, departures and Family Cloud settings.
  To restore: Move settings > Restore from file. Your key comes back and the app reloads.
  The normal full backup (cinevault-full-backup .json) deliberately does NOT contain keys.
  A key goes into Move settings only if "Remember on this device" is ticked. If unticked, it lives only until the page closes and is not backed up.

FIXES IN v145 FOR THE KEY BACKUP (found while testing)
  - The app keeps its data in the browser's IndexedDB store, but Move settings only looked in localStorage. Keys saved normally were therefore not found and not backed up. It now reads from the app's own store first.
  - Restoring now writes into the same store. Before, a restored key could be ignored if an older key was already saved.
  - A removed (empty) key is no longer saved as a blank entry that could wipe a good key on another phone.
  - New self-tests check the key and model are on the backup list and that backup reads the app store.

CARRIED FROM v144
  - Poster fix: artwork goes into the card's own poster box, so titles no longer stack one letter per line.
  - When Google refuses a key (HTTP 401/403) the message points you to Test key.

CHECKS RUN ON THIS BUILD (simulated Chromium phone, no internet)
  - Self-test 21/21, no page errors, no Content-Security-Policy violations.
  - Key round trip with a made-up AQ. key: saved, listed in Move settings, written to a passphrase-locked file (key not readable in the file), wrong passphrase rejected, restored over a different saved key, still active after a reload. With "Remember" unticked the key was not stored and not backed up.
  - Index and sw.js searched: no Google key present.
NOT CHECKED
  - Real Google, TMDB, TVMaze and AniList replies, real phone rendering, and the Android file picker for Save and Restore.

FILES IN THIS ZIP
  README.txt   this file
  v145.txt     version and file fingerprints
  index.html   sha256 fd69099fb192c7772d10bf333a542a3da3c0cdfa25eaf45607340579b8884a19
  sw.js        sha256 98dcf15142ebb826d3b9d08685cb002e256460cfed61f8c5e58c527bca22466c
