# technical.md — Architecture

Product scope, audience and product rules live in [`spec.md`](spec.md). This
document is the canonical source for technical and implementation decisions.

## 1. Overview

A fully static site, **plain vanilla HTML/CSS/JS** (no build, no
framework, no third-party dependency, no backend, no integration with
any AI API anywhere in the code), deployed as a Cloudflare Worker
(static assets). The pieces that aren't part of the public site are
the `scripts/` utilities (Node.js, offline, zero npm packages): they
validate and shape content, but don't generate it — that's done by the
AI coding agent directly (see §8).

```
memofun/
├── index.html            deck grid (home, end-user screen)
├── app.js  ·  strings.es.js  ·  strings.en.js
├── manifest.json  ·  sw.js  ·  offline.html  ·  404.html
├── assets/
│   ├── css/  tokens.css · base.css · components.css
│   ├── js/   utils.js · i18n.js · tts.js · storage.js · feedback.js · deck-loader.js
│   ├── fonts/ Atkinson Hyperlegible + Nunito (.woff2)
│   └── img/decks/<slug>/ optional per-card images (see §3.1), bundled not hotlinked
├── tools/study/          review screen (flip-card)
├── decks/                manifest.json + published, reviewed *.json decks
│   └── concepts/         per-series "what's already covered" logs (agent-only, see §8)
├── legal/                data protection
├── scripts/              config-parser.js · check.js · check-version-bump.js ·
│                         buscar-imagen.js (Node, offline except the latter, see §3.1)
├── config.md             example content config (see §8)
└── doc/
    ├── es/ · en/         this documentation
    └── curriculum/
        ├── es/           Comunidad de Madrid: Primaria → FP GM (own README)
        └── en/           England: Key Stage 1 → Key Stage 4, with vocational
                          (own README; partially populated, see call for help)
```

## 2. Shared modules (`assets/js/`)

Single `window.App` namespace, loaded in this order on every page:
`utils.js` → `i18n.js` → `tts.js` → `storage.js` → `feedback.js` →
`deck-loader.js` → the page's `strings.<locale>.js` → the page's `app.js`.

- **`App.utils`**: `$`, `$$`, `reducedMotion()`, `uid()`, `escapeHtml()`, `downloadBlob()`, `registerServiceWorker(path)` — registers the SW and, only on an actual update (not the first-ever install), reloads the page once the new version takes control, instead of leaving the open tab silently stale until someone thinks to hard-refresh.
- **`App.i18n`**: `t(key)`, `pick(key)` (random phrase from an array, for feedback), `register(dict, locale)`, `setLocale(locale)`, `apply(root)` (applies `data-i18n`/`data-i18n-aria`/`data-i18n-meta`).
- **`App.tts`**: `speak(text, [onEnd])` — Web Speech API, on demand only.
- **`App.storage`**: `get/set/remove/clearAll(key)` over `localStorage`, `memofun:` prefix; `completeDeck(id)` implements the progress contract (product.md §6).
- **`App.feedback`**: `success(zone)`, `encourage(zone)`, `celebrate(message, after)` — Web Audio, no sound files.
- **`App.decks`**: `readFile(file)` / `readUrl(url)` → `Promise<{topic, level, idioma, tarjetas}>`. Reads the JSON directly with `fetch`/`File.text()` — no ZIP, no SQLite/WASM, no external library at all.

## 3. Deck file format

Memofun uses **its own format**, not Anki's `.apkg`: a plain JSON file.

```json
{
  "topic": "Docker y Contenedores",
  "level": "intermedio",
  "locale": "es",
  "cards": [
    { "question": "...", "answer": "..." }
  ]
}
```

`question` carries the clue — the everyday analogy, concrete example,
or "why it matters" — closed by a short question asking the learner to
name or identify the concept; `answer` is ONLY that concept/term
itself, short (1-6 words), wrapped in `<mark></mark>` (see the content
rules in §8 and in `CLAUDE.md`). The study screen renders `answer`
as a large title and `question` as a small caption below it (image, if
any, to the left — `tools/study/app.js`), so `question`'s own
analogy/example phrase is also wrapped in one `<mark></mark>` span
(not the whole clue, not the closing question) to carry the same
highlight color.

