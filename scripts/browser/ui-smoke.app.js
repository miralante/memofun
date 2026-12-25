'use strict';
/* App-owned checks for the shared UI crawler (scripts/browser/ui-smoke.js, the suite canon in
   apptonomia). This file belongs to memofun: it is not synced, and holds only what memofun does.
   The crawler calls the functions below; see apptonomia/doc for the contract. */
module.exports = function (h) {
  const { ROOT, BASE_PATH, NAV_TIMEOUT, assert, fs, path, resetFromDrawer, clickFirstVisible } = h;
async function exerciseMemofunStudy(page) {
  const reveal = page.locator('#btn-reveal').first();
  const next = page.locator('#btn-next').first();
  if (!await reveal.count() || !await next.count() ||
      !await reveal.isVisible().catch(() => false)) return 0;
  // The card flips on every press, and a press during a flip is queued. So wait for what each press
  // changes on the page, never for a fixed time: a queued press would hide the button later on.
  const ended = page.locator('#end-screen:not(.hidden)');
  let cards = 0;
  while (cards < 200 && !await ended.count()) {
    await reveal.click({ timeout: NAV_TIMEOUT, force: true });
    await page.waitForFunction(() => document.getElementById('btn-reveal').hidden, null, { timeout: NAV_TIMEOUT });
    await next.click({ timeout: NAV_TIMEOUT, force: true });
    // The next card brings the reveal button back; after the last card the end screen comes out.
    await page.waitForFunction(() => !document.getElementById('btn-reveal').hidden ||
      !document.getElementById('end-screen').classList.contains('hidden'), null, { timeout: NAV_TIMEOUT });
    cards += 1;
  }
  assert.ok(await page.locator('#end-screen:not(.hidden)').count(),
    'Memofun does not show the end-of-deck screen');
  await clickFirstVisible(page, '#btn-study-again');
  return cards ? 1 : 0;
}
  return {
    hashRoutes: [],
    fontSizePrefs: {"textSize":"extraLarge"},
    dynamicRoutes: function (ROOT, BASE_PATH) {
      const dynamic = [];
    try {
      const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'decks', 'manifest.json'), 'utf8'));
      const deck = manifest[0];
      if (deck && deck.file) {
        dynamic.push('/tools/study/index.html?deck=' + encodeURIComponent(deck.file) +
          '&id=' + encodeURIComponent(deck.id || deck.file) +
          '&titulo=' + encodeURIComponent(deck.tema || deck.topic || 'Memofun'));
      }
    } catch (error) {
      throw new Error('Could not prepare the working deck for Memofun: ' + error.message);
    }
      return dynamic;
    },
    journeyFor: async function (page, route) {
      if (route.includes('/tools/study/')) return exerciseMemofunStudy(page);
      return 0;
    },
    nativeSettings: async function (page, baseUrl) {
      await page.goto(baseUrl + '/importar/', { waitUntil: 'domcontentloaded', timeout: NAV_TIMEOUT });
      const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'decks', 'manifest.json'), 'utf8'));
      const sampleDeck = manifest[0];
      assert.ok(sampleDeck && sampleDeck.file, 'There must be an installed deck to test the import');
      await page.locator('#file-input').setInputFiles({
        name: path.basename(sampleDeck.file), mimeType: 'application/json',
        buffer: fs.readFileSync(path.join(ROOT, 'decks', sampleDeck.file)),
      });
      await page.locator('#import-viewer:not(.hidden)').waitFor({ state: 'visible', timeout: NAV_TIMEOUT });
      assert.ok((await page.locator('#flashcard').innerText()).trim(),
        'A valid JSON deck must open for review');
      await page.evaluate(() => localStorage.setItem('memofun:progress', JSON.stringify({ stars: 3 })));
      await resetFromDrawer(page, 'reset');
      assert.strictEqual(await page.evaluate(() => localStorage.getItem('memofun:progress')), null,
        'Clearing progress must remove the saved stars');
    },
  };
};
