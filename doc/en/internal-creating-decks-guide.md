# Guide to creating decks (content ingestion)

> **Internal project documentation**: describes the workflow for
> generating content *inside the Memofun repository itself* — it's not
> a feature of the app, and the end user never sees or uses any of
> this. It's for the **support** role (family, teacher) who already
> has **the Memofun repository open with an AI coding agent that has
> access to it** (Claude Code or similar): how to request a new deck,
> step by step. **Nothing to install, no API key of any kind**: the
> content is written directly by that agent. For the architecture
> summary instead of the walkthrough, see [`technical.md`](technical.md)
> §8.

> 💡 **Looking for a ready-made syllabus?** [`doc/curriculum/`](../curriculum/)
> has ready outlines. Two parallel libraries live there:
> [`../curriculum/es/`](../curriculum/es/) for the Spanish (Comunidad de
> Madrid) curriculum — Primaria, ESO, FP Básica/GM — and
> [`../curriculum/en/`](../curriculum/en/) for the English National
> Curriculum — Key Stage 1-4, plus Entry Level and BTEC Level 2
> vocational routes. The English library is partially populated:
> see its own [README](../curriculum/en/README.md) for what's there,
> what's still wanted, and why English is **literature-only** in
> this folder (phonics, spelling and grammar decks live elsewhere
> by design — the audience meets English as a second language, so
> literature travels better than orthography does). You can ask
> "generate the deck for
> `doc/curriculum/en/key-stage-2/3/english-literature.md`" without
> writing anything else.

> 🤖 **No AI agent with access to this repository?** If all you have is
> a standalone AI chat (ChatGPT, Claude.ai, Gemini…), use
> [`chat-ai-creating-decks-guide.md`](chat-ai-creating-decks-guide.md) instead — same rules,
> with one extra step to bring the result into the repository. Not
> sure which case is yours? Start with
> [`ai-creating-decks-guide.md`](ai-creating-decks-guide.md).

---

## 1. What you need

Nothing to install, no account to create. Just open this project in an
IDE with an AI coding agent (e.g. Claude Code) and ask for the deck.
The agent reads and writes files directly in the repository.

## 2. The ingestion point: a topic, or a topic with an outline

You can ask for a deck in two ways:

**Simple mode** — just the topic:

> "Generate a Memofun deck about the circulatory system, intermediate
> level, 15 cards."

The agent picks the most relevant subtopics on its own, to cover that
topic at the requested level.

**Outline mode** — if you already have a syllabus and want the deck to
follow it point by point, describe it (or paste the list) and ask the
deck to cover exactly those points:

> "Generate a Memofun deck for 'Docker and Containers', intermediate
> level, 10 cards, covering these points: what's an image vs. a
> container; Dockerfile; volumes; Docker networking; deploying to a
> Linux server."

You can also first write a `config.md` file in that format
(frontmatter + `# Índice` — see the example at the repo root or in
`doc/curriculum/`) and ask "generate the deck from this file" — it's
the exact same format as before, just read by the agent instead of a
script.

### `config.md` fields (if you use one)

| Field | Required | What it is | Default |
|---|---|---|---|
| `tema` | Yes | The deck's topic, in a few words. | — |
| `nivel` | No | `principiante`, `intermedio`, or `avanzado`. | `intermedio` |
| `cantidad` | No | How many cards to generate. | `10` |
| `salida` | No | Output `.json` filename. | derived from `tema` |
| `locale` | No | The deck content's language (not the UI's). | `es` |
| `# Índice` | No | Bullet list of subtopics to cover. | the agent picks them |

## 3. What the agent does

When you ask for a deck, the agent:

1. Writes the `cantidad` cards following the rules in `CLAUDE.md` →
   "Generating deck content" — meaningful learning as a clue-first card
   (`question` carries an analogy, a practical example, or "why it
   matters" and closes with a short question; `answer` is only the
   short concept/term being asked for), Easy Read, a warm and fun
   tone, a curious fact where it fits, and full coverage of the
   outline if you gave it one. If the topic has an underlying
   mechanic or rule (a procedure, a notation, a formula — e.g. how
   Roman numerals combine before drilling calculations with them), the
   deck opens with a few lesson cards that teach that mechanic first.
