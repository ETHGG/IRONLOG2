/**
 * IRONLOG – Browser-Tests (echter Chrome über Playwright). Prüfen das Zusammenspiel von Oberfläche,
 * Morphing, Fokus und Speicher – also Dinge, die die Logik-Tests ohne Browser nicht sehen.
 *
 * Start:  npm run test:e2e
 * Voraussetzung: `npm i --no-save playwright` und `npx playwright install chromium`
 * (lokal alternativ CHROME_PATH=/pfad/zu/chrome setzen). Ein kleiner Webserver wird automatisch gestartet.
 */
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.json': 'application/json' };

const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = join(root, path === '/' ? 'index.html' : path);
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' }).end(body);
  } catch (_) { res.writeHead(404).end('nicht gefunden'); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}/`;

const browser = await chromium.launch({
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
  args: ['--no-sandbox']
});

const results = [];
async function check(name, fn, ctxOptions = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'de-DE', timezoneId: 'Europe/Berlin', serviceWorkers: 'block', ...ctxOptions });
  if (ctxOptions.initScript) await ctx.addInitScript(ctxOptions.initScript);
  // Open Food Facts nie wirklich anfragen
  await ctx.route(/openfoodfacts\.org/, (r) => r.fulfill({ status: 404, body: '{}' }));
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await fn(page, ctx);
    assert.deepEqual(errors, [], 'keine Skriptfehler');
    results.push([true, name]);
  } catch (err) {
    results.push([false, name, err.message.split('\n')[0]]);
    try { await page.screenshot({ path: join(tmpdir(), `ironlog-e2e-fehler-${results.length}.png`) }); } catch (_) { /* egal */ }
  } finally {
    await ctx.close();
  }
}

const top = (p) => p.locator('#sheet-root .layer.is-open').last();
async function open(p) {
  await p.goto(BASE);
  await p.waitForSelector('html.is-ready');
  await p.waitForTimeout(400);
}
async function closeChangelog(p) {
  const btn = p.locator('#sheet-root .layer.is-open [data-act="layer-close"]');
  for (let i = 0; i < 10 && !(await btn.count()); i++) await p.waitForTimeout(150);
  if (await btn.count()) { await btn.last().click(); await p.waitForTimeout(300); }
}
async function putMeta(p, entries) {
  await p.evaluate((list) => new Promise((res, rej) => {
    const rq = indexedDB.open('GymProgressDB', 1);
    rq.onsuccess = () => {
      const db = rq.result;
      const tx = db.transaction(['meta'], 'readwrite');
      for (const [key, value] of list) tx.objectStore('meta').put({ key, value });
      tx.oncomplete = () => { db.close(); res(); };
      tx.onerror = rej;
    };
    rq.onerror = rej;
  }), entries);
}

await check('App startet ohne Fehler, alle Tabs lassen sich öffnen', async (p) => {
  await open(p);
  await closeChangelog(p);
  for (const tab of ['workout', 'stats', 'nutrition', 'plan', 'data']) {
    await p.click(`.tab[data-tab="${tab}"]`);
    await p.waitForTimeout(150);
  }
  await p.click('.tab[data-tab="stats"]');
  for (const v of ['overview', 'progress', 'body', 'history']) { await p.click(`[data-act="stats-tab"][data-v="${v}"]`); await p.waitForTimeout(120); }
});

await check('Start-Meldung „IRONLOG 2.0“ erscheint genau einmal', async (p) => {
  await open(p);
  await p.waitForTimeout(600);
  assert.equal(await top(p).locator('text=IRONLOG 2.0').count(), 1);
  await closeChangelog(p);
  await p.reload(); await p.waitForSelector('html.is-ready'); await p.waitForTimeout(1200);
  assert.equal(await p.locator('#sheet-root .layer.is-open').count(), 0);
});

await check('Mengen-Sheet: Tippen bei vorgewählter Portion behält Fokus und alle Ziffern', async (p) => {
  await open(p);
  await putMeta(p, [
    ['seenChangelogV2', true],
    ['nutriFoods', [{ id: 'f1', name: 'Skyr', per100: { kcal: 60, protein: 11 }, portions: [{ id: 'p1', label: 'Becher', grams: 450 }] }]]
  ]);
  await p.reload(); await p.waitForSelector('html.is-ready'); await p.waitForTimeout(300);
  await p.click('.tab[data-tab="nutrition"]');
  await p.click('[data-act="nutri-add"]'); await p.waitForTimeout(300);
  await p.click('[data-n="pick"]'); await p.waitForTimeout(300);
  await p.keyboard.type('150'); await p.waitForTimeout(200);
  assert.equal(await p.evaluate(() => document.activeElement && document.activeElement.id), 'namount-g');
  assert.equal(await p.inputValue('#namount-g'), '150');
  await p.keyboard.press('Enter'); await p.waitForTimeout(300);
  assert.equal(await p.locator('.nrow').count(), 1);
  assert.match(await p.locator('.nrow-sub').first().innerText(), /150 g/);
});

await check('Gespeicherte Einheit bearbeiten: erste Eingabe zerstört die Karten nicht', async (p) => {
  await open(p);
  await closeChangelog(p);
  await p.click('.tab[data-tab="workout"]');
  await p.locator('.set-row input[data-field="weight"]').first().fill('40');
  await p.locator('.set-row input[data-field="reps"]').first().fill('10');
  await p.waitForTimeout(300);
  await p.click('[data-act="finish"]'); await p.waitForTimeout(400);
  const choice = top(p).locator('[data-choice="all"]');
  if (await choice.count()) { await choice.click(); await p.waitForTimeout(400); }
  // Speichern, Scrollen und Neuzeichnen nach dem Abschließen erst ausklingen lassen
  await p.waitForTimeout(900);
  // Genau dieses Feld beobachten (nicht neu suchen): es muss die ganze Zeit im Dokument bleiben
  const reps = await p.locator('.set-row input[data-field="reps"]').first().elementHandle();
  await reps.click(); await reps.press('End'); await p.keyboard.press('Backspace');
  await p.waitForTimeout(400);                                   // Neuzeichnen nach der ersten Änderung abwarten
  await p.keyboard.press('Backspace'); await p.keyboard.type('1');
  await p.waitForTimeout(400);
  await p.keyboard.type('2'); await p.waitForTimeout(400);
  assert.equal(await reps.evaluate((el) => el.isConnected), true, 'Eingabefeld bleibt erhalten');
  assert.equal(await reps.evaluate((el) => el === document.activeElement), true, 'Fokus bleibt im Feld');
  assert.equal(await reps.inputValue(), '12');
});

await check('Leerer Trainingstag: Skip wird gespeichert und im Kalender markiert', async (p) => {
  await open(p);
  await closeChangelog(p);
  await p.click('.tab[data-tab="workout"]');
  const btn = p.locator('[data-act="finish"]');
  if (!/ohne Sätze/.test(await btn.innerText())) {
    // Heute ist laut Plan Pausentag → einen Trainingstag-Chip wählen
    await p.locator('[data-act="pick-split"]').first().click(); await p.waitForTimeout(300);
  }
  await p.click('[data-act="finish"]'); await p.waitForTimeout(300);
  const skip = top(p).locator('[data-choice="skip"]');
  if (await skip.count()) {
    await skip.click(); await p.waitForTimeout(400);
    await p.click('.tab[data-tab="stats"]');
    await p.click('[data-act="stats-tab"][data-v="overview"]'); await p.waitForTimeout(200);
    assert.equal(await p.locator('.cal-day.is-skip').count(), 1);
  }
});

await check('Netto-Analyse: Enter im Grammfeld speichert nicht ungewollt', async (p) => {
  await open(p);
  await putMeta(p, [['seenChangelogV2', true], ['nutriFoods', [{ id: 'f1', name: 'Reis', per100: { kcal: 350 } }]]]);
  await p.reload(); await p.waitForSelector('html.is-ready'); await p.waitForTimeout(300);
  await p.click('.tab[data-tab="nutrition"]');
  await p.click('[data-act="nutri-add"]'); await p.waitForTimeout(250);
  await top(p).locator('[data-n="net"]').click(); await p.waitForTimeout(250);
  await top(p).locator('#nn-name').fill('Chili');
  await top(p).locator('[data-n="add"]').click(); await p.waitForTimeout(250);
  await top(p).locator('[data-n="pick"]').first().click(); await p.waitForTimeout(250);
  await top(p).locator('[data-n-input="grams"]').last().fill('500');
  await top(p).locator('[data-n-input="grams"]').last().press('Enter'); await p.waitForTimeout(300);
  assert.equal(await top(p).locator('#nn-name').count(), 1, 'Netto-Analyse bleibt offen');
});

await check('Netto-Analyse: Entwurf bleibt nach Schließen erhalten und lässt sich verwerfen', async (p) => {
  await open(p);
  await putMeta(p, [['seenChangelogV2', true], ['nutriFoods', [{ id: 'f1', name: 'Reis', per100: { kcal: 350 } }]]]);
  await p.reload(); await p.waitForSelector('html.is-ready'); await p.waitForTimeout(300);
  await p.click('.tab[data-tab="nutrition"]');
  await p.click('[data-act="nutri-add"]'); await p.waitForTimeout(250);
  await top(p).locator('[data-n="net"]').click(); await p.waitForTimeout(250);
  await top(p).locator('#nn-name').fill('Chili');
  await top(p).locator('[data-n="add"]').click(); await p.waitForTimeout(250);
  await top(p).locator('[data-n="pick"]').first().click(); await p.waitForTimeout(250);
  await top(p).locator('[data-n-input="grams"]').last().fill('480');
  await p.waitForTimeout(700);
  // Ohne Speichern schließen und App neu laden
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await p.reload(); await p.waitForSelector('html.is-ready'); await p.waitForTimeout(400);
  await p.click('.tab[data-tab="nutrition"]');
  await p.click('[data-act="nutri-add"]'); await p.waitForTimeout(250);
  await top(p).locator('[data-n="net"]').click(); await p.waitForTimeout(300);
  assert.equal(await top(p).locator('#nn-name').inputValue(), 'Chili');
  assert.equal(await top(p).locator('[data-n-input="grams"]').last().inputValue(), '480');
  assert.equal(await top(p).locator('[data-n="discard-draft"]').count(), 1);
  await top(p).locator('[data-n="discard-draft"]').click(); await p.waitForTimeout(300);
  assert.equal(await top(p).locator('#nn-name').inputValue(), '');
  assert.equal(await top(p).locator('[data-n-input="grams"]').count(), 0);
});

await check('Backup-Export meldet keinen Erfolg, bevor er bestätigt ist', async (p) => {
  await open(p);
  await closeChangelog(p);
  await p.click('.tab[data-tab="data"]');
  await p.click('[data-act="backup-export"]'); await p.waitForTimeout(300);
  await top(p).locator('[data-bk="download"]').click(); await p.waitForTimeout(300);
  assert.equal(await p.locator('.toast').count(), 0);
  assert.equal(await top(p).locator('[data-bk="dl-yes"]').count(), 1);
});

const WEBVIEW_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/AP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36';

await check('Android-App mit Brücke: Backup wird über die App gespeichert', async (p) => {
  await open(p);
  await closeChangelog(p);
  await p.click('.tab[data-tab="data"]');
  await p.click('[data-act="backup-export"]'); await p.waitForTimeout(300);
  assert.equal(await top(p).locator('[data-bk="download"]').count(), 0, 'kein Download-Knopf in der App');
  await top(p).locator('[data-bk="native"]').click(); await p.waitForTimeout(500);
  const saved = await p.evaluate(() => window.__savedByApp);
  assert.ok(saved && saved.name.startsWith('ironlog-backup-') && JSON.parse(saved.content).app);
  assert.match(await top(p).locator('.notice--ok').innerText(), /Gesichert/);
}, {
  userAgent: WEBVIEW_UA,
  initScript: () => {
    window.IronlogNative = { saveFile(name, mime, content) { window.__savedByApp = { name, content }; setTimeout(() => window.__ironlogNativeSaved(true, name), 50); } };
  }
});

await check('Android-App ohne Brücke: ehrlicher Hinweis, Kopieren als Hauptweg', async (p) => {
  await open(p);
  await closeChangelog(p);
  await p.click('.tab[data-tab="data"]');
  await p.click('[data-act="backup-export"]'); await p.waitForTimeout(300);
  assert.match(await top(p).locator('.notice').first().innerText(), /ohne Speicher-Brücke/);
  assert.equal(await top(p).locator('[data-bk="download"]').count(), 0);
  assert.match(await top(p).locator('[data-bk="copy"]').getAttribute('class'), /btn--primary/);
}, { userAgent: WEBVIEW_UA });

await check('Großes Backup in der Android-App: Kopieren in Teilen, Zusammensetzen lädt wieder', async (p, ctx) => {
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(p);
  const entries = Array.from({ length: 1400 }, (_, i) => ({ id: `n${i}`, date: '2026-11-20', time: '12:00', name: `Testgericht Nummer ${i} mit etwas längerem Namen`, grams: 100, quick: true, per100: { kcal: 500, protein: 30, carbs: 50, fat: 20, fiber: 5 } }));
  await putMeta(p, [['seenChangelogV2', true], ['nutriLog', entries]]);
  await p.reload(); await p.waitForSelector('html.is-ready'); await p.waitForTimeout(300);
  await p.click('.tab[data-tab="data"]');
  await p.click('[data-act="backup-export"]'); await p.waitForTimeout(300);
  const partsBtn = top(p).locator('[data-bk="parts"]');
  assert.equal(await partsBtn.count(), 1, 'Teile-Knopf vorhanden');
  await partsBtn.click(); await p.waitForTimeout(200);
  const n = await top(p).locator('[data-bk="part"]').count();
  assert.ok(n >= 2);
  let joined = '';
  for (let i = 0; i < n; i++) {
    await top(p).locator(`[data-bk="part"][data-i="${i}"]`).click(); await p.waitForTimeout(150);
    joined += (i ? '\n\n' : '') + await p.evaluate(() => navigator.clipboard.readText());
  }
  assert.match(await top(p).locator('.notice--ok').innerText(), /Alle \d+ Teile kopiert/);
  await top(p).locator('[data-act="layer-close"]').first().click(); await p.waitForTimeout(300);
  await p.click('[data-act="backup-paste"]'); await p.waitForTimeout(300);
  await top(p).locator('textarea').fill(joined);
  await top(p).locator('button[type=submit]').click(); await p.waitForTimeout(600);
  assert.match(await top(p).locator('.confirm-list, [data-choice]').first().innerText(), /\S/, 'Backup wurde erkannt');
}, { userAgent: WEBVIEW_UA });

await check('Körperprofil: Größe & Geschlecht bleiben gespeichert, Verbrauch erscheint', async (p) => {
  await open(p);
  await putMeta(p, [['seenChangelogV2', true], ['bodyWeights', [{ id: 'w1', date: '2026-01-01', kg: 80 }]]]);
  await p.reload(); await p.waitForSelector('html.is-ready'); await p.waitForTimeout(300);
  await p.click('.tab[data-tab="stats"]'); await p.waitForTimeout(250);
  await p.locator('[data-act="stats-tab"][data-v="body"]').click(); await p.waitForTimeout(300);
  await p.locator('[data-change="body-height"]').fill('180');
  await p.locator('[data-change="body-height"]').blur(); await p.waitForTimeout(250);
  await p.locator('[data-change="body-sex"]').selectOption('m'); await p.waitForTimeout(400);
  assert.match(await p.locator('.btdee').innerText(), /Training[\s\S]*Ruhe/);
  await p.reload(); await p.waitForSelector('html.is-ready'); await p.waitForTimeout(400);
  await p.click('.tab[data-tab="stats"]'); await p.waitForTimeout(250);
  await p.locator('[data-act="stats-tab"][data-v="body"]').click(); await p.waitForTimeout(300);
  assert.equal(await p.locator('[data-change="body-height"]').inputValue(), '180');
  assert.equal(await p.locator('[data-change="body-sex"]').inputValue(), 'm');
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT, fullPage: false });
  await p.waitForSelector('.bfig .bfig-stroke path');
  assert.equal(await p.locator('#bh-list').count(), 0);                       // Check-ins eingeklappt
  await p.locator('[data-act="body-list-toggle"]').click(); await p.waitForTimeout(300);
  assert.equal(await p.locator('#bh-list').count(), 1);
  await p.locator('[data-act="body-legend-toggle"]').click(); await p.waitForTimeout(300);
  assert.match(await p.locator('.bleg-body').textContent(), /Überdurchschnittlich Muskel[\s\S]*Hoher Fettanteil/);
  await p.waitForTimeout(400); assert.match(await p.locator('.bfig').first().textContent(), /Gewicht[\s\S]*80/);
});

await check('Design 3: Fortschritts-Ringe, ⓘ-Erklärung auf Wunsch, Plan mit Wochentags-Marken', async (p) => {
  await open(p);
  await closeChangelog(p);
  await p.click('.tab[data-tab="stats"]'); await p.waitForTimeout(300);
  assert.equal(await p.locator('.week-ring .ring').count(), 1);
  const info = p.locator('[data-act="info-note"][data-id="cal"]');
  assert.equal(await info.getAttribute('aria-expanded'), 'false');
  assert.equal(await p.locator('.info-note-text').count(), 0);
  await info.click(); await p.waitForTimeout(300);
  assert.equal(await p.locator('[data-act="info-note"][data-id="cal"]').getAttribute('aria-expanded'), 'true');
  assert.match(await p.locator('.info-note-text').first().textContent(), /Tippe auf einen Tag/);
  await p.click('.tab[data-tab="nutrition"]'); await p.waitForTimeout(300);
  assert.equal(await p.locator('.nmeter .ring').count(), 2);
  await p.click('.tab[data-tab="plan"]'); await p.waitForTimeout(300);
  assert.ok(await p.locator('.wd-badge').count() >= 5);
  assert.match(await p.locator('.plan-day .row-title').first().textContent(), /Push/);
});

await browser.close();
server.close();

let failed = 0;
for (const [ok, name, msg] of results) {
  console.log(`${ok ? '✓' : '✗'} ${name}${ok ? '' : `\n    ${msg}`}`);
  if (!ok) failed++;
}
console.log(`\n${results.length - failed}/${results.length} Browser-Tests bestanden`);
process.exit(failed ? 1 : 0);
