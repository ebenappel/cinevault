CINEVAULT v147 - UPDATE PACK
Built Sunday 6 December 2026, 1:10 PM AEDT. Replaces v139 to v146 (v147 includes everything from all of them).
All file times in this zip are Sydney local time.

WHAT TO UPLOAD
  index.html   (replace the one in the repository root)
  sw.js        (replace the one in the repository root)
Do NOT upload the help/ folder again. The daily-digest files are in the separate digest-pack zip.
On GitHub: Add file > Upload files, drop index.html and sw.js, then Commit changes to main.
Wait a minute or two for GitHub Pages. Open the app, close it fully and open it once more.

HOW TO CHECK THE INSTALL
  1. Library Tools > App diagnostics and recovery says v147.
  2. The page title reads: Appel Family CineVault - Studio 10.5 (v147).
  3. The first line of sw.js says: CineVault v147 service worker.
  4. Run self-test in that panel: all 26 checks pass.

WHAT IS NEW IN v147
  DAILY DIGEST SETUP (Plan > Setup status > "Daily digest (GitHub + ntfy)")
    - Make my private topic: a long random ntfy topic (cv- plus 24 letters and numbers).
    - Copy my topic, and Send a test alert to confirm the ntfy app receives it.
    - Copy my follow list / Save follow list as a file: the titles you are watching or want, for every profile on this phone, plus your streaming services. Titles only: no profile names, ratings or history. Yours is about 140 shows and 1 movie (8 KB).
    - The topic is kept in Move settings backups. The follow list is not stored anywhere by the app; make a fresh one when you want to update the digest.
  Carried from v146: full backup keeps the Firebase address, family code and push key (never tokens); backup file names use your local date.

CHECKS RUN ON THIS BUILD (simulated Chromium phone, no internet)
  - Self-test 26/26, no page errors, no Content-Security-Policy violations.
  - Catalog and Watch screens identical to v145.
  - With your 5 December backup: follow list built (142 shows, 130 of them "watching", 1 movie, 8 KB); topic made and kept; test alert sent in the right format to a simulated ntfy; follow list copied to the clipboard as valid JSON with no topic in it.
NOT CHECKED
  - The real ntfy service and app, real phones.

FILES IN THIS ZIP
  README.txt   this file
  v147.txt     version and file fingerprints
  index.html   sha256 874864606cf80bf9541612bca313ebf1b5d5b8b0526c8ceb88923f1c14b1f98c
  sw.js        sha256 9635e3ef8487a98b2d84b905226d849dd8a1cd89b6ce5eca539e73ab9664fe39