2. Writes `decks/<salida>.json` directly. If this deck extends an
   existing series (e.g. adding `literatura_3` next to
   `literatura`/`literatura_2`), it reads the short log at
   `decks/concepts/<base-slug>.md` first — instead of every other
   deck of the suite's full JSON — to see what's already covered and
   how, so repeats stay purposeful without re-reading the whole
   series each time. It then updates that log with what the new deck
   added.
3. Adds the matching entry to `decks/manifest.json` — if you asked for
   the deck from a `doc/curriculum/` file, this also includes `curso`
   and `asignatura`, so the home screen groups it under that course
   instead of listing it loose (see `technical.md` §4.1). You can pin
   a course as a shortcut from the subjects screen: it's saved to your
   `localStorage`, on your device only.
4. Tells you what it generated and where, and flags if extra human
   review is worth doing (e.g. for very technical or sensitive topics).

### 3.1 Optional: adding a visual-support image to a card

Any card can carry one photo/illustration as visual support for the
explanation (see `technical.md` §3.1 for the full field list). Ask for
it explicitly — the agent doesn't add images on its own — either while
generating a deck or afterwards, for one card or the whole deck:

> "Add a supporting image to the cards in `primaria_1_literatura.json`."

For each card, the agent:

1. Searches `node scripts/content/buscar-imagen.js "<term>"` — this queries
   Openverse (openverse.org), a free image bank aggregating openly
   licensed photos with no signup needed, restricted to licenses that
   allow reuse and modification with no extra restriction (CC0, Public
   Domain, CC BY, CC BY-SA — never `-NC`/`-ND`). Like ARASAAC search in
   sinonimia, this is a **content-authoring tool that runs at
   deck-writing time**, not a runtime call from the shipped site — the
   downloaded image ends up as a plain static file, same as any other
   asset (`CLAUDE.md` → "No generative AI in the shipped product").
2. Picks the candidate that actually fits the card **from the
   title/source text the script prints, and nothing else** (not just
   the literal search term — Openverse search is tag-based, not
   semantic, so trying a more concrete or more common term when the
   first search comes up empty or off-topic works the same way it does
   for `buscar-pictograma.js` in sinonimia). **Never opens an image
   file to view it — including the final pick.** The search result's
   title/source is treated as the curated signal for fit; that's a
   deliberate trade-off, not a corner cut, because viewing any image
   spends ~1000+ vision tokens for a check the title text already
   gives. The rare card that ends up with a genuinely mismatched image
   gets caught by a human reader later and reported per
   `CONTRIBUTING.md`, not by the agent re-verifying every image at
   authoring time.
3. Downloads the `thumb` URL (not the full-res `image` URL) into
   `assets/img/decks/<deck-slug>/<file>.jpg` — same picture, a
   fraction of the size, plenty for a card illustration. If the
   Openverse thumbnail proxy 400s on that specific source host,
   **generate the thumbnail yourself instead of falling back to the
   full-res `image` URL** — the candidate's `source` field almost
   always points to Wikimedia Commons, and Wikimedia serves an
   official thumbnail of any file via
   `https://commons.wikimedia.org/w/index.php?title=Special:FilePath/<name>&width=800`
   (or the API equivalent
   `?action=query&prop=imageinfo&iiprop=url&iiurlwidth=800` on the
   `curid` page), which is the right tool for this exact case — same
   author, same license, just smaller. Only if neither Openverse's
   thumb nor the Wikimedia thumbnail works, abort and report the
   missing image — never use the full-res `image` URL as a default.
   **Size budget: the saved file must end up under 200 KB on disk**
   (≤1024 px on the long edge — see `technical.md` §3.1). The check
   in `scripts/checks/check.js` fails the build over 200 KB.
4. Adds the `image` field to that card with all its subfields
   (`file`, `alt`, `title`, `author`, `source`, `license`) — `alt`
   describes what the image actually shows, in the deck's language.

When asked to add images across a whole deck rather than one card,
batch the `image` edits into as few passes over the deck's JSON as
practical instead of a full read-edit round trip per card — the search
+ download step still runs per card (each needs its own image), but
the file itself doesn't need re-reading each time.

## 4. Reviewing before considering the deck published

Even though the agent applies the rules while writing, it's still
worth a look before considering the deck published — same idea as
reviewing any content before a test. Check:

