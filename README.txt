CineVault v137 update

Install: upload index.html, sw.js AND the whole help folder to the root of the ebenappel/cinevault repository (replace the old index.html and sw.js).
Then open the app, go to Library Tools > App diagnostics and recovery, confirm it says v137, and tap Run self-test (14 checks).

Changes since v136 (no new viewing features, behaviour unchanged):
- Catalogue filter split into four rule groups plus a separate sort step.
- v86Gen (quiz questions): each question type is its own function.
- Automatic Trakt/Simkl catch-up run (v110Apply): split into pick, apply-one-title, and finish steps.
- p27clean (departure feed check): header, sources and rows checked separately.
- v92Change (apply scan results): one function per field group.
- buildCardHTML: more of the card HTML moved into smaller pieces.
