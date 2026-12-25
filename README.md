# <img src="assets/img/logo.svg" alt="" height="40"> Memofun

> 🌐 **Other languages:** [Español](README.es.md)
>
> 🚀 **Try it live:** [memofun.apptonomia.uk](https://memofun.apptonomia.uk/)

[![GNU AGPL v3.0 License](https://img.shields.io/badge/license-AGPL--3.0-blue.svg)](LICENSE)
[![No dependencies](https://img.shields.io/badge/dependencies-none-success.svg)](#-features)
[![Static site](https://img.shields.io/badge/build-none-informational.svg)](#-features)
[![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8.svg)](manifest.json)
[![i18n](https://img.shields.io/badge/i18n-es%20%7C%20en-yellow.svg)](#-project-documentation-bilingual)
[![CI](https://img.shields.io/badge/CI-node%20scripts%2Fcheck.js-blue.svg)](.github/workflows/validate.yml)
[![Contributor Covenant](https://img.shields.io/badge/Contributor%20Covenant-2.1-4baaaa.svg)](CODE_OF_CONDUCT.md)

Memofun is a flashcard study app built around **meaningful learning**: every card
explains a concept through an everyday analogy, a concrete example or "why it matters",
never a dictionary definition. It has no build, no backend, no accounts and **no AI API
integration anywhere in the code**. Decks are written in advance and shipped as static
JSON, in Memofun's own format.

- 🌐 **App**: [memofun.apptonomia.uk](https://memofun.apptonomia.uk/)
- 📦 **Repository**: [github.com/miralante/memofun](https://github.com/miralante/memofun)
- 💻 **Run locally**: open `index.html` in a browser, or serve the folder with any
  static server (`npx serve .` / `python -m http.server 8080`).

---

## 📖 About

Memofun is a **flashcard study app for autonomous review**: the learner picks a card,
flips it, and listens to the answer on demand. Finishing a deck earns one ⭐, saved only
on the user's device. Decks are prepared by a support person (family or teacher). The
product definition is in [`doc/en/product.md`](doc/en/product.md) §1.

Memofun is part of the **Miralante** suite; see [🌐 The Miralante suite](#-the-miralante-suite--projects-in-the-suite) below.

---

## 🎯 Goals

- 🃏 **Lead every card with an analogy or a concrete example**, not with the term.
- 🪶 **Stay dependency-free and zero-build**: plain HTML, CSS and JavaScript.
- 🌐 **Stay bilingual**: Spanish is the source of truth, English keeps parity in the interface.
- 🔒 **Keep progress on the device**: stars live in `localStorage`.
- 📦 **Work offline** as a PWA.
- 🚫 **Ship no AI API integration**, at build time or at run time: see
  [`doc/en/product.md`](doc/en/product.md) §2.

Each goal is backed by a section of [`doc/en/spec.md`](doc/en/spec.md).

---

## 👥 Audience & roles

Memofun is designed for the **typical user profile** (usuario/persona tipo): anyone who wants to review a topic in short, self-contained cards, on their own device. The three roles are defined once, in [`doc/en/roles.md`](doc/en/roles.md). For this repository:

| Role | What they do here |
|---|---|
| 👤 **End user** | Opens the app and reviews the decks that are already prepared. |
| ❤️ **Support** | Asks the coding agent for a deck, reviews it, and publishes it. See [`CONTRIBUTING.md`](CONTRIBUTING.md). |
| 💻 **Build** | Maintains the code, reviews pull requests and deploys. Starts with [`doc/en/technical.md`](doc/en/technical.md). |

---

## ✨ Features

- 🗂️ **Deck grid** on the home screen; pick a deck and review it.
- 🔊 **Flashcard review**: tap to flip, arrows to move, audio on demand. No timer and no right/wrong grading.
- ♿ **Accessibility**: large buttons, high contrast, a legible typeface, keyboard navigation, reduced motion.
- 🌍 **Spanish and English** throughout the interface, and offline use once installed.

How the app is built: [`doc/en/technical.md`](doc/en/technical.md).

---

## 📚 Project documentation (bilingual)

Start from this index and open the document that answers your question.

| I want to… | Read |
|---|---|
| Learn the general principles of the suite | [`doc/en/spec.md`](doc/en/spec.md) |
| Understand what Memofun is and who it is for | [`doc/en/product.md`](doc/en/product.md) |
| See the design and the interface | [`doc/en/design.md`](doc/en/design.md) |
| Learn the accessibility rules and who the user is | [`doc/en/accessibility.md`](doc/en/accessibility.md) |
| Know who does what | [`doc/en/roles.md`](doc/en/roles.md) |
| See how the app is built | [`doc/en/technical.md`](doc/en/technical.md) |
| Create and publish a deck | [`doc/en/internal-creating-decks-guide.md`](doc/en/internal-creating-decks-guide.md) |
| Create a deck with a chat AI that has no repo access | [`doc/en/chat-ai-creating-decks-guide.md`](doc/en/chat-ai-creating-decks-guide.md) |
| Add or change a language | [`doc/en/i18n.md`](doc/en/i18n.md) |
| Know how it is deployed | [`CI-CD.md`](CI-CD.md) |
| Browse every document | [`doc/en/index.md`](doc/en/index.md) |

The Spanish version of every document is in `doc/es/` (index: [`doc/es/indice.md`](doc/es/indice.md)).

### 📄 Other repo documents

| Document | Audience |
|---|---|
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Anyone who wants to contribute |
| [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) | Contributor Covenant 2.1 |
| [`SECURITY.md`](SECURITY.md) | How to report a security issue privately |
| [`CLAUDE.md`](CLAUDE.md) | AI agents: operational workflow and approvals |
| Author a deck (maintainer entry point) | `config.md` |

---

## 🛠️ Adding or expanding content

To add a deck, ask the AI coding agent that works on this repository for it. The agent
writes the cards under the rules in [`CLAUDE.md`](CLAUDE.md), creates the JSON file and
adds it to `decks/manifest.json`. Review the content before publishing it. The full
process is in [`doc/en/internal-creating-decks-guide.md`](doc/en/internal-creating-decks-guide.md).

---

## ✅ Validating changes

```bash
node scripts/checks/check.js
```

No `npm install` is needed: the script uses only Node's standard library. If you change
a file cached by `sw.js`, also bump `VERSION` and run
`node scripts/checks/check-version-bump.js`. The full list of gates is in
[`CLAUDE.md`](CLAUDE.md).

---

## ☁️ Deploying

This project is a fully static site (HTML/CSS/JS, no build step needed to run it), so it ships directly to **[Cloudflare Workers (static assets)](https://developers.cloudflare.com/workers/static-assets/)** through its built-in GitHub integration. The HTTP security headers live in [`_headers`](_headers), and the project metadata in [`wrangler.toml`](wrangler.toml). See [`CI-CD.md`](CI-CD.md) for the full runbook (rebuild, rollback, custom domain, credential rotation).

---


## 🛡️ Security

This project is a fully client-side static site: no backend, no database, no telemetry, no third-party runtime. The threat model is essentially "what a hostile offline page could do to the same origin", which the browser already sandboxes. See [`SECURITY.md`](SECURITY.md) (or [`SECURITY.es.md`](SECURITY.es.md)) for how to report a suspected issue privately.

---


## 📄 License

GNU AGPL v3.0 — see [`LICENSE`](LICENSE).

The **deck content** (questions and answers) has its own licence, **CC BY-SA 4.0**, unless a deck says otherwise.

---

## 🤝 Contributing

Issues and pull requests are welcome. See [`CONTRIBUTING.md`](CONTRIBUTING.md) for the workflow (and [`CONTRIBUTING.es.md`](CONTRIBUTING.es.md) for the Spanish version). All participants are expected to follow [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).

---


## 🧹 Housekeeping

`node_modules` and build artifacts are git-ignored and never committed. To clear the local PWA cache during development, unregister the service worker from DevTools (`Application → Service workers → Unregister`) and clear site data.

---


## 🙏 Credits

Third-party material bundled with or loaded by this app is listed here.

Memofun's "no AI in the product" rule is inherited from Apptonomia's
[`spec.md`](../apptonomia/doc/en/spec.md). Deck content is written by the AI coding
agent that works on this repository, under the rules in [`CLAUDE.md`](CLAUDE.md) and the
tone and easy-read requirements in [`doc/en/product.md`](doc/en/product.md) §5. The
curriculum library in `doc/curriculum/` is built from the Spanish curricula of the
Comunidad de Madrid and the English National Curriculum (DfE), and the vocational
Entry Level and BTEC Level 2 routes.

---

## 🌐 The Miralante suite — projects in the suite

This app is one of **seven apps** in the **Miralante** suite. Apptonomia is the portal that introduces the suite; the apps are peers, each with its own repository.

| Project | What it is | Repository |
|---|---|---|
| **Apptonomia** *(portal — landing only, no app)* | Landing page that introduces the Miralante suite | [github.com/miralante/apptonomia](https://github.com/miralante/apptonomia) |
| [Calculia](https://calculia.apptonomia.uk/) | Math and logical reasoning | [github.com/miralante/calculia](https://github.com/miralante/calculia) |
| [Ludia](https://ludia.apptonomia.uk/) | Adapted games with rules, exercises and matches | [github.com/miralante/ludia](https://github.com/miralante/ludia) |
| **Memofun** *(this repo)* | Flashcards built around meaningful learning | [github.com/miralante/memofun](https://github.com/miralante/memofun) |
| [Okeymoney](https://okeymoney.apptonomia.uk/) | Personal finance and everyday autonomy | [github.com/miralante/okeymoney](https://github.com/miralante/okeymoney) |
| [Routime](https://routime.apptonomia.uk/) | Activities for routines and daily-life skills | [github.com/miralante/routime](https://github.com/miralante/routime) |
| [Sinonimia](https://sinonimia.apptonomia.uk/) | Easy-read dictionary | [github.com/miralante/sinonimia](https://github.com/miralante/sinonimia) |
| [Teclatlon](https://teclatlon.apptonomia.uk/) | Touch-typing with a physical keyboard | [github.com/miralante/teclatlon](https://github.com/miralante/teclatlon) |
