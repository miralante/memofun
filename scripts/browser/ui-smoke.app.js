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
  let cards = 0;
  for (let i = 0; i < 200; i += 1) {
    if (await reveal.isVisible().catch(() => false)) {
      // The card flips between the check and the click: wait for the reveal
      // button to settle, and skip the click if it hid again.
      await reveal.waitFor({ state: 'visible', timeout: 1500 }).catch(() => {});
      if (await reveal.isVisible().catch(() => false)) {
        await reveal.click({ timeout: 3000, force: true });
      }
      await page.waitForTimeout(220);
    }
    if (!await next.isVisible().catch(() => false)) break;
    await next.click({ timeout: 3000, force: true });
    cards += 1;
    await page.waitForTimeout(220);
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
