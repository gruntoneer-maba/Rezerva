# Rezerva – Bunker stock

[![Build APK](https://github.com/gruntoneer-maba/Plan180/actions/workflows/build-apk.yml/badge.svg?branch=main)](https://github.com/gruntoneer-maba/Plan180/actions/workflows/build-apk.yml)
[![Checks](https://github.com/gruntoneer-maba/Plan180/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/gruntoneer-maba/Plan180/actions/workflows/checks.yml)

Proprietary software. © 2026 CyberCorvus Ltd. All rights reserved. See `LICENSE` and `THIRD-PARTY-NOTICES.md`.

Offline Android app for household emergency storage and rations (Based on Irish retail prices as of November 2026), built from a 60-day, 2-adult, 2 children and 1 pet emergency plan, translated in 5 languages.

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

## Layout
- `app/src/main/assets/www/` – app UI (`index.html`, `app.js`), plan data (`data.js`), recipes, licence notices.
- `docs/content/prep_<lang>.md` – skills, emergency checklists, grab bag and maintenance lists (5 languages). Rebuild with `python3 tools/build_prep.py`, which also checks every translation against English.
- `docs/manual/manual_<lang>.md` – the in-app user manual. Check with `python3 tools/check_manual.py`, rebuild with `python3 tools/build_manual.py`.
- `app/src/main/java/ie/rezerva/app/` – Android shell: WebView, storage, reminders, file sharing, QR scanner.
