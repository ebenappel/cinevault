v163 (includes v162)
Install order: 1) back up; 2) replace digest/run-and-save.mjs in the repository (digest.mjs and the workflow are unchanged); 3) run the workflow once for real (not preview, because previews are not saved); 4) upload index.html and sw.js; 5) reopen CineVault twice; 6) check App diagnostics says v163 and that the Plan digest card shows "Built by workflow digest-2026-12-10b", "Sources checked" and "Follow list used".
New: saved digests now report episode and streaming source states (ok/partial/problem/off) and the age and size of the follow list used (a count only, no titles). The app warns when that list is over 14 days old.
Decision: shared cards (P2-01) NOT merged. A rendered comparison showed catalog and discovery cards differ in poster classes, title classes, attributes and every action button.
Not changed: Firebase, digest.mjs, workflow, polling, card code.
