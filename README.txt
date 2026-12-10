v162 (includes v161)
Install order: 1) back up; 2) replace digest/run-and-save.mjs in your repository (Upload files, not paste; digest.mjs and the workflow do not change); 3) run the workflow in preview mode; 4) upload index.html and sw.js to the repository root; 5) reopen CineVault twice; 6) check App diagnostics says v162 and Plan > Check now.
Preview digests are not saved by design, so the new "Built by workflow" line appears after the next real digest. Older saved digests show no such line.
New: saved digests carry counts only (workflow build, data format 2, generated/published times, source-problem count, items cut by limits). No titles are added. The app shows them on the digest card and in App diagnostics.
Not changed: Firebase, digest.mjs, workflow file, chat polling, card renderers.
