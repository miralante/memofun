# Product — Memofun

> What Memofun is, what it offers and what it does not do. The principles of the suite are in
> [`spec.md`](spec.md), and who it is for, in [`accessibility.md`](accessibility.md): here is only what belongs
> to Memofun.
>
> 🌐 **Other language:** [Español](../es/producto.md)

## 1. What Memofun is

Memofun is a **flashcard study app** built around **meaningful
learning**: every card presents a concept's everyday analogy, concrete
example, or "why it matters" as a clue, then asks the learner to
recall the concept itself — never a dictionary definition recited back
as the answer. The priority is never "explain a lot" — it's getting
the person to (a) understand one concrete idea, (b) recognize it in
another context, (c) recall it with little help. It is meant to let a
person with an intellectual disability review a topic
**autonomously**.

### 1.1 What it is and what it is not

**It is:**
- A tool for autonomous review between sessions or classes.
- A complement to work with a teacher or family member, who prepares
  the content ahead of time.
- An installable PWA, usable with no technical knowledge.

**It is not:**
- A chatbot or a tool with built-in generative AI. See §2.
- A clinical assessment system.
- A personal-data record.

### 1.2 Who it is for and who prepares the content

- **The user** reviews the decks already prepared, alone.
- **Support** (family, teacher) asks the project's AI agent to write each deck, from a topic or from
  `doc/curriculum/`, and reviews it before it is published.
- **Construction** maintains the code.

The detail of each role is in [`roles.md`](roles.md).

### 1.3 Reinforcement: repetition and fidelity to the syllabus

Meaningful learning (§1) isn't just "explain it well once." It's
shored up by two deliberate mechanisms in how decks are designed:

- **Repetition, both pure and with variation**: a key concept in a
  topic (a definition, a date, an author) can — and should — reappear
  across more than one card and more than one deck for the same
  topic/course. Sometimes literally (nearly the same question, to
  consolidate memory); sometimes varied (the same idea with a
  different example or angle, to build several connections to the
  same idea). This is not a design flaw or "redundant filler" — it's
  reinforcement through repetition, a real learning technique. Review
  (`internal-creating-decks-guide.md` §4) doesn't discard a card just for
  resembling another — it discards a card that repeats without adding
  any new nuance, example, or context.
