CineVault v133 - maintenance release (no feature changes)

Includes all v131/v132 maintenance work: local self-test, fail-closed pre-import snapshot, consolidated Tools/cards/Up Next/Family/detail/setup/streaming-detail layers.
New in v133:
- Setup-status row extension merged into its function (v113Rows).
- Tick-earlier prompt merged into episode toggling (v21ToggleEpisode).
- Poster-update hook merged into rememberPoster.
- Legacy AI aliases removed (v88BaseQs/v88BaseAI call named functions).
- Eight separate visibility listeners now register through one ordered dispatcher; failures are isolated per handler.
- Self-test expanded to 11 checks.

Verification: Node syntax; Chromium phone viewport with 5 Dec backup; old-vs-new behaviour comparison for episode toggle prompt, setup rows, poster hook, catalogue/family/watch screens and statistics matched. 11/11 self-tests passed; no page errors; recovery snapshot and simulated quota failure tested.

Not changed/inspected only: eight MutationObservers, twenty interval timers (including a 1.5-second Plan patch timer), keyboard/popstate listeners and legacy v88 AI functions. Live Trakt/Simkl and long-running imports were not tested; provider requests were blocked in tests.

Install: replace index.html and sw.js in the existing repository. Keep an external full backup. Run Library Tools > App diagnostics and recovery > Run self-test.
