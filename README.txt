CineVault v149 update: Today's digest card
Built: 2026-12-06 (Sydney time)

WHAT'S NEW
- Plan tab: a "Today's digest" card at the top. It shows the latest daily digest and the earlier ones from the last week.
- It reads digests from two places: ntfy (about 12 hours of history) and an encrypted copy the GitHub job keeps on a branch called digest-data (last 7 digests). Only your private digest topic can open that copy. Everything found is kept on this phone.
- It needs your digest topic (Plan > Setup status > Daily digest). Without one the card says where to set it up.
- Saved digests are not part of backups, Move settings or family sharing.
- This version also replaces v147. No need to install v148.

IMPORTANT: do the digest files first (see CineVault-v149-digest-files.zip). The card works without them, but only shows what ntfy still holds.

HOW TO INSTALL
1. Make a full backup first (Library Tools > Export everything).
2. On GitHub, open the repository root and upload ONLY index.html and sw.js from this zip (Add file > Upload files). Leave help/ and digest/ alone.
3. Wait for GitHub Pages to finish (the dot on the commit turns into a green tick), then close and reopen CineVault twice.
4. Check Library Tools > App diagnostics and recovery says v149, then open the Plan tab.