The **anchor** word — the one that returns the term, by root or close
synonym (see `guia-crear-elementos.md` §2.3) — goes in `question`
wrapped in `<u></u>`, and renders underlined in the accent color. It
is a different signal from the `<mark>` pill: the pill marks the
ANALOGY (the picture), the underline marks the ANCHOR (the word). The
anchor belongs to the clue's plain text, not inside the analogy.

Simple HTML only (`<mark>`, `<b>`, `<i>`, `<u>`, `<br>`), without attributes;
the deck loader shows any other tag as plain text.
`App.decks` normalizes any file with this shape; a file with no
`cards` array is rejected.

### 3.1 Optional per-card image (`image`)

A card can carry one optional photo/illustration as visual support for
the explanation:

```json
{
  "question": "Es una historia que se cuenta desde hace muchísimos años, de abuelos a nietos. ¿Cómo se llama esta clase de historia?",
  "answer": "<mark>Cuento popular</mark>",
  "image": {
    "file": "assets/img/decks/primaria_1_literatura/cuento-popular.jpg",
    "alt": "Portada de un libro de cuentos: una niña sentada, leyendo",
    "title": "Fairy Tales",
    "author": "Boston Public Library",
    "source": "https://www.flickr.com/photos/24029425@N06/10871801484",
    "license": "CC BY 2.0"
  }
}
```

- `file`: site-root-relative path to the image file, bundled inside
  the repo at `assets/img/decks/<deck-slug>/<file>.jpg` — **never** a
  hotlink to an external host. Images are downloaded once at
  content-authoring time and shipped like any other static asset, so
  the site keeps making zero runtime calls to any external service
  (`product.md` §2) and the image still works offline once cached (the
  generic `fetch` handler in `sw.js` caches it on first view, same as
  a deck's own JSON — no `FILES` entry needed per image).
- `alt`: plain description of what the image actually shows, in the
  deck's language — accessibility text, not a restatement of the card.
- `title` / `author` / `source` / `license`: attribution for the
  source work (Title/Author/Source/License — the CC "TASL" convention),
  shown as a small caption under the image. `license` must be a
  license that allows commercial reuse and modification with no extra
  restriction — CC0, Public Domain, CC BY, or CC BY-SA. Never a
  `-NC` (non-commercial) or `-ND` (no derivatives) license: `scripts/checks/check.js`
  rejects both.
- All five fields are required when `image` is present; a card with
  no `image` renders exactly as before (image is optional, per card,
  not per deck).
- **Images are always thumbnails. The shipped file MUST be a thumbnail
  of the source, not the full-resolution original.** The repo ships as
  Cloudflare Workers static assets with a hard limit of 25 MiB per published file
  not a total-site quota. A single full-res Openverse `image` (often
  1-10 MB) wastes that per-file budget, and on top of that the image
  is much larger than a card illustration needs — the card renders
  it at maybe 300-400 px wide on a phone, so anything above that is
  bytes spent for no visible quality. The shipped file in
  `assets/img/decks/<deck-slug>/<file>.<ext>` MUST therefore be a
  thumbnail (≤1024 px on the long edge) and MUST stay under 200 KB
  on disk after the download — `scripts/checks/check.js` fails the build over
  200 KB, a hard gate (not a soft aesthetic preference): a size that
  large is itself proof the file isn't an actual thumbnail, and enough
  of them would blow the Cloudflare deploy budget on their own.
  Acquisition order is: (a) the Openverse `thumb` URL from
  `buscar-imagen.js`, which is already in this range (tens-of-KB
  JPEGs); (b) if that 400s, generate the thumbnail yourself instead
  of falling back to the full-res `image` URL — the Openverse
  candidate's `source` field almost always points to Wikimedia
  Commons, and Wikimedia serves an official thumbnail of any file
  via `https://commons.wikimedia.org/w/index.php?title=Special:FilePath/<name>&width=800`
  (or its API equivalent `?action=query&prop=imageinfo&iiprop=url&iiurlwidth=800`
  on the `curid` page), which is the same picture at a controlled
  size and the right tool for this exact case — same author, same
  license, just smaller; (c) only if neither (a) nor (b) works,
  abort and report the missing image — never fall back to the
  full-res `image` URL as a default. `scripts/checks/check.js` enforces the
  budget so this rule can't silently slip.

**Deck files are Memofun's data shards.** The application fetches the
selected `decks/<slug>.json` independently, so the existing one-file-per-deck
layout is already the correct shard boundary. If a deck approaches 20 MiB,
split its cards into another deck JSON with a new `decks/manifest.json` entry
using the existing numbered filename convention, before reaching 25 MiB. Do
not concatenate all decks into one data bundle.
- Sourcing: `node scripts/content/buscar-imagen.js "<term>"` searches Openverse
  (openverse.org, no key needed) restricted to those same safe
  licenses and lists candidates — title, source, and both a `thumb`
  and a full-res `image` URL — for a human/agent to review and pick;
  it does not download or pick automatically. The shipped image MUST
  come from the `thumb` URL: same picture, a fraction of the size,
  already in the 200 KB budget. If the Openverse thumbnail proxy 400s
  on a specific source host, generate the thumbnail from the source
  instead of falling back to the full-res `image` URL — see the
  size-budget bullet above for the Wikimedia `Special:FilePath`
  fallback. Pick from the title/source text the script prints and
  treat it as curated — never open a candidate file to view it,
  including the final pick, that spends vision tokens for a check
  the text already gives. A mismatched image that slips through gets
  caught by a human reader later and reported per `CONTRIBUTING.md`.
  See `internal-creating-decks-guide.md` §3.1.

## 4. `decks/manifest.json`

Array of objects:

```json
{ "id": "docker", "topic": "Docker y Contenedores", "level": "intermedio",
  "amount": 10, "file": "docker_memofun.json", "icon": "🐳" }
```

`id` is used as the `localStorage` key (`progreso.completado[id]`) —
it can just be the file's slug (readable, deterministic, no hashing
needed). Whoever writes the deck (the AI agent) adds this entry by
hand after reviewing the content.

