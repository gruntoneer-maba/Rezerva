# Rezerva – Bunker stock: notes for Claude sessions

Handover notes so a new session can pick up where earlier ones stopped.
Proprietary app, © CyberCorvus Limited. Credit: "Created by Mihai-Andrei Bodogan-Axinte".

## Layout
- One shared web app in `app/src/main/assets/www` is used by Android (WebView), iOS and the Windows Electron app (`desktop/`).
- `www/countries.js` (loaded after `figs.js`, before `app.js`) holds `RZ_COUNTRIES` (34 countries), `RZ_COUNTRY_CHECKED` and `RZ_CTEXT` (country wording in all 31 languages).
- `www/catalog.js` (loaded after `data.js`) holds `PLAN_CATALOG`: 75 common groceries/household goods (Aldi-style range) with category, phase, container, size, measuring unit and kcal/100 g, used to suggest details when someone adds their own item. Names: en/ro/pl/uk/ga inline, other languages in each `docs/i18n/<code>.json` `text` section.
- `www/lang/<code>.js` are generated. Never edit them by hand: edit `docs/i18n/<code>.json`, `docs/content/prep_<code>.md` or `docs/manual/manual_<code>.md` and run `tools/build_prep.py`, `tools/check_manual.py`, `tools/build_lang.py`. CI fails if those leave a git diff.
- Tests: `tests/web/*.test.js` (drive the UI; app internals are not global), `desktop/tests/e2e.test.js` (Playwright + Electron).
- Sources for country data and prices: `docs/countries.md`.

## Decisions to keep
- 31 languages. Scottish Gaelic Medicines tab is "Leigheas" (longer word overflowed the tab bar).
- Country layer in `app.js`: Irish text is written once and `ctyText()` swaps numbers, company names and grammar (case endings, articles, prepositions) per language. Saved data with no country loads as Ireland; new installs guess from the phone locale.
- Prices are stored in euro at Irish prices and shown as `rate × price level / Irish price level` in the local currency (Eurostat 2025 price levels, ECB rates 13 Nov 2026; UK and UA are estimates).
- The app must never give medicine dose advice.
- Never commit the signing keystore or its passwords. They live only in GitHub secrets `SIGNING_KEY_ALIAS`, `SIGNING_STORE_PASSWORD`, `SIGNING_KEY_PASSWORD` (plus the keystore secret) and with the owner. The key matches the published APK; a new key would break updates.

## Open work
- PR #4 (branch `security-review`): security fixes for the Windows app (navigation lock, IPC sender check, permission denial, fuses, leaflet file-type allow-list, Windows Hello fails closed, backup iteration cap), Android leaflet name and type checks, and the full company and author names. Not merged. Untested on Windows and Android because the GitHub Actions budget ran out. Before merging: run Build Windows and Build APK on the branch, install both and check leaflets, backup/restore and Windows Hello.
- Not done: code-signing certificate for the Windows installer; `desktop/package-lock.json` is missing.
- Repo stays private (making it public would expose the code and signed builds).

## Working here
- GitHub GraphQL is blocked in cloud sessions; use REST (`gh api repos/gruntoneer-maba/Plan180/...`), including for creating PRs.
- `.claude/settings.json` turns on workflows (needed by the Claude Security scan).
