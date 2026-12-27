// tests/untrusted-input.spec.js — what arrives in a link or in a deck file cannot add markup to the
// page or send the person to another site.
//
// The study link carries the icons and the "back" address, and importar/ opens a file somebody else
// wrote. Icons are text, "back" stays on this site, and a card keeps only the tags of the deck format.
'use strict';

const { test, expect } = require('./playwright.js');

const MARKUP = '<a id="injected" href="https://example.com/">x</a>';
const DECK = 'deck=eso_1_biologia-geologia.json&title=Deck';

test('an icon in the study link is never drawn as markup', async ({ page }) => {
  const bad = encodeURIComponent(MARKUP);
  for (const query of [`&icono=${bad}`, `&topicGroup=Topic&icono=${bad}&iconoTema=${bad}`]) {
    await page.goto(`tools/study/?${DECK}${query}`);
    await expect(page.locator('#flashcard .face')).toBeVisible();
    await expect(page.locator('#injected')).toHaveCount(0);
  }
  await page.goto(`tools/study/?${DECK}&icono=${encodeURIComponent('🌿')}`);
  await expect(page.locator('.suite-chrome-title-icon')).toHaveText('🌿');
});

test('the back address of a link stays on this site', async ({ page, baseURL }) => {
  const outside = ['https://example.com/', '//example.com/', '/\\example.com/', 'javascript:void(0)', 'data:text/html,x'];
  for (const screen of [`tools/study/?${DECK}`, 'tools/autoevaluacion/?deck=x']) {
    for (const back of outside) {
      await page.goto(`${screen}&back=${encodeURIComponent(back)}`);
      const href = await page.locator('#btn-back').evaluate((a) => a.href);
      expect(href.startsWith(baseURL), `${screen} back=${back} gives ${href}`).toBe(true);
    }
    await page.goto(`${screen}&back=${encodeURIComponent('../../index.html?course=A')}`);
    expect(await page.locator('#btn-back').evaluate((a) => a.href)).toBe(`${baseURL}index.html?course=A`);
  }
});

test('an imported deck keeps the tags of the format and shows any other as text', async ({ page }) => {
  const card = { question: `<mark>One</mark> 2 < 3 ${MARKUP}<b onclick="x()">b</b>`, answer: `<u>Two</u><br>${MARKUP}` };
  await page.goto('importar/');
  await page.setInputFiles('#file-input', {
    name: 'deck.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ cards: [card] })),
  });
  const shown = page.locator('#flashcard');
  await expect(shown.locator('mark')).toHaveText('One');
  await expect(shown).toContainText('2 < 3 <a id="injected"');
  await shown.click();
  await expect(shown.locator('u')).toHaveText('Two');
  await expect(shown.locator('a, b, [onclick]')).toHaveCount(0);
});