**Optional `course` / `subject`** — free-text strings (same language
as the deck's own content, no ES/EN parity required, same rule as
`topic`), e.g.:

```json
{ "id": "ks2-3-english", "topic": "English - Key Stage 2, Year 3",
  "level": "principiante", "course": "Year 3 (KS2)", "subject": "English",
  "amount": 12, "file": "ks2_3_english.json", "icon": "📚" }
```

When present, the home screen (`app.js`) groups decks into a
course-then-subject drill-down instead of a flat grid — see §4.1. When
generating a deck from a `doc/curriculum/<idioma>/<etapa>/<course>/<subject>.md`
file, derive both from the path/frontmatter (e.g.
`key-stage-2/3/english-literature.md` → `course: "Year 3 (KS2)"`,
`subject: "English Literature"`); leave both unset for one-off
"modo simple" decks with no course of their own — they fall back to
a flat "other topics" section, exactly like before this field
existed.

**Optional `topicGroup`** — a third level, for subjects whose syllabus is
several *topics* with several *sections* inside each (e.g. the 1st-year
FP Basic itinerary module, where "Tema 1 · Seguridad y salud en el
trabajo" is five sections). Free-text string with the same language
rules as `course`/`subject`:

```json
{ "id": "fpb-sa-1-ipe-t1-seguridad-salud-4", "topic": "Riesgos ergonómicos y carga de trabajo",
  "level": "principiante", "course": "1º de FP Básica Servicios Administrativos",
  "subject": "Itinerario Personal para la Empleabilidad",
  "topicGroup": "Tema 1 · Seguridad y salud en el trabajo",
  "amount": 16, "file": "fpb_sa_1_itinerario-personal-empleabilidad/topic-1-seguridad-y-salud/carga-de-trabajo-y-ergonomia.json",
  "icon": "📦" }
```

When it is set, `topic` is **only the section's own name**, with no
"Tema N · " prefix in front: the topic is its own level, not a prefix
stamped on every title (a prefix just shows the same words twice, on
two levels). `check.js` §8 fails on that prefix, and on a `topicGroup`
reused under two subjects. The file path follows the same convention:
`decks/<slug>/topic-<n>-<topic>/<seccion>.json`.

**Optional `draft`** — marks a topic as a **draft**: the teacher has not
signed it off yet, so it is not published. It is declared on **every** deck
entry of the topic (`check.js` rule 14 fails when some entries declare it
and others do not):

```json
{ "id": "fpb-sa-1-ipe-t3-concepto", "topic": "Concepto de primeros auxilios",
  "level": "principiante", "course": "1º de FP Básica Servicios Administrativos",
  "subject": "Itinerario Personal para la Empleabilidad",
  "topicGroup": "Tema 3 · Técnicas básicas de primeros auxilios",
  "draft": true,
  "amount": 10, "file": "fpb_sa_1_itinerario-personal-empleabilidad/tema-3-tecnicas-basicas-primeros-auxilios/concepto-de-primeros-auxilios.json",
  "icon": "🚑" }
```

On the home screen, a draft topic opens like any other topic — a draft
exists so it can be reviewed — but its card carries the **"Draft"** badge,
in the very same shape as the "Coming soon" badge of the unpublished
courses and subjects (same CSS class, `.deck-soon-badge`). Only the icon is
dimmed; the title and the rest of the card keep their look and their
contrast, because the card is still a link with its hover.

The badge is the message: a card that looked shut but opened would be
confusing, and a card that looked finished without saying so would hide the
fact that the content is not.

A draft topic has **no self-assessment**: it declares no `"selfTest": true`
and owns no `autoevaluacion.json` in its folder (`check.js` rule 13 flags
the stray file, rule 14 the `selfTest` on a draft). To publish a topic:
remove the `"draft": true` from its entries, add `"selfTest": true` to one
of them and write its `autoevaluacion.json` (§4.3).

### 4.1 Home screen navigation (courses/subjects/topics)

Driven entirely by `?course=&subject=&topicGroup=` query params on
`index.html` — no router, no framework, plain `<a href>` navigation so
back/forward and bookmarking work for free:

- No `course` param: course cards (one per unique `course` across
  decks), plus a flat "other topics" grid for decks without a
  `course`. If every deck lacks `course`, this degrades to exactly the
  original flat grid (no course level shown at all).
- `course` set: subject cards for that course, plus a "pin as my
  course" toggle (`localStorage` `memofun:prefs.cursoFijado`). A
  subject with exactly one deck links straight to it; more than one
  shows a small deck grid first — or one card per `topicGroup` when
  the subject's decks are split into topics.
- `course` + `subject`: what is inside that subject. One card per
  topic when `topicGroup` is used, otherwise the deck grid.
- `topicGroup` too: the sections of that topic, each with its own name.
  The study screen repeats the topic name under the section title
  (`topicGroup` travels in the URL) and its back button returns here.
- Pinned course: a "quick access" card appears at the top of the
  course level, linking straight into that course's subjects.
- Course card: icon, name and **how many subjects it holds**
  ("5 subjects"). Nothing else: the course's progress (how many decks are
  already finished) is **not** shown in the grid. That number answered a
  question the grid never asks — the grid is for choosing where to study —
  and pushed a progress counter in front of someone who hadn't started
  yet. Progress lives where it belongs: on the ⭐ stamp of each finished
  deck and in the subject's own progress, not in the list of courses.
