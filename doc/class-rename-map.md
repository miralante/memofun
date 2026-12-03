# Class-name rename map (Spanish → English)

Technical identifiers (HTML and CSS class names, JS selectors) are English,
per the suite rule in `CLAUDE.md` §B.2. This file lists the Spanish names
that were renamed in the last pass.

- The bulk rename landed in commit `a13ed05`.
- This file covers the **residual** pass: the `about/` and `legal/` pages,
  their stylesheets, and one selector list in `scripts/browser/ui-smoke.js`.

| Spanish (old)      | English (new)      | Where it applies                          |
|--------------------|--------------------|-------------------------------------------|
| `indice`           | `index`            | `nav` table of contents (about, legal)    |
| `nota-cifras`      | `figures-note`     | about: note under the areas grid          |
| `pie-about`        | `page-footer`      | about: page footer                        |
| `volver-portada`   | `back-home`        | about: link back to the home page         |
| `aviso-ruta`       | `route-notice`     | about, legal: route notice in intro       |
| `principio`        | `principle`        | about: one principle card                 |
| `principios-grid`  | `principles-grid`  | about: grid of principle cards            |
| `area-cifra`       | `area-figure`      | about: figure line inside an area card    |
| `lista`            | `list`             | about, legal: own list styling            |
| `pasos`            | `steps`            | about, legal: "how to use" steps          |
| `tarjeta`          | `card`             | `scripts/browser/ui-smoke.js`: start-button selector (okeymoney) |
| `activo`           | `active`           | `scripts/browser/ui-smoke.js`: lit pad class (ecos recorder) |
| `seleccionado`     | `selected`         | `scripts/browser/ui-smoke.js`: language-active regex |

The `tarjeta`, `activo` and `seleccionado` rows apply only to
`scripts/browser/ui-smoke.js`, which drives several sibling apps from one file.