- [ ] **Easy read**: short sentences, one idea per sentence.
- [ ] **Clue-first format**: `question` is the clue (analogy, example,
      or "why it matters"), never naming the concept; `answer` is
      only that concept/term, short (1-6 words) — never a sentence,
      never a restated dictionary definition.
- [ ] **Conceptual density**: at most one new concept per card,
      anchored in something concrete — not several names or
      abstractions in a row with no example (topics like literary
      movements or historical periods are the usual offenders here).
- [ ] **No clinical language**: nothing like "disability", "patient", etc.
- [ ] **Warm, fun tone**: like someone sharing something interesting
      with a friend — never sarcasm, irony, or double meanings
      (`product.md` §5).
- [ ] **A curious fact** where the topic lends itself to one.
- [ ] **Repetition with purpose**: repeating a key concept (verbatim
      or with variation, even across decks for the same topic/course)
      is fine and shores up learning — what gets discarded is a card
      that repeats without adding any new nuance, example, or context
      (`product.md` §1.3).
- [ ] **Faithful to the syllabus**: when a reference syllabus exists
      (`doc/curriculum/`, a `# Índice`, the official curriculum), the
      deck sticks to those exact points instead of drifting into
      adjacent topics not actually taught in that course (`product.md`
      §1.3).
- [ ] If you asked for an outline: **every point is covered**.
- [ ] If any card has an `image`: the license is CC0/Public Domain/CC
      BY/CC BY-SA (never `-NC`/`-ND` — `scripts/checks/check.js` catches this,
      but worth a human glance too) and `alt` describes the image
      itself. Whether the picture actually matches the card is *not*
      re-verified here — the search title/source was already the
      curated signal at authoring time, and re-opening every image
      file to double-check it would spend the exact vision tokens this
      workflow is designed to avoid. If you (or anyone reading the
      published deck) spot a card whose image genuinely doesn't match,
      report it per `CONTRIBUTING.md` instead of silently fixing it in
      passing — that keeps the mismatch rate visible.

