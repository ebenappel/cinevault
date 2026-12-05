CINEVAULT v141 - UPDATE PACK
Built 5 December 2026. Replaces v139 and v140 (v141 includes everything from both).

WHAT TO UPLOAD
  index.html   (replace the one in the repository root)
  sw.js        (replace the one in the repository root)
Do NOT upload the help/ folder again; it has not changed since v135.
On GitHub: open the repository, Add file > Upload files, drop index.html and sw.js, then Commit changes to main.
Wait a minute or two for GitHub Pages. Open the app, close it fully and open it once more so the new service worker takes over.

HOW TO CHECK THE INSTALL
  1. Library Tools > App diagnostics and recovery says v141.
  2. The page title reads: Appel Family CineVault - Studio 10.5 (v141).
  3. The first line of sw.js says: CineVault v141 service worker.
  4. Run self-test in that panel: all 15 checks pass (v139 had 14; the new one checks the connection lines never show a key).

NEW IN v141: CONNECTION TESTS FOR TMDB AND GEMINI
  Where to find them:
    - Discover > Curated AI > "AI settings (optional)": a Test key button and a status line.
    - Search > "Search sources, TMDB and OMDb keys": a Test TMDB button and a status line.
    - Library Tools > App diagnostics and recovery: both status lines and both buttons together.
  What a test does:
    - TMDB: one search for "dune" (language en-AU) using the credential you saved. A short key is sent as api_key, a long token as a Bearer header, exactly as the app does for real searches.
    - Gemini: one small request to your chosen model asking for a one-word JSON reply in the same structured format the app uses for suggestions and quizzes.
    - Each test is one request, with a 15 second limit, and runs only when you tap the button. Nothing from your library is sent.
  What you see:
    - PASSED or FAILED, how long ago, and a plain-English reason (key rejected, model not found, quota, no connection, wrong reply format).
    - The last result is remembered on this phone. It is cleared when you change or remove the key (or change the Gemini model), so a stale result never describes a different key.
    - Keys are never shown in the status line and never saved with the result.
  If Gemini fails with "Could not reach Google", the request may have been blocked by the browser itself (a permission rule on Google's side), which is exactly what this test is meant to reveal. Tell me the exact message.

ALSO IN THIS RELEASE (from v140)
  - The optional Tailwind styling script from cdn.tailwindcss.com is OFF by default (third-party script with full page access; Tailwind says its Play CDN is for development, not production). If a screen looks different, open the app once with ?tailwind=on added to the address; ?tailwind=off turns it off again.
  - Service worker v141 keeps the app page available offline (network first, saved copy as fallback).

CHECKS RUN ON THIS BUILD (simulated Chromium phone, no internet, no real keys)
  - Self-test 15/15, no page errors, no Content-Security-Policy violations.
  - Catalog, Family and Watch screen text identical to v139.
  - Test logic run against 26 simulated replies: TMDB (no key, API key, bearer token, 0 results, HTTP 401/403/404/429/500, unreadable and wrong-shape replies, no connection, timeout) and Gemini (no key, good reply, wrong format, blocked, HTTP 400/403/404/429/500/503, no connection, timeout). Every one gave the right PASS/FAIL, the right wording, and the right request (header, address, method, structured-output schema).
  - A Google error message that echoed the key came back with the key removed.
  - Buttons and status lines updated correctly in all three places; clearing or changing the key reset the line.

NOT CHECKED (needs your phone and your own keys)
  - The real TMDB and Google servers. These tests prove the app asks correctly and reports each answer correctly; only a real run proves your key and the servers agree.
  - Real Android Chrome, Trakt, Simkl, Firebase.

PHONE CHECKLIST (about 10 minutes)
  1. Install, close Chrome fully, reopen. Confirm v141 and run the self-test (15/15).
  2. Add your TMDB credential, tap Test TMDB. Expect PASSED with a result count.
  3. Add your Google AI key (leave the model as it is), tap Test key. Expect PASSED.
  4. If either fails, note the exact message and the time.
  5. Switch to airplane mode and tap each test: expect "Could not reach ...".
  6. Open the app diagnostics and confirm both lines show the results and when.
  7. Look at Catalog, For You, Family, Watch and Plan for anything that looks different from before (Tailwind is now off).
  8. Run Discover 8 New Titles once and check it produces cards.

FILES IN THIS ZIP
  README.txt   this file
  v141.txt     version and file fingerprints
  index.html   sha256 3b74f37e3efe8dc7d1aaa955b7af9480299353ad32b590c38f0253b7f0398de1
  sw.js        sha256 9a3753c2f6d8ad104b3984ec8acf44ba014635295c0b356fe20537341cb4f35a
