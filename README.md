# Rezerva – Bunker stock

[![Build APK](https://github.com/gruntoneer-maba/Plan180/actions/workflows/build-apk.yml/badge.svg?branch=main)](https://github.com/gruntoneer-maba/Plan180/actions/workflows/build-apk.yml)
[![Checks](https://github.com/gruntoneer-maba/Plan180/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/gruntoneer-maba/Plan180/actions/workflows/checks.yml)

Proprietary software. © 2026 CyberCorvus Ltd. All rights reserved. See `LICENSE` and `THIRD-PARTY-NOTICES.md`.

Offline Android app for household emergency storage and rations (Based on Irish retail prices as of November 2026), built from a 60-day, 2-adult, 2 children and 1 pet emergency plan, translated in 31 languages, with emergency numbers, services and currency for 34 European countries (see `docs/countries.md`).

**Features:** English / Irish / Romanian / Polish / Ukrainian · household settings (adults, children, daily ration 500–2000 kcal,
water per person, planning days) that rescale every target · stock and best-before tracking (OK / BUY / OUT) ·
daily expiry notifications · ration builder with quick recipes and a random day plan from food in stock ·
12-month buying plan within a monthly budget · dashboard, purchase phases, water plan, storage & safety guides ·
backup and CSV export · offline sync between phones (Quick Share / Bluetooth file or animated QR codes).
No internet permission; all data stays on the phone.

## Building
GitHub Actions builds a signed release APK on every push to `main`:
- **Releases → latest → Rezerva.apk** (sign in to GitHub on the phone if the repository is private), and
- the `builds` branch, which holds the latest `STATUS`, the APK, or `build.log` if the build failed.

The release signing key is **not** in the repository. The workflow needs four repository secrets
(Settings → Secrets and variables → Actions): `SIGNING_KEYSTORE_B64`, `SIGNING_STORE_PASSWORD`,
`SIGNING_KEY_ALIAS`, `SIGNING_KEY_PASSWORD`. Keep the keystore and passwords backed up privately:
updates must be signed with the same key.

Local build: Android Studio (debug builds use the standard debug key), or set `SIGNING_KEYSTORE_FILE`
and the three password/alias variables and run `./gradlew assembleRelease`.

### Windows
The Windows app (`desktop/`) is the same web app in an Electron window, with a normal installer.
Run **Actions → Build Windows → Run workflow**; the installer appears under **Releases → windows-latest →
Rezerva-Setup.exe**. It isn't code-signed yet, so Windows SmartScreen shows "Windows protected your PC":
choose **More info → Run anyway**. Signing needs a code-signing certificate.

Each run also tests the installer on a Windows machine before publishing it: it installs `Rezerva-Setup.exe`
silently, starts the installed app with Playwright (`desktop/tests/e2e.test.js`) and checks the welcome screens,
saving across a restart, leaflets, the password-protected backup and restore, export and printing, then
uninstalls it. If any of that fails, nothing is published and `e2e.log` on the `builds-windows` branch says why.

On Windows the data, leaflets and backup settings live in `%APPDATA%\Rezerva` and stay there if the app is
uninstalled. The automatic backup writes the same `.rzb` file as the phones, so a folder inside OneDrive or
Google Drive for desktop gets an off-PC copy automatically. The backup password is stored with Windows' own
per-user encryption and shown after Windows Hello (face, fingerprint or PIN) when it is set up.
Phone-only features (torch and SOS light, battery saver, screen brightness, scanning QR codes with the camera) are
hidden, and the texts say "this computer" where the phones say "this phone" (`WIN_STR` in `app.js`).
On a computer screen (window 1000 px wide or more) the app fills the window: the sections move to a sidebar,
cards and stock items sit side by side, and item details open as a dialog in the middle. The window opens maximised
the first time and then remembers its size and position. A narrower window falls back to the phone layout.
The same wide layout is used on iPads and 10-inch Android tablets held sideways; upright tablets and phones keep the phone layout.

## Security
- **Offline**: the Android app has no internet permission; the page's Content-Security-Policy blocks network
  requests and inline scripts; the Windows app also refuses every web request and web permission.
- **Bridge**: only the bundled page can call the native bridge (Android: navigation locked to
  `file:///android_asset/www/`; iPhone: main frame of the bundled `www` only; Windows: IPC accepted only from the
  app window's main frame, `contextIsolation` + `sandbox`, Electron fuses `runAsNode` and `NODE_OPTIONS` off).
  Links leave the app only as `https`, `http`, `mailto` or `tel`.
- **Incoming files**: Android accepts `content://` files from other apps only (no `file://`, not its own provider);
  every import is size-capped, parsed as data and sanitised before display.
- **Backups (.rzb)**: AES-256-GCM, key from PBKDF2-HMAC-SHA256 with 600 000 rounds (older files with 210 000
  still open); a file asking for fewer than 1 000 or more than 5 000 000 rounds is refused. Restored leaflets must be
  plain photo/PDF names (no folders, no `.exe`/`.lnk`/`.html` and the like). The backup password is kept in the
  Android Keystore / iOS Keychain (this device only) / Windows DPAPI and shown only after the screen-lock check;
  on Windows a failed or timed-out Hello check shows nothing.
- **CI**: CodeQL weekly (`codeql.yml`), Semgrep and Gitleaks on demand, Dependabot weekly; checkouts don't keep
  the job token, workflow inputs are passed as data.

## Layout
- `app/src/main/assets/www/` – app UI (`index.html`, `app.js`), plan data (`data.js`), recipes, licence notices.
- `docs/content/prep_<lang>.md` – skills, emergency checklists, grab bag and maintenance lists (31 languages). Rebuild English, Irish, Polish, Romanian and Ukrainian with `python3 tools/build_prep.py`, which also checks every translation against English.
- `app/src/main/assets/www/countries.js` – each country's emergency and utility numbers, currency and the wording that replaces Irish services elsewhere; sources in `docs/countries.md`.
- `docs/i18n/<code>.json` – the other 26 languages (UI, item texts and month names). `python3 tools/build_lang.py <code>` checks the JSON, prep and manual against English and writes the language pack `app/src/main/assets/www/lang/<code>.js`, loaded on demand by `boot.js`.
- `docs/manual/manual_<lang>.md` – the in-app user manual. Check with `python3 tools/check_manual.py`, rebuild with `python3 tools/build_manual.py`.
- `app/src/main/java/ie/rezerva/app/` – Android shell: WebView, storage, reminders, file sharing, QR scanner.
- `desktop/` – Windows shell (Electron): `main.js` (the bridge), `preload.js`, `lib/` (storage, backup, reminders; tested in `tests/web/desktop.test.js`).