If something's off, ask the agent to rewrite that card, or edit the
`.json` directly (it's plain text).

## 5. Checking everything fits together

```
node scripts/checks/check.js
```

Validates, among other things, that `decks/manifest.json` points to
real files with cards, and that no file under `doc/curriculum/` is
malformed. It doesn't review content quality — that's still a person's
job (or the agent's, applying the checklist in step 4).

If the deck is part of a `topicGroup` that has no self-assessment yet, the
topic also needs its `autoevaluacion.json` in the same folder (8-15
questions). Format in `technical.md` §4.3, design in `product.md` §1.4;
`check.js` fails when it is missing.

## 6. Publishing the deck

If the agent already added the entry to `decks/manifest.json`, there's
nothing left to do: open `index.html` and the deck already shows up on
the home grid.

---

## 7. Cross-references

- §8 of this guide — the full ruleset the agent follows when writing cards.
- [`technical.md`](technical.md) §3 — a deck's JSON format.
- [`technical.md`](technical.md) §3.1 — the optional per-card `image` field.
- [`technical.md`](technical.md) §8 — how content ingestion works internally.
- [`chat-ai-creating-decks-guide.md`](chat-ai-creating-decks-guide.md) — the same task, but with a generic AI chat that has no access to the repository.
- [`product.md`](product.md) §1.3 — why purposeful repetition and syllabus fidelity shore up meaningful learning.
- [`product.md`](product.md) §2 — why there's no generative AI in the product.
- [`product.md`](product.md) §5 — why the fun tone and curious facts.
- [`CONTRIBUTING.md`](../../CONTRIBUTING.md) — how to open a PR with the new deck.

## 8. Ruleset for writing deck content

There is no `scripts/generate.js` anymore. When asked to create or
extend a deck, **you** (the AI coding agent) write the `{pregunta,
respuesta}` pairs directly, following the exact rules below — this
replaces what used to be a system prompt sent to an external API,
and that's the only thing that changed: the rules themselves are
unchanged and still binding.

**MANDATORY — English-language (`idioma: "en"`) decks: never bulk-generate.**
The `doc/curriculum/en/**` library (Key Stages 1-4, BTEC, Entry Level
Business) is deliberately left as an open **call for contributions**
— see `strings.en.js` `enSubjectInvite`/`enSubjectInviteHelp`
("No deck yet — be the first to contribute" / "Pick this subject and
ask the AI coding agent for the matching deck, or write one by
hand"). That invitation is answered **one subject at a time, when a
human explicitly names that one subject** — never as a sweep across
multiple subjects, and never inferred from a general "do the English
curriculum" instruction, however it's phrased. If a request could be
read either way, stop and ask which specific subject(s) before
writing anything. Do not use background agents to generate several
English decks in parallel on your own initiative. This restores and
locks in the project's default: English decks are community-built,
not AI-bulk-built.

1. Read the content config: either a `doc/curriculum/**/*.md` file
   or a one-off `config.md`-shaped file (frontmatter: `topic`,
   `level`, `amount`, `salida`, optional `locale`; body: optional
   `# Índice` bullet list — see `doc/es/tecnico.md` §3 and §8 for
   the exact shape, `scripts/content/config-parser.js` for the parsing
   rules if you need them read programmatically).
2. If the topic has an underlying mechanic or rule the learner
   needs before they can answer anything about it (a procedure, a
   notation, a formula — e.g. how Roman numerals combine to form a
   value before drilling calculations with them), open the deck
   with a small run of **lesson cards** that teach that mechanic
   directly and build on each other, before moving into the regular
   quiz-style cards from step 3. Same `{pregunta, respuesta}` shape
   and same clue-first direction as step 3 below, no schema change —
   just placed first and more directly didactic (state the rule,
   then show it working) rather than quiz-style. Skip this step for
   topics that are just a set of facts with no mechanic to
   front-load.
3. Write `amount` cards in Spanish (or `locale` if set), each
   `{"question": "...", "answer": "..."}`. **Card design
   principle — read this before writing a single card**: the
   priority is never "explain a lot." It's getting the person to (a)
   understand one concrete idea, (b) recognize it in another
   context, (c) recall it with little help. Every rule below serves
   that goal — when a card is explaining too much, cut it, don't
   compress it into denser prose.
   - **Format: clue first, concept as the answer.** `question`
     carries the explanation — an everyday ANALOGY, a concrete
     PRACTICAL EXAMPLE, or the real PROBLEM the concept solves
     ("why it matters") — described without naming the concept
     itself, closed by one short, direct question that asks the
     learner to name or identify it ("¿Cómo se llama...?",
     "¿Quién...?", "¿Qué número es?"). `answer` is ONLY the
     concept/term/name/value being asked for — short (1-6 words),
     wrapped in `<mark></mark>`, never a full sentence, never a
     restatement of the clue, never a dictionary definition. This
     applies to every card, with no exceptions, including the
     lesson cards from step 2: state the rule or fact as the clue,
     let the specific term/value/result be the short recalled
     answer.
   - **Highlight the example inside `question` too.** The study
     screen now renders `answer` as a big title and `question`
     as a small caption below it (`tools/study/app.js`
     `paintAnswer()`, `assets/css/components.css`
     `.flashcard .respuesta`/`.cara`), so the clue benefits from
     the same color cue already used for the answer. Wrap the
     ANALOGY/EXAMPLE phrase itself — not the whole clue, not the
     closing question — in `<mark></mark>` so it reads in the same
     accent color as `answer`'s pill against the plain
     surrounding sentence. One `<mark>` span per card, only around
     the concrete image/example, never around the abstract term
     being taught (that would just duplicate `answer`).
   - **Underline the ANCHOR inside `question` too.** A clue only works
     if the learner can get back to the term from it, so the front must
     carry an ANCHOR: the word that points to the term of `answer`
     by root or close synonym ("la empresa **organiza** el trabajo"
     anchors "Organización"; "es una **mezcla**" anchors "Mixta").
     Mark that word with `<u></u>` — it renders UNDERLINED in the accent
     color, a different signal from the `<mark>` pill: the pill marks
     the ANALOGY (the picture), the underline marks the ANCHOR (the
     word). The anchor lives in the plain text of the clue, never
     inside the `<mark>` analogy, and never repeats a word of
     `answer` (that would give the answer away). It may sit in the
     closing question when it is a back-reference to the clue
     ("el peso de todo eso", "ese contacto") — there the card is
     asking you to name the anchor — but then the word must not
     already appear in the clue itself.
     `node scripts/checks/audit-deck-anchors.js <dir> --ancla-marcada` checks
     it: R5 (no `<u>` in the front), R6 (the underlined word does
     not point to the term), R7 (the anchor is inside the analogy) and
     R8 (the anchor is in the closing question and the word was
     already in the clue).
   - Control conceptual density, not just sentence length — Easy
     Read for this audience (`doc/en/product.md` §1.2: always someone
     with an intellectual disability) means short sentences AND few
     new ideas at once. At most one new named/abstract concept per
     card (a movement, an author, a technical term) — that concept
     is exactly what `answer` names; the clue in `question` must
     not smuggle in a second, unnamed concept. Anchor every
     abstract idea in a concrete everyday image before naming it
     (e.g. describe *desengaño* as "a soap bubble: it shines,
     then it's gone," and let the answer be the word itself). A
     "how do X and Y differ" card is only allowed after X and Y
     have each already had their own concrete card — and even
     then, ground the comparison in the same concrete images
     already used, not in new abstraction. Topics with many names
     in a row (literary movements, historical periods) need *more*,
     smaller cards and deliberate repetition, not compression.
   - Tone: fun and warm, like explaining something interesting to
     a friend — never sarcasm, irony, wordplay, or double meanings
     (they break literal comprehension and Easy Read).
   - When it fits naturally, weave ONE surprising/curious fact (a
     "¿Sabías que...?") into the clue in `question` — never forced,
     never at the cost of clarity, and never in `answer`.
   - `question`: 2-4 clue sentences ≤12 words each, one idea per
     sentence, everyday vocabulary, active voice, ending in a short
     closing question. Those are ceilings, not targets — prefer 2
     sentences over 4 and short words over long ones whenever the
     clue still lands; the shorter card that still teaches the one
     idea always beats the longer one that explains more.
     `answer`: 1-6 words, no sentence structure needed. Simple
     HTML only (`<mark>`, `<b>`, `<i>`, `<u>`, `<br>`) — never markdown.
   - Adapt depth to `level` (principiante/intermedio/avanzado).
     Don't number cards or repeat the topic name verbatim in every
     question. Repeating a concept on purpose (see step 7 below) is
     fine; padding with a card that adds zero new nuance, example,
     or angle is not.
   - Never use "discapacidad", "paciente", or clinical language —
     the content is about the topic, not about who's studying it.
   - If there's a `# Índice`: spread the cards across **every**
     point — none skipped, none invented that aren't in the list.
     Without one, pick the subtopics yourself.
   - **A classification gets one card per member.** When a card
     introduces a classification (by size, by sector, by geographical
     scope, by ownership of the capital…), that card is only the
     header: follow it with **one card per member** of the
     classification, in the order the temario lists them, each with
     its own criterion ("más de 250 trabajadores") and its own
     concrete example. A single card that enumerates four types
     teaches the student the NAME of the classification and nothing
     about its members — that was the gap in
     `fpb_sa_1_tecnicas-administrativas-basicas/tema-1-la-empresa/
     tipos-empresa-empresario.json` until October 2026.
   - Full reasoning: `doc/en/product.md` §5.
4. Write the deck directly: `decks/<salida>` (or
   `decks/<slug>.json` derived from `topic` if `salida` wasn't
   given — see `scripts/content/config-parser.js`'s `slugify()`), matching
   the schema in `doc/en/technical.md` §3: `{topic, level, idioma,
   tarjetas}`.
5. Add the entry to `decks/manifest.json` yourself: `{id, topic,
   level, amount, file, icon}` — `id` can just be the slug
   (readable, deterministic, no hashing needed). If the source was
   a `doc/curriculum/<idioma>/<etapa>/<course>/<subject>.md`
   file, also set `course` and `subject` (derived from the
   path, e.g. `primaria/3/lengua-castellana.md` →
   `course: "3º de Primaria"`,
   `subject: "Lengua Castellana"` — `doc/en/technical.md` §4)
   so the home screen groups it under that course instead of
   listing it as a one-off topic. Leave both unset for ad-hoc
   "modo simple" decks.
   If the subject itself is split into *topics* and each topic into
   *sections* (e.g. the itinerary module), set `topicGroup` to the
   topic's name and keep `topic` as the section's own name —
   **never** "Tema 1 · <sección>" in `topic`: the topic is its own
   navigation level, and prefixing every section title just
   repeats the same words on two levels. `scripts/checks/check.js` §8
   fails on that prefix and on a `topicGroup` reused under two
   subjects. Deck path and manifest `file` follow the same
   convention: `decks/<slug>/topic-<n>-<topic>/<seccion>.json`.
   If the topic is not signed off yet, mark **every** one of its deck
   entries with `"draft": true`: the topic's card then carries the
   "Borrador" badge — the same badge shape as "Próximamente" — and the
   topic has no self-assessment. The card still opens (a draft is there
   to be reviewed); only the badge and the dimmed icon say "not finished
   yet". `scripts/checks/check.js` §14 fails when a topic's entries disagree
   about the flag.
6. Tell the user what you generated and where, and that you've
   applied the review checklist yourself
   (`doc/es/guia-interna-crear-barajas.md` §4) — but if the topic
   is unfamiliar, technical, or high-stakes, say so and suggest a
   human double-check before the deck ships.
7. **Repetition reinforces, it isn't redundancy.** When a deck
   extends an existing topic/course (e.g. adding `literatura_3`
   next to an existing `literatura`/`literatura_2` for the same
   course), reuse that course's key concepts on purpose instead of
   hunting for never-touched trivia. Some cards can repeat an
   earlier question near-verbatim (pure repetition, for
   consolidation); others should restate the same idea through a
   new example, angle, or context (varied repetition, for multiple
   encoding). Don't chase novelty at the cost of dropping a
   concept the syllabus expects the learner to meet more than
   once. Full reasoning: `doc/en/product.md` §1.3.

   To know what's already been covered without re-reading every
   sibling deck's full JSON (this gets expensive as a series
   grows — `literatura` → `_2` → `_3` → `_4`…), keep a short log
   at `decks/concepts/<base-slug>.md`, where `base-slug` is the
   topic without its trailing `_2`/`_3`/… suffix (e.g.
   `eso_1_literatura` covers `eso_1_literatura.json` through
   `eso_1_literatura_4.json`). One line per concept: which deck(s) in
   the series already used it, and — for varied repeats — the
   angle/analogy/example already spent, so the next repeat is
   genuinely a new one, not another soap-bubble. Read that log
   first; only open a sibling deck's full JSON if the log doesn't
   say enough for a specific card. If the series has no log yet,
   build one now from the existing sibling decks (a one-time
   cost) before writing the new deck, so the *next* extension
   doesn't pay it again. After writing the new deck, update the
   log with what it added. This file is a workshop tool for you,
   not shipped content — it's never read by
   `index.html`/`app.js`/`sw.js` and needs no `VERSION` bump when
   it changes.
8. **Stick to the temario.** When a `doc/curriculum/**/*.md`
   file or the subject/course's real official curriculum exists,
   that is both the floor and the ceiling for what a deck (or a
   deck extending it) covers — don't drift into
   adjacent-but-unlisted topics just because they "read well."
   Full reasoning: `doc/en/product.md` §1.3.
8b. **Autoevaluación al final de un tema — opt-in.** Solo se crea para los
   temas cuyo material está subido y verificado. El tema se marca con
   `"selfTest": true` en sus entradas de `decks/manifest.json` y lleva su
   `autoevaluacion.json` en la misma carpeta, con 8-12 preguntas del temario
   de ese tema. Formato y reglas: `doc/es/tecnico.md` §4.3; diseño:
   `doc/es/producto.md` §1.4. `scripts/checks/check.js` §13 valida los tests declarados
   y avisa de los ficheros sueltos. No inventes autoevaluaciones de temas
   cuyo material no esté subido. **Un tema en borrador (`"draft": true`) no
   tiene autoevaluación**: ni `"selfTest": true` ni `autoevaluacion.json`
   (`scripts/checks/check.js` §14).
9. **Per-card image — always a thumbnail, on every card by
   default.** Every card in a deck should carry one `image` field
   with a photo/illustration as visual support (schema:
   `doc/en/technical.md` §3.1) — this is no longer an opt-in step
   the user has to request; generate images for every card of every
   new deck (and every new round of an existing deck) as part of
   step 3, not as an afterthought. The shipped image is **always a
   thumbnail of the source**, not the full-resolution original —
   the card renders it at maybe 300-400 px wide on a phone so
   anything above that is bytes spent for no visible quality, and
   the repo ships as Cloudflare Workers static assets with a ~25
   MB total budget that a single full-res image (1-10 MB) breaks
   on its own. To source one:
   `node scripts/content/buscar-imagen.js "<term>"` searches Openverse
   (free image bank, no signup) restricted to
   CC0/Public Domain/CC BY/CC BY-SA — never `-NC`/`-ND` — lists
   candidates with title/source/dimensions, and you pick the one
   that actually fits **from that text** (search is tag-based, not
   semantic, so retry with a more concrete or common term when
   results are empty or off-topic). **Never open the candidate
   image files to view them, not even the final pick** — the
   search result's title/source is the curated signal for fit;
   treating it as sufficient is the point, not a shortcut, since
   opening any image burns ~1000+ vision tokens for a check the
   title text already gives. If a shipped card ever turns out to
   have a mismatched image, that's caught by a human reader after
   the fact and reported per `CONTRIBUTING.md`, not by the agent
   re-verifying every image at authoring time. **Download the
   `thumb` URL the script prints, not the full-res `image` one** —
   same picture, a fraction of the size, plenty for a card, and
   cheaper to inspect if you ever do need to. If the Openverse
   thumbnail proxy 400s on that specific source host, **generate
   the thumbnail yourself instead of falling back to the full-res
   `image` URL** — the candidate's `source` field almost always
   points to Wikimedia Commons, and Wikimedia serves an official
   thumbnail of any file via
   `https://commons.wikimedia.org/w/index.php?title=Special:FilePath/<name>&width=800`
   (or the API equivalent
   `?action=query&prop=imageinfo&iiprop=url&iiurlwidth=800` on the
   `curid` page), which is the right tool for this exact case —
   same author, same license, just smaller. Only if neither
   Openverse's thumb nor the Wikimedia thumbnail works, abort and
   report the missing image — never use the full-res `image` URL
   as a default. **Size budget: the saved file in
   `assets/img/decks/<deck-slug>/<file>.<ext>` must end up under
   200 KB on disk** (≤1024 px on the long edge) —
   `scripts/checks/check.js` **fails the build over 200 KB**, a hard
   gate, not a soft aesthetic preference. Save it under
   `assets/img/decks/<deck-slug>/<file>.<ext>` and fill in all of
   `image`'s subfields, including the TASL attribution
   (`title`/`author`/`source`/`license`). When a request covers a
   whole deck, batch the JSON edits into as few read/write passes
   over the file as practical rather than one full round trip per
   card. Bump `sw.js` `VERSION` if you touched
   `tools/study/app.js` or `components.css` to add the rendering
   — the images themselves don't need a `FILES` entry (see the
   service-worker rule above; they're cached on first view like
   any deck JSON).

10. **Fuente de verdad FPB-SA1 (itinerario de empleabilidad y técnicas administrativas): sin curriculum oficial.** Para estas dos asignaturas — y solo estas — el temario oficial NO existe como `doc/curriculum/**/*.md` ni como documentación paralela: los temarios y los decks se elaboran a partir del contenido fotografiado en `D:/img_memofun/{itinerario-personal-empleabilidad|tecnicas_administrativas}/<tema>/` (páginas del libro de texto enviadas como fotos por WhatsApp y similares). Antes de crear, ampliar, o incluso transformar imágenes de una baraja de estas asignaturas, **verifica que existe `D:/img_memofun/<asignatura>/temaN/`** con su `MD` correspondiente en `doc/revision-<asignatura>/tema-NN.md`. Si esa carpeta no existe, el tema NO pertenece al temario real aunque haya una baraja huérfana o un entry en `decks/manifest.json` de un commit previo — en ese caso pregunta al usuario antes de tocar nada, no asumas que "el manifest lo autoriza". El agente no inventa temas para estas asignaturas: la cobertura viene dictada por lo que está fotografiado, no por el manifest.

🌐 Versión en español: [`../es/guia-interna-crear-barajas.md`](../es/guia-interna-crear-barajas.md)
