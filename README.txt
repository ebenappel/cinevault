CineVault v154: Make a private family code (includes v153)
Built: 2026-12-06 (Sydney time)

WHAT CHANGED
- Cloud panel (More > the cloud button): under "Family namespace / shared code" there is a new "Make a private family code" button and a "Copy code" button. The code is 28 random letters and digits in groups of four, for example ABCD-EFGH-... , made on your phone with its secure random generator. It is not sent anywhere.
- A note under the field says when the code is too short. The default APPEL-2026 is public in the app, so it gets the warning. A long code gets a green-light note.
- Making a code only fills the box. It does not connect, and it does not touch your data. If you already have a long code, the button asks before replacing it.
- "Copy family invite" uses whatever code is in the box, so the invite carries the new code. The invite holds the database address and the code only. No sign-in token.
- v153: episode summaries are kept when you restore a backup.
- Includes everything from v152.

HOW TO MOVE THE FAMILY TO THE NEW CODE (do not skip the order)
1. Make the code in the app and copy it. Keep it private (password manager is fine).
2. In the Firebase console, open Realtime Database > Data. Export the node families/appel-2026 as JSON, then import that JSON at families/<new code in lowercase>. The folder name is the code in lowercase, for example g9x2-eeub-9qd2-tpeu-jvcc-5n7t-55fq. Treat the exported file as private and delete it afterwards.
3. Publish the new database rules (agreed separately). They only open folders whose name is a long code, so the old short code stops working at that moment.
4. In the app, tap Connect & retrieve feed, then Copy family invite, and send the invite to the family privately.
5. Each person opens the invite on their phone. When everyone is across, delete families/appel-2026 in the console.
Between steps 3 and 5 anyone still on the old code cannot sync.

IMPORTANT LIMITS
- A long random code works like a private link. Anyone who has it can read and write your family data. It is much safer than a public code, but it is not sign-in.
- The database address is still in the app, so the code is the only thing protecting the data. Do not post it, screenshot it or put it in a public file.

HOW TO INSTALL THE APP
1. Make a full backup first (Library Tools > Export everything).
2. On GitHub, open the repository root and upload ONLY index.html and sw.js from this zip (Add file > Upload files). Leave help/ and digest/ alone.
3. Wait for GitHub Pages to finish (the dot on the commit turns into a green tick), then close and reopen CineVault twice.
4. Check Library Tools > App diagnostics and recovery says v154.