- Deck card: icon, the deck's name and **an invitation to practise it**
  (`home.deckInvite`, `.deck-cta` class). It carries **no card count**:
  `deck.amount` is still stored in `decks/manifest.json` as the content
  contract (the 8–15 cards per session of `contents.md`), but the home
  screen does not show it. Same rule as the topic and subject cards:
  one number per level, and at the deck level no number at all.
- **Subjects declared per course** (`COURSE_SUBJECTS` in `app.js`): the
  manifest only knows the subjects that already have decks, so a course
  would show an incomplete programme — the user would not even see that
  Lengua Castellana, Ciencias Sociales or Ciencias Naturales are part of
  it. `COURSE_SUBJECTS` declares a course's full subject list and its
  order; a declared subject with no deck yet **still appears**, carrying
  the "Coming soon" badge and no link (there is nothing behind it to
  open, not even on the `/dev/` mirror). A subject the manifest brings
  that is not declared is still rendered, at the end and in manifest
  order: adding a deck can never make a subject disappear from its
  course.
- **Topics in draft** (`"draft": true` on their deck entries): a topic the
  teacher has not signed off yet opens like any other topic — a draft is
  there to be reviewed — but its card carries the **"Draft"** badge, in the
  same shape as the "Coming soon" one (same CSS class). Published topics
  carry no badge.

