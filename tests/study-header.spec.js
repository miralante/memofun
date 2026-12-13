// tests/study-header.spec.js — the study screen's header follows the card the deck was opened from.
//
// Memofun's own regression spec (the shared smoke only follows the links of the home, and stops at
// the course level, so no study screen is reached there). This one walks the way a person does:
// the topic page, then a deck card, then the study screen, and checks the header it draws:
//   - the topic is the title, with the topic's pictogram;
//   - the deck is the subtitle, with the deck's pictogram, on one line in the header;
//   - without a topic, the deck is the title, with its pictogram, and the subtitle is hidden.
// The deck is read from decks/manifest.json, so the test follows the content, not a fixed name.

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { test, expect } = require('./playwright.js');

const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'decks', 'manifest.json'), 'utf8'));
const entries = Array.isArray(manifest) ? manifest : (manifest.decks || Object.values(manifest).flat());

// The study link of one deck on the page it is listed on (the deck's own file in its query).
async function studyLinkFor(page, file) {
  return page.evaluate((deck) => {
    const link = [...document.querySelectorAll('a[href*="tools/study/"]')]
      .find((a) => new URL(a.href).searchParams.get('deck') === deck);
    return link ? link.href : null;
  }, file);
}

function headerOnScreen(page) {
  return page.evaluate(() => {
    const text = (sel) => (document.querySelector(sel)?.textContent || '').trim();
    return {
      h1: text('[data-suite-activity] h1'),
      titleIcon: text('.suite-chrome-title-icon'),
      subtitle: text('[data-suite-subtitle] .suite-chrome-subtitle-text'),
      subtitleIcon: text('[data-suite-subtitle] .suite-chrome-icon'),
      subtitleShown: Boolean(document.querySelector('[data-suite-subtitle]')?.getClientRects().length),
      deckContext: Boolean(document.getElementById('deck-context')),
    };
  });
}

test('a deck opened from its topic: the topic is the title, the deck the subtitle, each with its pictogram', async ({ page }) => {
  const deck = entries.find((e) => e.topicGroup && e.course && e.subject && e.icon && !e.draft);
  test.skip(!deck, 'no deck with a topic, a course, a subject and a pictogram in the manifest');

  const level = './?course=' + encodeURIComponent(deck.course) +
    '&subject=' + encodeURIComponent(deck.subject) +
    '&topicGroup=' + encodeURIComponent(deck.topicGroup);
  await page.goto(level);
  await expect.poll(() => studyLinkFor(page, deck.file), { message: 'the topic page lists the deck' }).not.toBeNull();
  await page.goto(await studyLinkFor(page, deck.file));

  const header = await headerOnScreen(page);
  expect(header.h1, 'the title is the topic').toBe(deck.topicGroup);
  expect(header.titleIcon, 'the title has the topic pictogram').not.toBe('');
  expect(header.titleIcon, 'the title is not the study tool icon').not.toBe('🃏');
  expect(header.subtitle, 'the subtitle is the deck').toBe(deck.topic);
  expect(header.subtitleIcon, 'the subtitle has the deck pictogram').toBe(deck.icon);
  expect(header.subtitleShown, 'the subtitle is shown on the topic').toBe(true);
  expect(header.deckContext, 'the topic no longer sits below the progress bar').toBe(false);
  await expect(page).toHaveTitle(deck.topic + ' | Memofun');
});

test('a deck with no topic: the deck is the title, with its pictogram, and the subtitle is hidden', async ({ page }) => {
  const deck = entries.find((e) => !e.topicGroup && e.icon && !e.draft);
  test.skip(!deck, 'no deck without a topic and with a pictogram in the manifest');

  await page.goto('./tools/study/index.html?deck=' + encodeURIComponent(deck.file) +
    '&title=' + encodeURIComponent(deck.topic) + '&icono=' + encodeURIComponent(deck.icon));

  const header = await headerOnScreen(page);
  expect(header.h1, 'the title is the deck').toBe(deck.topic);
  expect(header.titleIcon, 'the title has the deck pictogram').toBe(deck.icon);
  expect(header.subtitleShown, 'no topic, so no subtitle').toBe(false);
});