- **Syllabus fidelity**: when a reference syllabus exists (a
  `doc/curriculum/**/*.md` file, a `# Índice` in a `config.md`, or
  the subject/course's official curriculum), decks stick to those
  exact points instead of drifting into adjacent topics that "sound
  nice" but aren't actually part of what's taught in that course.
  Sticking to the real syllabus is itself a way to shore up meaningful
  learning: the content matches what the learner actually needs to
  review.

See "Generating deck content" in `CLAUDE.md` for how this applies when
writing or extending a deck.

### 1.4 Self-assessment at the end of each topic

Every topic of a subject that is split into topics (the `topicGroup` in
`decks/manifest.json`) ends with a **self-assessment test**. It lets the
learner check, without pressure and without a grade, whether they have
kept the essentials of the topic before moving on.

- **Required**: no topic with decks is complete without its
  self-assessment. `scripts/checks/check.js` fails if it is missing.
- **From the same syllabus**: questions come only from that topic's
  content (the photographed source or its `doc/revision-*/`), never
  from neighbouring topics (§1.3).
- **Easy read**: the same rules as §4 — short sentences, one idea per
  sentence, everyday vocabulary.
- **No penalty**: the result never blocks a topic or erases progress
  (§3).
- **Varied formats**: single choice, true/false, fill in the gap,
  matching pairs and classifying into categories, instead of a
  multiple-choice-only test.
- **Visible, partial correction**: when the learner checks, each mistake
  is marked in a colour that is **not red** (the focus blue in this
  theme) as well as with a symbol and the text "Review", so it can be
  found at a glance. Right answers show in green and are locked.
- **Marking inside the question**: when the answer is wrong, the chosen
  option and the right one are coloured **in the question itself** (the
  chosen one in blue with ✘, the right one in green with ✔), so both can be
  compared without reading the note underneath. In the field questions (fill
  in the gap, matching pairs) the field is outlined and the right answer is
  written next to it.
- **Two exits after checking**: "Fix only the mistakes" reopens only the
  missed questions and keeps the right ones locked; "Try again" starts
  the full test over. Every new self-assessment must have both. When a
  missed question is reopened **the answer is hidden** (the green ✔ and the
  text with the solution): only the ✘ on what the learner picked stays, so it
  has to be done again instead of copied.
- **Typed-text comparison**: a typed answer is compared without accents,
  without capital letters and without spaces (the "raw" string). "Físico",
  "fisico" and " F ís ico " are the same answer. Dropdown and choice
  answers are compared exactly.

The file format (`autoevaluacion.json`) is in `technical.md` §4.3.

## 2. No generative AI in the product

**Memofun ships no chatbot, no live content generation, and no
integration with any AI API — anywhere in the code.** Deck content is
written directly by the AI coding agent (Claude Code or similar) that
builds and maintains this repository, as part of the support/build
role (see `roles.md`) — never live, never from the studying person's
browser. Why:

- **Determinism and accessibility**: a person with an intellectual
  disability needs a predictable interface; generative AI invoked live
  isn't one (different answers each time, risk of unreviewed content).
- **No cost, no account, no API key — not even in the repo**: the
  project handles no API key anywhere. Asking the student for one (or
  needing one to deploy the site) contradicts "free, frictionless, no
  technical barriers".
- **Reviewed before publishing**: everything that lands in `decks/` is
  reviewed (by whoever asked for it, or by the agent that wrote it)
  before it's added to `decks/manifest.json` — see
  `internal-creating-decks-guide.md` §4.

This decision has evolved twice, always in the same direction — less
AI surface in the product, not more:

1. An early version had a form where the end user pasted their own
   Gemini API key into the browser. It was removed to align the
   project with the rest of the family (Apptonomia, Calculia,
   Okeymoney, Sinonimia, Teclatlon), which share the "no generative AI
   in the product" rule.
2. A later version had `scripts/generate.js`, an offline build tool
   that *did* call the Gemini REST API (with a developer's key, never
   the user's). That was removed too: content is now written directly
   by the AI agent working in this repository, with no call to any
   external API anywhere in the project — see "Generating deck
   content" in `CLAUDE.md`.

## 3. The review

- Cards always come **in the order of the deck**: that order is the learning sequence. There is no random or reverse
  button.
- Cards are not marked one by one. The person can go round as many times as they like.
- One complete pass earns a star. Each deck gives its star once per session.
- Stars live **only in the study session** (`sessionStorage`). A new visit starts at 0: there is no permanent score to
  use as an excuse for not coming back.

## 4. Easy read on a card

On top of [`accessibility.md`](accessibility.md) §2:

- **`question` is the clue**: 2 to 4 sentences of 12 words at most, and a short final question. **`answer` is the
  concept**: 1 to 6 words, not a sentence.
- **Only one new concept per card**, anchored in an everyday image before it is named. Never a comparison between two
  abstract ideas the person does not know yet.
- A topic with many names in a row, such as literary movements, needs more and smaller cards, not squeezed ones.
- The detail per level (`principiante`, `intermedio`, `avanzado`) is in
  [`internal-creating-decks-guide.md`](internal-creating-decks-guide.md) §8.

## 5. Fun tone and curious facts

Learning should feel like a treat, not an obligation. Every card is
written like someone sharing something interesting with a friend, not
like a manual:

- **Warm tone, with a bit of wit**: charming comparisons, picturesque
  detail, gentle humor. Never sarcasm, irony, wordplay, or double
  meanings — those clash with Easy Read (§4): a literal reader needs
  the text to mean exactly what it says.
- **Curious facts**: whenever it fits naturally with the topic, the
  clue in `question` weaves in a surprising or picturesque "did you
  know?" to better anchor the meaningful learning and make it
  memorable. Never forced when the topic doesn't lend itself to one,
  never at the cost of clarity, and never in `answer`.
- This applies when the content is written (a mandatory rule for the
  AI agent — see "Generating deck content" in `CLAUDE.md`) and during
  review before publishing: a flat, exam-like card gets rewritten, not
  published as-is.

## 6. Rewards and what is saved

The policy is the one in [`spec.md`](spec.md) §2.6. What belongs to Memofun:

- **Stars**: one per deck reviewed, only during the session (§3).
- **Achievements**: *First star* (1 star), *Ten stars* (10), *One more time* (a deck reviewed again), *Ten decks* (10
  different ones), *Big deck* (20 cards or more) and *Whole subject* (every deck of a subject).
- **Notice**: once only, on the end screen of the deck that earns it. Those that come from earlier progress are saved
  silently when the home page opens.
- **Progress line**: "You have X stars · Next: Y stars". Y is the next multiple of 5.
- **On the device** the finished decks (`completado`) and the achievements with their date (`memofun:achievements`) are
  saved. They are deleted together.

## 7. Simplicity for the person who studies

- Studying needs no technical knowledge, account, key or installation.
- **The end screen of a deck has no exit button.** The back link of the header leads to the screen the person came
  from: the topic, if the deck was opened from one, or home. They stay where they were and decide what to study next.
- **The card of a deck does not say how many cards it has.** A number only turns the deck into a figure to judge.
  Instead, it invites the person to practise it. Whoever prepares it does know the size: 8 to 15 cards per session
  (`amount`, in `decks/manifest.json`).
- There is no voice: everything is read and seen.

## 8. What is in each place

| Place | Who for | What it allows |
|---|---|---|
| `index.html` | User | Choosing a deck already prepared |
| `tools/study/` | User | Reviewing the deck, card by card |
| `tools/autoevaluacion/` | User | Taking the test of a topic (§1.4) |
| Gear drawer | Everyone | Text size, theme, language and deleting the progress |
| `importar/` | Support | Reviewing a deck of their own in `.json` without publishing it |
| The project's AI agent | Support and construction | Writing a new deck to be reviewed before publishing |

## 9. What Memofun does not do

On top of the common limits ([`spec.md`](spec.md) §2):

| No | Why |
|---|---|
| Asking the person who studies for an API key | The content is already written and reviewed (§2) |
| Marking each card "right" or "wrong" | The review is free (§3) |
| Clinical assessment | It is a study tool |
| Showing the number of cards of a deck | It does not help to decide whether to start (§7) |

## 10. When a change is right

On top of [`spec.md`](spec.md) §4: new cards give a meaningful clue, ask for a short concept and meet §4 and §5.