This adds levels to the flow described in §5 rule 10 *only* for
decks that opt into `course`/`subject` (and `topicGroup`) — flat
decks are unaffected.

### 4.2 English locale (en) — invite-only curriculum

When `App.i18n.locale() === 'en'` the home screen **does not read
`decks/manifest.json` at all**. Every shipped deck today is Spanish
content (deck content is not covered by the i18n parity rule, see
`CLAUDE.md`); serving the Spanish deck grid to an English visitor
would be a silent dead end. Instead, `app.js` renders a
hardcoded English curriculum (`EN_CURRICULUM` in `app.js`) that
mirrors `doc/curriculum/en/`:

- **Top level** — one card per stage (`Key Stage 1` … `Key Stage 4`,
  `Entry Level Business`, `BTEC Business L2`), each linking to its
  subjects via `?en=1&course=<stage>`.
- **Subject level** — one *invite card* per subject (`English
  Literature`, `Science`, `History`, `Geography`, etc.). The card is
  not a deck link: it shows the subject, the message "No deck yet —
  be the first to contribute", and a button that opens
  [`internal-creating-decks-guide.md`](./internal-creating-decks-guide.md)
  on GitHub so the visitor lands on the exact workflow that turns a
  temario into a deck.

The data lives in `app.js` (not the manifest) on purpose — adding
to `manifest.json` would force a real `decks/<slug>.json` to exist
(`check.js` rule 8 fails otherwise), and these subjects have no
decks yet. `EN_CURRICULUM` is a workshop artefact, not a tracked
deck catalogue: keep it in sync with `doc/curriculum/en/` as a
matter of authorship hygiene, the same way the Spanish concept logs
are kept in sync (`decks/concepts/<base-slug>.md`).

The `?en=1` query param is mandatory for EN-side navigation, so a
visitor who hand-edits a Spanish deck URL can never accidentally
land on the EN flow and vice versa. Reverting the UI locale to
`es` (`localStorage 'memofun:locale'`) returns to the manifest
flow with no other state to reset.

When the first real English deck ships, the rule for promoting a
subject from "invite card" to "deck card" is the same as for any
Spanish deck (`§4`): add the `decks/<slug>.json` file, add a
matching `decks/manifest.json` entry with `course`/`subject`
matching the EN_CURRICULUM stage and subject, and the EN home will
automatically surface it (the EN render still branches on locale;
when a manifest entry exists for a given subject the EN path can
opt to swap the invite card for the real deck link — see
`renderEnSubjectLevel` in `app.js`).

### 4.3 Self-assessment for each topic (`autoevaluacion.json`)

Every topic with a `topicGroup` has, in the same folder as its decks, an
`autoevaluacion.json` file that closes the topic (see `product.md` §1.4).
It is not listed in `manifest.json`: it is a test, not a deck. The only
exception is a topic **in draft** (`"draft": true`): a draft is not
published, so it has no self-assessment either.

```json
{
  "type": "selftest",
  "locale": "es",
  "topicGroup": "Tema 1 · Seguridad y salud en el trabajo",
  "course": "1º de FP Básica Servicios Administrativos",
  "subject": "Itinerario Personal para la Empleabilidad",
  "questions": [
    { "id": "p1", "type": "choice", "statement": "¿Qué es la prevención de riesgos laborales?",
      "options": { "a": "Trabajar más rápido.", "b": "Evitar accidentes y enfermedades.", "c": "Cobrar más por trabajos peligrosos." },
      "answer": "b" }
  ]
}
```

`topicGroup`, `course` and `subject` carry exactly the same values as the
topic's decks in `manifest.json` (the "Tema N · " prefix stays here, as in
the manifest). The file content is Spanish, like the decks it accompanies.

Question types (`type`):

