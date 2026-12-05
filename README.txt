CineVault v132 - maintenance only

Consolidated nine function pipelines, removing 14 captured wrapper layers. Replaced capture/reassignment in episode resolution, episode loading and multi-provider search with explicitly named provider helpers. Return values, early exits and hook ordering retained.

Read-only diagnostics and fail-closed browser-local pre-import snapshot retained. No intentional data schema, profile, catalogue, viewing or provider-priority changes.

Validation: Node syntax check; Android-sized Chromium startup using 5 December backup; 8/8 diagnostics; zero page errors in tested navigation. Compared catalogue, family, watch text and statistics against baseline: matched. Plan contains asynchronous insertion differences; Discover recommendation ordering varies. These were not claimed as pixel-identical parity.

Remaining captured wrappers: setup-status row extension (v114OrigRows), tick-earlier prompt around episode toggle (v124OrigToggle). Other older extension mechanisms have not all been migrated. This is not a complete rewrite. Live service calls were blocked during tests; real sync and exhaustive import regression not verified.

Install: replace index.html and sw.js in existing GitHub Pages repository. Keep an external full backup. Run Library Tools > App diagnostics and recovery > Run self-test after installing.
