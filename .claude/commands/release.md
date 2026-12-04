---
description: Neue IRONLOG-Version veröffentlichen (Build-Kennung, Changelog, Tests, Push, ZIP)
argument-hint: <neue Version, z. B. 4.2.3> <kurze Beschreibung>
---
Veröffentliche eine neue Version von IRONLOG2: $ARGUMENTS

1. Build-Kennung `<Version>-pulse` an ALLEN Stellen setzen (siehe CLAUDE.md, Regel 4):
   `index.html`, `js/constants.js` (APP_VERSION + APP_BUILD), `sw.js` (Kommentar + BUILD), `package.json`,
   `tests/features.test.mjs`.
2. Eintrag oben in `CHANGELOG` in `js/constants.js` (kurz, für Nutzer verständlich) und in `CHANGELOG.md`.
3. `npm test` ausführen. Falls Playwright fehlt: `npm i --no-save playwright@1 && npx playwright install chromium`,
   dann `npm run test:e2e`. Bei rotem Test: Ursache beheben, nicht den Test aufweichen.
4. Commit mit deutscher Beschreibung, `git push origin HEAD:main`.
5. Nach ca. 1 Minute prüfen, dass `https://ethgg.github.io/IRONLOG2/sw.js` die neue BUILD zeigt.
6. `git archive --format=zip -o IRONLOG2-<Version>.zip HEAD` und kurz melden: was neu ist, Testergebnis, online ja/nein.