| `type` | Fields | Answer |
|---|---|---|
| `seleccion` | `options` `{letter: text}` | `answer`: the correct letter |
| `vf` | `statements` `[{texto, respuesta}]` | each `answer`: `"V"` or `"F"` |
| `completar` | `gaps` `[{texto, respuesta}]` (the gap is written `___`), optional `bank` | `answer`: the exact word |
| `unir` | `left` `{letter: text}`, `right` `{number: text}` | `answer`: `{letter: number}` |
| `clasificar` | `categories` `[text]`, `items` `[{texto, respuesta}]` | `answer`: one of `categories` |

Rules:

- `id` is unique within the file.
- **8 to 15 questions** per topic, mixing at least two types. The upper
  limit matches the card limit per deck (§4.1): a test can cover one
  exercise per section of the topic.
- Every question has exactly one correct answer; no "it depends".
- Easy-read text (`product.md` §4); plain text, no `<mark>` or HTML.
- The screen that shows it is `tools/autoevaluacion/` (it reads the JSON
  from the topic's folder). It appears as one more card after the topic's
  decks on the topic screen (`app.js`, `selfTestCardHtml`). It stores no
  results: "Check" only shows what to review.
- `scripts/checks/check.js` §13 validates the shape and that every topic with
  decks has its file.

## 5. Accessibility rules

The 13 rules are in [`accessibility.md`](accessibility.md) §4. What belongs to Memofun:

- `App.feedback.celebrate()` closes a deck, and `App.storage.completeDeck` only adds.
- The arrows move between cards. "See the answer" and the import area work with Enter or Space.
- Icon buttons take their accessible name from `data-i18n-aria`.

## 6. Internationalization

It is in [`i18n.md`](i18n.md): how the language is chosen, which files there are and how to add another one. Decks are outside the parity of the interface (§4.2).

## 7. Deployment

It is in [`CI-CD.md`](../../CI-CD.md): how it is published, the headers and the cache.

### 7.1 Service worker (`sw.js`)

The contract (`FILES`, `VERSION` and the network-first strategy) is in [`CI-CD.md`](../../CI-CD.md).

**Decks.** `decks/*.json` and `assets/img/decks/*` are not in `FILES`, but every correct response is stored in the cache. A
deck already opened works offline, and a changed one arrives as soon as there is a connection, without touching `VERSION`.

## 8. How a deck's content gets generated

**No script calls any AI API.** Content is written directly by the AI
coding agent (Claude Code or similar) working in this repository, as
part of its support/build role — see the full ruleset in "Generating
deck content" in `CLAUDE.md`. This replaced an earlier version that
did call the Gemini REST API from `scripts/generate.js`: that was
removed entirely, not just from the public site but from the whole
codebase — zero API keys, zero network calls to AI services, anywhere
in the project.

The **content ingestion point** is still a Markdown file with
frontmatter (`topic`, `level`, `amount`, `salida`, optional `locale`)
plus the document body — the same format as before, just read by the
agent directly instead of by a script:

- **`topic` alone**: the agent freely picks the subtopics most relevant
  to that topic at the given level.
- **`topic` + a `# Índice`**: an `# Índice` (or `## Índice`, any heading
  level) section in the Markdown body, with a bullet list
  (`- subtopic`). The agent spreads `amount` cards across every
  listed point — none skipped, none invented. Useful when the support
  person already has a syllabus or outline and wants the deck to
  follow it closely. See the example in `config.md`, or the
  ready-made library in `doc/curriculum/`.

`scripts/content/config-parser.js` keeps the **parsing** of this format
(`parseMarkdown()`, `parseIndex()`, `slugify()`) as pure functions,
no network, no keys — used by `scripts/checks/check.js` to validate that
every file under `doc/curriculum/` has correct frontmatter and, if it
declares an outline, that it isn't empty. It doesn't generate content;
it only understands its shape.

**Full workflow** (see also `internal-creating-decks-guide.md`):

1. Ask the agent to generate a deck, pointing at a `doc/curriculum/`
   file or a new `config.md`.
2. The agent writes the cards following `CLAUDE.md` → "Generating deck
   content" (meaningful learning, Easy Read, fun tone, curious facts,
   outline coverage if there is one).
