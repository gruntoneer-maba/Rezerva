# Plan 180

Offline Android app for the 180-day, 5-adult household emergency plan (Ireland), built from
`ireland_180_day_emergency_plan_5_adults` and `plan_urgenta_180_zile_5_adulti_romana`.

**Features:** English / Romanian switch · household settings (adults, children, daily ration 500–2000 kcal, water per person, planning days) that rescale every target on the list · ration builder with quick recipes and a random day plan made only from food in stock · stock and best-before tracking for all 92 items (OK / BUY / OUT) ·
daily expiry notifications (two warnings + expired) · 12-month €100/month buying plan that adds ticked purchases to stock ·
dashboard with days of food and water covered, costs and phase progress · purchase phases, water plan, storage & safety guides ·
backup export/import (JSON) and stock export (CSV) · offline sync between phones by Quick Share / Bluetooth file or animated QR codes, merging per-phone additions and removals so no change is lost. No internet permission; all data stays on the phone.

## Get the APK (no Android Studio needed)

1. Create a new repository on github.com (private is fine), e.g. `plan180`.
2. Upload the *contents* of this folder (including the hidden `.github` folder), or push it with git:
   ```
   git init && git add . && git commit -m "Plan 180" && git branch -M main
   git remote add origin https://github.com/<you>/plan180.git && git push -u origin main
   ```
3. GitHub builds automatically (Actions tab, ~4 minutes). The APK appears under **Releases → latest → Plan180.apk**.
4. On the phone, open that page, download `Plan180.apk`, and allow "Install unknown apps" for your browser when asked.

Each new push produces a new build that installs over the old one and keeps your data
(the project includes a fixed signing key in `app/plan180.keystore` for exactly that reason).

## Build locally instead
Open the folder in Android Studio and press Run, or `./gradlew assembleRelease` with the Android SDK installed.

## Where things are
- `app/src/main/assets/www/` – the app UI (`index.html`, `app.js`) and data (`data.js`, generated from both spreadsheets).
- `app/src/main/java/ie/plan180/app/` – Android shell: WebView, file storage, backup files, daily reminder alarm.
