# Publishing Spends on Google Play

I could not build the Android file (.aab) in my workspace: it has no internet and no Android tools. The steps below produce it in about 20 minutes using a free tool. Everything else you need is in this folder.

## 0. One decision first: where the app is hosted
Play's "Trusted Web Activity" must verify your site at the ROOT of the domain: https://YOUR-DOMAIN/.well-known/assetlinks.json

Your current address https://greekishore.github.io/Spends/ lives under a sub-path, so the file would have to sit at https://greekishore.github.io/.well-known/assetlinks.json. That needs a second GitHub repo named exactly GreeKishore.github.io.

Easier options (both free, both support the security headers already in the repo's _headers file):
- **Cloudflare Pages** or **Netlify**: connect the Spends GitHub repo, no build command, publish directory `/`. You get https://something.pages.dev or .netlify.app at the root. Use that as YOUR-DOMAIN everywhere.
- Or keep GitHub Pages and create the repo GreeKishore.github.io just to hold `.well-known/assetlinks.json` (also add an empty file `.nojekyll`).

## 1. Before you package
1. Replace `REPLACE-WITH-YOUR-EMAIL@example.com` in privacy.html with your real email, merge, wait 2 minutes.
2. Open https://YOUR-DOMAIN/privacy.html and check it loads.
3. Create a Google Play developer account at play.google.com/console (one-time USD 25, identity check can take a few days). Start this now, it is the slowest step.

## 2. Build the Android package (easiest: PWABuilder)
1. Go to pwabuilder.com, enter https://YOUR-DOMAIN, tap Start.
2. Tap Package for stores > Android > Generate.
3. Package ID: `io.github.greekishore.spends` (cannot be changed after the first upload). App name: Spends. Version 1, version code 1. Enable notifications: on. Signing key: **Create new** and tap Download. Keep the keystore file and its passwords somewhere safe. You cannot replace it later without Google's help.
4. Download the zip. It contains `app-release.aab`, the keystore, `signing-key-info.txt` and an `assetlinks.json`.
(Bubblewrap CLI alternative: use twa-manifest.json from this folder with `npx @bubblewrap/cli init --manifest=...` then `build`.)

## 3. Upload to Play Console
1. Create app > name "Spends: Money Tracker", English (India), App, Free.
2. Fill the dashboard tasks using STORE_LISTING.md and DATA_SAFETY_AND_FORMS.md.
3. Upload graphics from this folder: app-icon-512.png, feature-graphic-1024x500.png, screenshots/ (all six).
4. Testing > Closed testing > Create track > upload `app-release.aab`. When asked about **Play App Signing**, accept it (recommended).
5. Add at least 12 tester emails (a Google Group is easiest), roll out, and ask them to install and keep it for 14 days.

## 4. Link your site to the app (do not skip, or an address bar shows)
1. In Play Console open Setup > App signing and copy the **SHA-256 certificate fingerprint** of the *app signing key*.
2. Edit assetlinks.template.json: paste the fingerprint (you can add your upload key's fingerprint as a second entry), then publish it as https://YOUR-DOMAIN/.well-known/assetlinks.json.
3. Check it opens in a browser. Install the test build: the app must open with no browser bar.

## 5. Go to production
After 14 days of closed testing with 12 testers, tap Apply for production in the Dashboard, answer the questions, then Production > Create release with the same .aab (bump the version code for any later update).

## Updating later
The app is a website, so most updates (new features, fixes) go live by merging to GitHub. You only upload a new .aab if you change the Android wrapper (package settings, icon).

## Known limits to expect
- Reminders when the app is closed rely on Android letting the web layer run in the background, so they are best effort. The app shows due alerts when opened.
- Voice entry depends on the phone's Google speech service.
