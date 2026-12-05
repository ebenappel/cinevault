CINEVAULT v143 - UPDATE PACK
Built 5 December 2026. Replaces v139 to v142 (v143 includes everything from all of them).

WHAT TO UPLOAD
  index.html   (replace the one in the repository root)
  sw.js        (replace the one in the repository root)
Do NOT upload the help/ folder again; it has not changed since v135.
On GitHub: open the repository, Add file > Upload files, drop index.html and sw.js, then Commit changes to main.
Wait a minute or two for GitHub Pages. Open the app, close it fully and open it once more so the new service worker takes over.

HOW TO CHECK THE INSTALL
  1. Library Tools > App diagnostics and recovery says v143.
  2. The page title reads: Appel Family CineVault - Studio 10.5 (v143).
  3. The first line of sw.js says: CineVault v143 service worker.
  4. Run self-test in that panel: all 19 checks pass (v139 had 14).

NEW IN v143: GOOGLE AI THAT CHECKS ITS WORK, KNOWS YOUR TASTE AND READS PLAIN ENGLISH

1. VERIFIED SUGGESTIONS (Discover > Curated AI > Discover 8 New Titles)
   - Google AI now proposes 12 titles. The app looks each one up on TMDB, TVMaze and AniList (movies on TMDB, TV on TVMaze and TMDB, anime on AniList and TMDB).
   - A title is kept only if a source knows it under the same title (alternate and foreign titles count) and the same form (film or series) within one year of the year the AI gave.
   - Kept titles use the source's real poster, synopsis, genres, year and IDs. Titles you already have are removed.
   - Titles no source knew are removed, and the status line says how many.
   - If the sources cannot be reached (offline, blocked), the AI titles are shown but marked "Could not be checked just now, so treat this as unconfirmed". If nothing can be confirmed, you get the bundled curated picks as before.
   - Scores and streaming availability still never come from the AI.

2. PERSONAL TASTE (same screen)
   - The request now carries a compact taste summary built from the whole library for the active profile: top genres, formats, decades, and lists of loved, rewatched, liked and disliked titles (disliked ones are marked "avoid similar"). Before, it sent only the first 90 catalogue titles, and it used a fixed list of someone else's favourites (Chuck, White Collar, The Good Place, Edge of Tomorrow) for any profile with no loved titles. That fixed list is gone. A profile with no history now gets broadly acclaimed family-friendly picks.
   - NEW checkbox "Blend every family profile on this phone (movie night)": combines everyone's tastes and asks for titles most of the family would enjoy.
   - Privacy: the profile name is no longer sent to Google. Only genres, title names (up to about 60) and any mood text you type are sent.

3. PLAIN-ENGLISH SEARCH (Catalog search box)
   - Your existing instant reader still runs first and still costs nothing.
   - NEW: when it does not understand part of what you typed, or does not understand it at all (three words or more), an "Ask AI" button appears. Google AI is only asked when you tap it. It is sent just the words you typed and the list of genre names and platforms.
   - The AI's answer is limited to the app's own filters (type, status, TV status, genre, platform, sort, minimum IMDb, year, my services, binge-ready, rewatched) plus up to three title or actor words. Anything else it says is discarded. You see what it understood and tap Apply as filters, or Not now.
   - If nothing in your library matches, the app says so and leaves the filters visible so you can Reset. Results always come from your own library; the AI never adds titles.

ALSO INCLUDED (from v140 to v142)
  - Test key and Test TMDB buttons with a status line (Discover > AI settings, Search sources, and App diagnostics).
  - Family Gemini key built in (replaceable per phone); key check accepts AIza and AQ. keys.
  - Tailwind CDN script off by default; service worker keeps the app available offline.

IMPORTANT: THE FAMILY KEY IS PUBLIC
  It is written inside index.html on a public website, so anyone can read it and use your quota. Keep the key restricted to the Gemini API in AI Studio, set a quota or spending limit, and rotate it if misused. Every AI feature above draws on the same shared quota, so a heavy day on several phones could use it up; the app then falls back to its curated picks and plain search.

CHECKS RUN ON THIS BUILD (simulated Chromium phone, no internet, no real Google or TMDB)
  - Self-test 19/19, no page errors, no Content-Security-Policy violations.
  - Catalog, Family and Watch screen text identical to v139.
  - Discover with simulated AI and sources: confirmed titles kept with the source's poster and synopsis; invented, wrong-year and wrong-form titles removed; titles already in the library removed; unreachable sources gave flagged unconfirmed titles; an AI error and an all-unconfirmed answer both fell back to the curated picks; blend mode asked for family-wide picks.
  - The request to Google had the system instructions, asked for 12 titles, contained no profile names, no built-in favourites and no key in the body; the empty-history message appeared for a profile with no history.
  - Title matching: alternate titles, accents and one year of difference match; two years of difference does not.
  - Plain-English search: no Google call until Ask AI was tapped; the AI's answer was applied through the existing filters with invalid values dropped; a no-match result, an error (HTTP 429) and a junk reply each gave a clear message.

NOT CHECKED
  - Real Google, TMDB, TVMaze and AniList replies (no internet here). The matching rules are tested, but real data may show cases I have not seen. If good suggestions are being removed, tell me the title and what the sources showed.
  - How the AI's real suggestions compare with the old ones. Try a few Discover runs on a phone.
  - Real Android Chrome, Trakt, Simkl, Firebase.

PHONE CHECKLIST
  1. Install, close Chrome fully, reopen. Confirm v143 and run the self-test (19/19).
  2. Discover > Curated AI: tap Test key under AI settings (expect PASSED), then Discover 8 New Titles. The status line should say how many titles were confirmed and removed.
  3. Tick "Blend every family profile" and run it again. The picks should lean to what the whole family likes.
  4. Open a profile with no history (or a new one) and run it: expect broad family picks, not another person's favourites.
  5. In the Catalog search box type: something funny to watch with the kids. Check the instant reader's bar, tap Ask AI, read what it understood, tap Apply as filters.
  6. Try a vague request such as: a cosy rainy night watch. An Ask AI offer should appear.
  7. Note anything odd with the exact words you typed.

FILES IN THIS ZIP
  README.txt   this file
  v143.txt     version and file fingerprints
  index.html   sha256 36d93f3fd3b3df838dde20b6dec0c90a95a9cc73767810cf38272e717b2335bd
  sw.js        sha256 79f8fa5e3b00092792554f57834d737f670ecc215b68dfa951d7e9e412f0bd5f
