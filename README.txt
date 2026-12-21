SPENDS 3.0 - camel on pitch black, quick entry keypad, voice entry, quick sign-in, reminders

ACCOUNT: first launch asks to create an account (name, email or mobile, password) or continue
without one. The account lives on the phone only: no server, no email check, no sync.
A forgotten password cannot be recovered; users restore from a backup file.
==========================
HOSTING ON GITHUB PAGES (what you already did)
1. Open your repo on github.com, tap Add file > Upload files.
2. Upload ALL files from this zip (index.html, app.css, app.js, sw.js, privacy.html,
   manifest.webmanifest, the 4 icon files). Replace the old ones. Commit.
3. Wait about a minute. Open the app, close it fully, open it again. The second open
   loads the new version.

BEFORE YOU SHARE IT
- privacy.html: replace REPLACE-WITH-YOUR-EMAIL@example.com with your email.
- app.js: near the top of the "mascot, scenes" block, FEEDBACK_EMAIL='' . Put your email
  in the quotes to show a Send feedback row in the You screen. Leave empty to hide it.

OTHER HOSTS
_headers (Netlify, Cloudflare Pages) and vercel.json add security headers.
GitHub Pages cannot set headers; the Content Security Policy inside index.html still applies.

PLAY STORE (via pwabuilder.com)
- Privacy policy URL: https://YOUR-SITE/privacy.html
- Data safety: no data collected, none shared. Data stays on the device. No analytics, no ads.
- Personal developer accounts made after Nov 2023 need a closed test with 12 testers for 14 days.
- Put assetlinks.json (from PWABuilder) at /.well-known/assetlinks.json
