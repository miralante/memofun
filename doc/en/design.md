# Design — Memofun

> What the screens of Memofun are like and why. The principles are in [`spec.md`](spec.md); who the design is for
> and the 13 interface rules, in [`accessibility.md`](accessibility.md); what the app does, in
> [`product.md`](product.md).
>
> 🌐 **Other language:** [Español](../es/diseno.md)

<!-- suite:design:begin -->
## C. Common design of the suite

This block is the same in every app and is locked: it is changed in
`apptonomia/doc/templates/doc/en/design.md` and replicated.

### C.1 Every screen

1. **One main action per screen.** A single button stands out; the others are secondary.
2. **The button says what it does.** "See it in real life", not "Next". The screen it leads to keeps the
   promise.
3. **The same pieces, in the same order**: header, instruction, body, button bar and footer. Each piece has
   one shared definition; no app writes it again.
4. **All the content fits.** Nothing is cut off and there is no sideways scrolling at 320, 375, 768 and
   1280 px.
5. **The explanation comes before the practice**, above it on a phone. A screen explains or asks for an
   action, and it is clear which of the two it is.
6. **Nothing appears or disappears by surprise.** No carousels that move on their own and no windows that
   interrupt.

### C.2 Header, title and card

- The header and the footer are shared components. The header is compact to leave the room to the activity:
  brand, title, stars and gear.
- The language, the reading settings and the data deletion are in the gear drawer.
- The title of a page is the name of its card in the menu, and its icon is the icon of that card. The person
  sees the same thing before and after pressing.
- "Menu" and "Exit" always go one level up.

### C.3 Colour, type and size

- **Never a literal colour when there is a variable.** That is what makes the three themes work: light (the
  default), dark and high contrast. If the background changes with the theme, the text on it comes from a
  variable too.
- Each app has its **accent colour**, declared in its `brand.css`. The common look comes from the `--suite-*`
  variables.
- Two typefaces, served by the app itself: **Atkinson Hyperlegible** for reading and **Nunito** for titles. A
  third one is not added.
- The person can change the text size. No screen breaks at the largest size.

### C.4 Motion, sound and response

- One animation at a time, slow (300 ms or more), with no flashes. It is turned off with
  `prefers-reduced-motion`.
- Success, hint and mistake are told apart by shape, icon and text, as well as colour.
- Encouragement uses a warm colour, never an aggressive red.
- The celebration appears inside the page, does not cover it, has no clock and offers to go on or to leave.

### C.5 How it is checked

A screen that has not been opened in the browser is not checked. The code checks do not see an invisible
button.

1. Open the screen and go through it in the three themes and at 320, 375, 768 and 1280 px.
2. `npm run lint` and `npm run test:ui`.
3. From `apptonomia/`, `npm run test:contrast`.

The detail of the shared pieces is in `apptonomia/doc/en/shared-blocks.md`; the order of each kind of page,
in `apptonomia/doc/en/page-structure.md`; the navigation, in `apptonomia/doc/en/navigation-flow.md`.
<!-- suite:design:end -->

## 1. The card

- `answer` is the large title and `question` the small text under it. The image, if there is one, goes on the left.
- **Two signals for two things**: the comparison or example is in `<mark>`, with the same colour as the pill of
  `answer`; the **anchor** word, the one that brings back the term, is in `<u>`, underlined in the accent colour.
- The person moves on with arrows or buttons. "See the answer" works with Enter or Space, like any button.

## 2. Few screens

The main path has **three screens at most**: home, deck and card. Decks grouped by year and subject add an optional
level ([`technical.md`](technical.md) §4.1).

## 3. The self-assessment

A mistake is marked with blue and ✘, never with red; a right answer, with green and ✔. Both marks are inside the
question itself. The full behaviour is in [`product.md`](product.md) §1.4.

## 4. Size and type

The base text is 20 px and the default theme is the light one. Memofun's home page was the reference for the compact
header of the suite.