3. The agent writes `decks/<salida>.json` directly (§3's format).
4. The agent adds the matching entry to `decks/manifest.json`, with
   `course`/`subject` if the deck came from a `doc/curriculum/`
   file (see §4).
5. If the deck extends an existing series (`literatura` → `_2` →
   `_3`…), the agent reads `decks/concepts/<base-slug>.md` instead of
   every other deck of the suite's full JSON to see what's already
   covered and how, then updates that log with what the new deck
   added — see `CLAUDE.md` → "Generating deck content" step 7. This
   log is never read by the site itself; it's a workshop file for the
   agent, so editing it never needs a `sw.js` `VERSION` bump.
6. The content gets reviewed (by whoever asked for it, or by the agent
   applying the checklist) before it's considered published.

## 9. `scripts/checks/check.js` and `scripts/checks/check-version-bump.js`

Same pattern as the rest of the apps of the suite: dependency-free
structural checks meant to run before every change.

- **`node scripts/checks/check.js`**: JS syntax across the whole site, ES/EN
  key parity, that `sw.js` doesn't list a non-existent file, that
  `manifest.json` icons exist, that no user-facing page mentions
  disability or clinical language, that `_headers`' CSP is well-formed,
  that every `data-i18n*`/`App.i18n.t()` resolves to a registered key,
  and that `decks/manifest.json` points to real `.json` files with a
  non-empty `cards` array.
- **`node scripts/checks/check-version-bump.js`**: fails if a file listed in
  `sw.js` changed in the diff without `VERSION` being bumped
  (`CLAUDE.md` rule). Skips the check if there's no git repository or
  no previous commit to diff against.

<!-- suite:technical:begin -->
## C. Common technique of the suite

This block is the same in every app and is locked: it is changed in
`apptonomia/doc/templates/doc/en/technical.md` and replicated. What an app does differently is in the rest of
this document, with the reason.

### C.1 The shape

- Every app is a **static site**: HTML, CSS and JavaScript with no frameworks and no build step. The root of
  the repository is what gets published.
- **Every page is a real address.** Navigation uses `<a>` links. The inner screens of a single-page app follow
  the contract in `apptonomia/doc/en/single-page-app.md`.
- `about/`, `legal/`, `celebration/` and `404.html` have the same shape in all of them. There is no settings
  page: the settings and the data deletion are in the gear drawer.
- The type of the app is `shape`, in `app.config.json`; `check-shape.js` checks what it requires.

### C.2 The shared code

- A component that two apps use is defined **once** in `apptonomia/scripts/suite/` and copied. The copy is never
  edited by hand: `scripts/checks/suite.lock.json` holds its record and the lint fails if it changes.
- There are two kinds of copy: the whole file, and the block between the `suite:<name>:begin` and
  `suite:<name>:end` markers. What is outside the markers belongs to the app.
- Scripts are classic and hang from `window.App`. The load order is part of the contract: first the core, then
  the texts, then the data and last the logic.

### C.3 Data on the device

- Only `localStorage`, `sessionStorage` or IndexedDB. No server, no accounts and no cookies.
- Every key carries the app's own prefix. The deletion is limited to that prefix;
  `localStorage.clear()` is never used, because it would delete data of others.
- What is saved and what is not is decided in [`spec.md`](spec.md) §2.4.

### C.4 What is not done

| No | Why |
|---|---|
| Run-time dependencies. `package.json` only has test tools | The app has to keep working without maintenance |
| Resources from other domains: CDN, fonts, analytics or APIs | Privacy and offline use |
| ES modules (`<script type="module">`) | The app can be opened from `file://` |
| Merging `about/` or `legal/` into `index.html` | It was tried and withdrawn: it broke the navigation |
| Interface text inside the HTML or the logic | It goes in `strings.<locale>.js` |
| Repeating `i18n.md` or `CI-CD.md` here | Two copies end up saying different things |

### C.5 Browsers

The current versions of Chrome, Edge, Firefox and **Safari, on iPhone and iPad too**. A feature Safari does not
have needs an alternative that does the same.

### C.6 Before calling a change done

`npm run lint` while editing and `npm run validate` before integrating. Then open in the browser what was
touched.
<!-- suite:technical:end -->
