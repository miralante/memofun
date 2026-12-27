# tecnico.md — Arquitectura

El alcance, la audiencia y las reglas de producto están en
[`spec.md`](spec.md). Este documento es la fuente canónica de las decisiones
técnicas y de implementación.

## 1. Visión general

Sitio 100% estático, **vanilla HTML/CSS/JS puro** (sin build, sin
framework, sin dependencias de terceros, sin backend, sin ninguna
integración con ninguna API de IA en el código), desplegado como
Cloudflare Worker de assets estáticos. Las piezas que no son del sitio
público son las utilidades de `scripts/` (Node.js, offline, sin
ningún paquete npm): validan y dan forma al contenido, pero no lo
generan — eso lo hace el agente de IA de programación directamente
(ver §8).

```
memofun/
├── index.html            rejilla de barajas (inicio, persona usuaria)
├── app.js  ·  strings.es.js  ·  strings.en.js
├── manifest.json  ·  sw.js  ·  offline.html  ·  404.html
├── assets/
│   ├── css/  tokens.css · base.css · components.css
│   ├── js/   utils.js · i18n.js · tts.js · storage.js · feedback.js · deck-loader.js
│   ├── fonts/ Atkinson Hyperlegible + Nunito (.woff2)
│   └── img/decks/<slug>/ imágenes opcionales por tarjeta (ver §3.1), empaquetadas, no enlazadas
├── tools/study/          pantalla de repaso (flip-card)
├── decks/                manifest.json + *.json de barajas publicadas y revisadas
│   └── concepts/         registros de "qué ya está cubierto" por serie (solo agente, ver §8)
├── legal/                protección de datos
├── scripts/              config-parser.js · check.js · check-version-bump.js ·
│                         buscar-imagen.js (Node, offline salvo este último, ver §3.1)
├── config.md             ejemplo de config de contenido (ver §8)
└── doc/
    ├── es/ · en/         esta documentación
    └── curriculum/es/    biblioteca de índices curriculares Primaria→FP GM (ver README propio)
                          curriculum/en/ es una carpeta paralela vacía,
                          reservada para la misma biblioteca en otro
                          idioma
```

## 2. Módulos compartidos (`assets/js/`)

Namespace único `window.App`, cargados en este orden en cada página:
`utils.js` → `i18n.js` → `tts.js` → `storage.js` → `feedback.js` →
`deck-loader.js` → `strings.<locale>.js` de la página → `app.js` de la
página.

- **`App.utils`**: `$`, `$$`, `reducedMotion()`, `uid()`, `escapeHtml()`, `downloadBlob()`, `registerServiceWorker(path)` — registra el SW y, solo si es una actualización real (no la primera instalación), recarga la página en cuanto la versión nueva toma el control, en vez de dejar la pestaña abierta desactualizada en silencio hasta que alguien piense en forzar una recarga.
- **`App.i18n`**: `t(key)`, `pick(key)` (frase aleatoria de un array, para feedback), `register(dict, locale)`, `setLocale(locale)`, `apply(root)` (aplica `data-i18n`/`data-i18n-aria`/`data-i18n-meta`).
- **`App.tts`**: `speak(texto, [onEnd])` — Web Speech API, solo bajo demanda.
- **`App.storage`**: `get/set/remove/clearAll(key)` sobre `localStorage`, prefijo `memofun:`; `completeDeck(id)` para el contrato de progreso (`producto.md` §6).
- **`App.feedback`**: `success(zone)`, `encourage(zone)`, `celebrate(mensaje, after)` — Web Audio, sin archivos de sonido.
- **`App.decks`**: `readFile(file)` / `readUrl(url)` → `Promise<{tema, nivel, idioma, tarjetas}>`. Lee el JSON directamente con `fetch`/`File.text()` — sin ZIP, sin SQLite/WASM, sin ninguna librería externa.

## 3. Formato de una baraja

Memofun usa su **propio formato**, no el `.apkg` de Anki: un archivo
JSON plano.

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

`question` lleva la pista — la analogía cotidiana, el ejemplo práctico
o el "por qué importa" — cerrada con una pregunta corta que pide
nombrar o identificar el concepto; `answer` es SOLO ese
concepto/término, corto (1-6 palabras), envuelto en `<mark></mark>`
(ver las reglas de contenido en §8 y en `CLAUDE.md`). La pantalla de
estudio muestra `answer` como título grande y `question` como texto
pequeño debajo (imagen, si la hay, a la izquierda —
`tools/study/app.js`), así que la propia analogía/ejemplo de
`question` también va envuelta en un `<mark></mark>` (no toda la
pista, no la pregunta final) para llevar el mismo color de resaltado.

La palabra **ancla** —la que devuelve el término, raíz o sinónimo
cercano (ver `guia-crear-elementos.md` §2.3)— va en `question`
envuelta en `<u></u>`, y sale subrayada en el color de acento. Es una
señal distinta de la píldora de `<mark>`: la píldora marca la
analogía (la imagen) y el subrayado marca el ancla (la palabra). El
ancla va en el texto del anverso, no dentro de la analogía.

HTML simple únicamente (`<mark>`, `<b>`, `<i>`, `<u>`, `<br>`), sin atributos;
el cargador de barajas muestra cualquier otra etiqueta como texto.
`App.decks` normaliza cualquier archivo con esta forma; un archivo sin
`cards` (array) se rechaza.

### 3.1 Imagen opcional por tarjeta (`image`)

Una tarjeta puede llevar una foto/ilustración opcional como apoyo
visual a la explicación:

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

- `file`: ruta relativa a la raíz del sitio, dentro del propio
  repositorio en `assets/img/decks/<slug-de-la-baraja>/<archivo>.jpg`
  — **nunca** un enlace directo a un servicio externo. Las imágenes se
  descargan una vez, en el momento de preparar el contenido, y se
  publican como cualquier otro recurso estático: el sitio sigue sin
  hacer ninguna llamada externa en tiempo de ejecución (`producto.md`
  §2) y la imagen sigue funcionando sin conexión en cuanto se cachea
  (el manejador `fetch` genérico de `sw.js` la cachea en la primera
  visita, igual que el JSON de la baraja — no hace falta añadirla a
  `FILES`).
- `alt`: descripción llana de lo que la imagen muestra de verdad, en
  el idioma de la baraja — texto de accesibilidad, no un resumen de la
  tarjeta.
- `title` / `author` / `source` / `license`: atribución de la obra
  original (Título/Autor/Fuente/Licencia, el convenio "TASL" de
  Creative Commons), que se muestra como pie de foto pequeño bajo la
  imagen. `license` debe ser una licencia que permita uso comercial y
  modificación sin restricciones extra — CC0, Dominio público, CC BY o
  CC BY-SA. Nunca una licencia `-NC` (no comercial) o `-ND` (sin
  obra derivada): `scripts/checks/check.js` rechaza ambas.
- Los cinco campos son obligatorios cuando `image` está presente; una
  tarjeta sin `image` se ve exactamente igual que antes (la imagen es
  opcional, por tarjeta, no por baraja).
- **Las imágenes son siempre miniaturas. El archivo publicado TIENE que
  ser una miniatura de la fuente, no la imagen a resolución completa.**
  El repo se publica como static assets de Cloudflare Workers con un
  límite duro de 25 MiB por fichero publicado, no por el sitio completo.
  Una sola imagen a resolución completa de Openverse (suele ocupar 1-10 MB)
  desperdicia ese presupuesto por fichero, y encima es mucho más grande de lo que
  necesita una tarjeta — la tarjeta la renderiza a unos 300-400 px
  de ancho en el móvil, así que cualquier cosa por encima de eso son
  bytes gastados sin ganancia visible. El archivo publicado en
  `assets/img/decks/<slug-de-la-baraja>/<archivo>.<ext>` TIENE que
  ser, por tanto, una miniatura (≤1024 px en el lado largo) y TIENE
  que quedar por debajo de 200 KB en disco tras la descarga —
  `scripts/checks/check.js` falla en seco por encima de 200 KB, un límite
  duro (no una preferencia estética blanda): un archivo tan grande ya
  es en sí mismo la prueba de que no es una miniatura de verdad, y
  varios así juntos aumentan el tamaño del despliegue.

**Los ficheros de baraja son los shards de datos de Memofun.** La aplicación
carga por separado `decks/<slug>.json`, por lo que el diseño actual de un
fichero por baraja ya es la división correcta. Si una baraja se acerca a
20 MiB, divide sus tarjetas en otra baraja JSON y añade una entrada nueva a
`decks/manifest.json` antes de llegar a 25 MiB. No unas todas las barajas en
un único paquete de datos.
  Orden de adquisición: (a) la URL
  `thumb` de Openverse desde `buscar-imagen.js`, que ya entra en ese
  rango (JPEGs de decenas de KB); (b) si esa URL falla con un 400,
  genera la miniatura tú mismo en vez de caer al fallback `image` a
  resolución completa — el campo `source` de la candidata de
  Openverse casi siempre apunta a Wikimedia Commons, y Wikimedia
  sirve una miniatura oficial de cualquier archivo vía
  `https://commons.wikimedia.org/w/index.php?title=Special:FilePath/<nombre>&width=800`
  (o su equivalente por API `?action=query&prop=imageinfo&iiprop=url&iiurlwidth=800`
  sobre la página con ese `curid`), que es la misma foto a tamaño
  controlado y la herramienta correcta para este caso concreto —
  mismo autor, misma licencia, sólo más pequeña; (c) sólo si ni (a)
  ni (b) funcionan, aborta y reporta la imagen que falta — nunca
  recurras a la URL `image` a resolución completa como opción por
  defecto. `scripts/checks/check.js` enforce el presupuesto, así que esta
  regla no puede colarse en silencio.
- Cómo buscarla: `node scripts/content/buscar-imagen.js "<término>"` busca en
  Openverse (openverse.org, sin necesidad de clave) restringido a esas
  mismas licencias seguras y lista candidatas — título, fuente, y una
  URL `thumb` y otra `image` de tamaño completo — para que una persona
  (o el agente) las revise y elija; no descarga ni elige nada
  automáticamente. La imagen publicada TIENE que venir de la URL
  `thumb`: es la misma foto a una fracción del tamaño, ya dentro del
  presupuesto de 200 KB. Si el proxy de miniaturas de Openverse falla
  con un 400 en algún origen concreto, genera la miniatura desde la
  fuente en lugar de caer al fallback `image` a resolución completa —
  ver el bullet de presupuesto de tamaño de arriba para el fallback
  `Special:FilePath` de Wikimedia. Elige a partir del texto
  (título/fuente) que imprime el script y trátalo como ya curado —
  nunca abras un archivo candidato para verlo, ni siquiera la elección
  final, eso gasta tokens de visión por un chequeo que el texto ya
  resuelve. Una imagen desajustada que se cuele la detecta después
  una persona leyendo la baraja y se reporta según
  `CONTRIBUTING.es.md`. Ver `guia-interna-crear-barajas.md` §3.1.

## 4. `decks/manifest.json`

Array de objetos:

```json
{ "id": "docker", "topic": "Docker y Contenedores", "level": "intermedio",
  "amount": 10, "file": "docker_memofun.json", "icon": "🐳" }
```

`id` se usa como clave en `localStorage` (`progreso.completado[id]`) —
puede ser simplemente el slug del archivo (legible, determinista, sin
necesidad de generar un hash). Quien escribe la baraja (el agente de
IA) añade esta entrada a mano tras revisar el contenido.

**`course` / `subject` (opcionales)** — cadenas de texto libre (en
el mismo idioma que el contenido de la baraja, sin exigencia de
paridad ES/EN, igual que `topic`), por ejemplo:

```json
{ "id": "primaria-3-matematicas", "topic": "Matemáticas - 3º de Primaria",
  "level": "principiante", "course": "3º de Primaria", "subject": "Matemáticas",
  "amount": 12, "file": "primaria_3_matematicas.json", "icon": "🔢" }
```

Si están presentes, la pantalla de inicio (`app.js`) agrupa las
barajas en curso → asignatura en vez de una rejilla plana — ver §4.1.
Al generar una baraja desde un archivo
`doc/curriculum/<idioma>/<etapa>/<curso>/<asignatura>.md`, deriva ambos campos
de la ruta/frontmatter (p. ej. `primaria/3/lengua-castellana.md` →
`curso: "3º de Primaria"`, `asignatura: "Lengua Castellana"`); déjalos sin
definir en barajas sueltas de "modo simple" sin curso propio — caen en
una sección plana de "otros topics", igual que antes de que existiera
este campo.

**`topicGroup` (opcional)** — un tercer nivel, para las asignaturas cuyo
temario son varios *topics* y cada tema varias *secciones* (por ejemplo
el módulo "Itinerario Personal para la Empleabilidad" de 1º de FPB,
donde el "Tema 1 · Seguridad y salud en el trabajo" son cinco
secciones). Cadena de texto libre con las mismas reglas de idioma que
`course`/`subject`:

```json
{ "id": "fpb-sa-1-ipe-t1-seguridad-salud-4", "topic": "Riesgos ergonómicos y carga de trabajo",
  "level": "principiante", "course": "1º de FP Básica Servicios Administrativos",
  "subject": "Itinerario Personal para la Empleabilidad",
  "topicGroup": "Tema 1 · Seguridad y salud en el trabajo",
  "amount": 16, "file": "fpb_sa_1_itinerario-personal-empleabilidad/tema-1-seguridad-y-salud/carga-de-trabajo-y-ergonomia.json",
  "icon": "📦" }
```

En ese caso `topic` es **solo el nombre de la sección**, sin repetir el
"Tema N · " delante: el tema es su propio nivel, no un prefijo pegado
a cada título (si no, las mismas palabras aparecen dos veces y en dos
niveles). La regla 8 de `check.js` falla si un `topic` que declara
`topicGroup` conserva ese prefijo, y también si un mismo `topicGroup`
aparece bajo dos asignaturas distintas. La ruta del fichero sigue la
misma convención: `decks/<slug>/tema-<n>-<tema>/<seccion>.json`.

**`draft` (opcional)** — marca un tema como **borrador**: el profesor
todavía no lo ha dado por bueno, así que no está publicado. Se declara
en **todas** las entradas de baraja del tema (`scripts/checks/check.js` regla 14
falla si unas entradas lo declaran y otras no):

```json
{ "id": "fpb-sa-1-ipe-t3-concepto", "topic": "Concepto de primeros auxilios",
  "level": "principiante", "course": "1º de FP Básica Servicios Administrativos",
  "subject": "Itinerario Personal para la Empleabilidad",
  "topicGroup": "Tema 3 · Técnicas básicas de primeros auxilios",
  "draft": true,
  "amount": 10, "file": "fpb_sa_1_itinerario-personal-empleabilidad/tema-3-tecnicas-basicas-primeros-auxilios/concepto-de-primeros-auxilios.json",
  "icon": "🚑" }
```

En la pantalla de inicio, la tarjeta del tema en borrador **se abre igual
que las demás** —un borrador existe para poder revisarlo— pero lleva la
insignia **"Borrador"**, exactamente con la misma forma que la insignia
"Próximamente" de los cursos y asignaturas sin publicar (misma clase CSS,
`.deck-soon-badge`). Lo único que se atenúa es el icono; el título y el
resto de la tarjeta conservan su aspecto y su contraste, porque la tarjeta
sigue siendo un enlace con su hover.

La insignia es el mensaje: una tarjeta que pareciera cerrada pero se
abriera sería confusa, y una que pareciera terminada sin decirlo
escondería que el contenido no está terminado.

Un tema en borrador **no tiene autoevaluación**: no declara `"selfTest": true`
ni deja un `autoevaluacion.json` en su carpeta (la regla 13 de `check.js`
avisa del fichero suelto y la regla 14 del `selfTest` en un borrador). Para
publicar un tema: quita el `"draft": true` de sus entradas, añade
`"selfTest": true` a una de ellas y crea su `autoevaluacion.json` (§4.3).

### 4.1 Navegación de la pantalla de inicio (cursos/asignaturas/topics)

Todo se controla con los parámetros `?curso=&asignatura=&topicGroup=` en
`index.html` — sin router ni framework, solo enlaces `<a href>`
normales, así que atrás/adelante y los marcadores funcionan gratis:

- Sin parámetro `course`: tarjetas de curso (una por cada `course` único
  entre las barajas), más una rejilla plana de "otros topics" para las
  barajas sin `course`. Si ninguna baraja tiene `course`, esto se reduce
  exactamente a la rejilla plana original (no aparece ningún nivel de
  curso).
- Con `course`: tarjetas de asignatura de ese curso, más un botón para
  "fijar como mi curso" (`localStorage` `memofun:prefs.cursoFijado`).
  Una asignatura con una sola baraja enlaza directamente a ella; con
  más de una, primero muestra una rejilla pequeña de barajas — o, si
  sus barajas declaran `topicGroup`, una tarjeta por tema.
- Con `course` y `subject`: qué hay dentro de la asignatura. Con
  `topicGroup`, una tarjeta por tema; sin él, la rejilla de barajas.
- Con `topicGroup` también: las secciones del tema, cada una con su
  propio nombre. La pantalla de estudio repite el nombre del tema bajo
  el título de la sección (`topicGroup` viaja en la URL) y su botón
  "volver" regresa a este nivel.
- Curso fijado: aparece una tarjeta de "acceso rápido" al principio
  del nivel de cursos, que enlaza directamente a las asignaturas de
  ese curso.
- Tarjeta de curso: icono, nombre y **cuántas asignaturas tiene**
  ("5 asignaturas"). Nada más: el avance del curso (cuántas barajas
  están ya completadas) **no** se enseña en la rejilla. Ese dato
  contestaba una pregunta que la rejilla no plantea —la rejilla es
  para elegir dónde estudiar— y empujaba a mirar un contador de
  progreso antes de haber empezado. El avance vive donde corresponde:
  en el sello ⭐ de cada baraja ya repasada y en el progreso de la
  asignatura, no en la lista de cursos.
- Tarjeta de baraja: icono, nombre de la baraja y **una invitación a
  practicarla** (`home.deckInvite`, clase `.deck-cta`). **No lleva el
  número de tarjetas**: `deck.amount` se sigue guardando en
  `decks/manifest.json` como contrato de contenido (las 8–15 tarjetas
  por sesión de `contenidos.md`), pero la pantalla de inicio no lo
  enseña. Es la misma regla que en las tarjetas de tema y asignatura:
  un número por nivel, y en el nivel de baraja ningún número.
- **Asignaturas declaradas por curso** (`COURSE_SUBJECTS` en `app.js`): el
  manifest solo conoce las asignaturas que ya tienen barajas, así que un
  curso enseñaría un programa incompleto — el usuario ni siquiera vería
  que Lengua Castellana, Ciencias Sociales o Ciencias Naturales forman
  parte del curso. `COURSE_SUBJECTS` declara la lista completa de
  asignaturas de un curso y su orden; una asignatura declarada que aún no
  tiene baraja **igual aparece**, con la insignia "Próximamente" y sin
  enlace (detrás no hay nada que abrir, tampoco en el espejo `/dev/`).
  Una asignatura que llega al manifest y no está declarada se sigue
  enseñando, al final y en el orden del manifest: añadir una baraja
  nunca puede hacer desaparecer una asignatura de su curso.
- **Temas en borrador** (`"draft": true` en las entradas de sus barajas):
  un tema que el profesor todavía no ha dado por bueno se abre igual que
  los demás —un borrador está para poder revisarlo— pero su tarjeta lleva
  la insignia **"Borrador"**, con la misma forma que la insignia
  "Próximamente" (misma clase CSS). Los temas publicados no llevan
  insignia.

Esto añade niveles al flujo descrito en la regla 10 de §5 **solo**
para las barajas que usan `course`/`subject` (y `topicGroup`) — las
barajas planas no se ven afectadas.

### 4.2 Versión en inglés (en) — temario con invitación a participar

Cuando `App.i18n.locale() === 'en'`, la pantalla de inicio **no
lee `decks/manifest.json` en absoluto**. Hoy todas las barajas
publicadas son contenido en español (el contenido de las barajas
no entra en la paridad i18n, ver `CLAUDE.md`); mostrar la rejilla
de barajas en español a una visita en inglés sería un callejón
sin salida silencioso. En su lugar, `app.js` renderiza un temario
en inglés hardcodeado (`EN_CURRICULUM` en `app.js`) que refleja
`doc/curriculum/en/`:

- **Nivel superior** — una tarjeta por etapa (`Key Stage 1` … `Key
  Stage 4`, `Entry Level Business`, `BTEC Business L2`), cada una
  enlazando a sus asignaturas vía `?en=1&curso=<etapa>`.
- **Nivel de asignatura** — una *tarjeta de invitación* por
  asignatura (`English Literature`, `Science`, `History`,
  `Geography`, etc.). La tarjeta **no** es un enlace a baraja:
  muestra la asignatura, el mensaje "Aún no hay baraja — sé el
  primero en aportar", y un botón que abre
  [`guia-interna-crear-barajas.md`](./guia-interna-crear-barajas.md)
  en GitHub, para que la visita caiga de lleno en el flujo que
  convierte un temario en baraja.

Los datos viven en `app.js` (no en el manifest) a propósito —
añadir al `manifest.json` forzaría a que existiera un
`decks/<slug>.json` real (la regla 8 de `check.js` falla si no), y
estas asignaturas aún no tienen barajas. `EN_CURRICULUM` es un
artefacto de taller, no un catálogo de barajas rastreado:
mantenlo en sincronía con `doc/curriculum/en/` por higiene de
autoría, igual que se hace con los logs de conceptos en español
(`decks/concepts/<base-slug>.md`).

El parámetro `?en=1` es obligatorio para la navegación EN, así
una visita que edita a mano una URL de baraja en español no puede
acabar en el flujo EN por accidente, ni al revés. Volver al UI
locale `es` (`localStorage 'memofun:locale'`) devuelve al flujo
del manifest sin más estado que resetear.

Cuando se publique la primera baraja real en inglés, la regla para
promocionar una asignatura de "tarjeta de invitación" a "tarjeta
de baraja" es la misma que para cualquier baraja en español
(`§4`): añadir el fichero `decks/<slug>.json`, añadir la entrada
correspondiente en `decks/manifest.json` con `course`/`subject`
coincidiendo con la etapa y la asignatura de `EN_CURRICULUM`, y la
pantalla EN la mostrará automáticamente (el render EN sigue
bifurcando por locale; cuando exista una entrada de manifest para
una asignatura el camino EN puede optar por cambiar la tarjeta de
invitación por el enlace a la baraja real — ver
`renderEnSubjectLevel` en `app.js`).

### 4.3 Autoevaluación de cada tema (`autoevaluacion.json`)

Cada tema con `topicGroup` tiene, en la misma carpeta que sus barajas,
un fichero `autoevaluacion.json` que cierra el tema (ver `producto.md` §1.4).
No está en `manifest.json`: no es una baraja, es un test. La única
excepción es un tema **en borrador** (`"draft": true`): un borrador no
está publicado y, por tanto, no tiene autoevaluación.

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

`topicGroup`, `course` y `subject` llevan exactamente los mismos valores
que las barajas del tema en `manifest.json` (el prefijo "Tema N · " sí
va aquí, como en el manifest).

Tipos de pregunta (`type`):

| `type` | Campos | Respuesta |
|---|---|---|
| `seleccion` | `options` `{letra: texto}` | `answer`: la letra correcta |
| `vf` | `statements` `[{texto, respuesta}]` | `answer` de cada una: `"V"` o `"F"` |
| `completar` | `gaps` `[{texto, respuesta}]` (el hueco va como `___`), `bank` opcional | `answer`: la palabra exacta |
| `unir` | `left` `{letra: texto}`, `right` `{número: texto}` | `answer`: `{letra: número}` |
| `clasificar` | `categories` `[texto]`, `items` `[{texto, respuesta}]` | `answer`: una de `categories` |

Reglas:

- `id` único dentro del fichero.
- Entre **8 y 15 preguntas** por tema, combinando al menos dos tipos.
  El techo de 15 coincide con el de tarjetas por baraja (§4.1): un test
  puede recoger un ejercicio por cada apartado del tema.
- Cada pregunta tiene una única respuesta correcta; nada de
  "depende".
- Texto en Lectura Fácil (`producto.md` §4); sin `<mark>` ni HTML, es
  texto plano.
- La pantalla que lo muestra es `tools/autoevaluacion/` (lee el JSON de
  la carpeta del tema). Aparece como una tarjeta más al final de las
  barajas del tema en la pantalla de temas (`app.js`, `selfTestCardHtml`),
  **solo si ese tema declara `"selfTest": true`** en `decks/manifest.json`.
  No guarda resultados: comprobar es solo para ver qué repasar.
- `scripts/checks/check.js` §13 valida la forma de cada test declarado y que
  ningún `autoevaluacion.json` quede sin un tema que lo reclame.

La pantalla `tools/autoevaluacion/` tiene cuatro botones (`index.html`):

| Botón | Elemento | Cuándo se ve | Qué hace |
| --- | --- | --- | --- |
| "✅ Comprobar" | `<button id="btn-check">` | siempre hasta comprobar | corrige el test entero |
| "✏️ Corregir solo los errores" | `<button id="btn-fix-wrong">` | comprobado **con** fallos | reabre solo las preguntas falladas |
| "🔁 Repetir" | `<button id="btn-retry">` | comprobado | vuelve a empezar el test entero |
| "🏁 Terminar" | `<a id="btn-end">` | comprobado | cierra la autoevaluación |

"Terminar" es un `<a>` (no un `<button>`) porque es una salida, no una
acción sobre el test: su `href` se fija en `start()` con el mismo destino
que "Volver" (`?back=`), igual que hace el botón de fin de la baraja de
estudio (`tools/study/app.js`, `btnFinish.href = btnBack.href`). Aparece
en cuanto el test está comprobado —con fallos o sin ellos— para que
siempre haya una salida; se oculta al reabrir el test con "Repetir" o
"Corregir solo los errores". Cuando no hay ningún fallo, el foco pasa a
"Terminar"; si hay fallos, el foco sigue en "Repetir".

## 5. Reglas de accesibilidad

Las 13 reglas están en [`accesibilidad.md`](accesibilidad.md) §4. Lo propio de Memofun:

- `App.feedback.celebrate()` cierra una baraja, y `App.storage.completeDeck` solo suma.
- Las flechas pasan de tarjeta. "Ver la respuesta" y la zona de importar se activan con Intro o Espacio.
- Los botones de icono toman su nombre accesible de `data-i18n-aria`.

## 6. Internacionalización

Está en [`i18n.md`](i18n.md): cómo se elige el idioma, qué archivos hay y cómo se añade otro. Las barajas quedan fuera de la paridad de la interfaz (§4.2).

## 7. Despliegue

Está en [`CI-CD.md`](../../CI-CD.md): cómo se publica, las cabeceras y la caché.

### 7.1 Service worker (`sw.js`)

El contrato (`FILES`, `VERSION` y la estrategia de red primero) está en [`CI-CD.md`](../../CI-CD.md).

**Barajas.** `decks/*.json` y `assets/img/decks/*` no están en `FILES`, pero cada respuesta correcta se guarda en caché. Una
baraja ya abierta funciona sin conexión, y una cambiada llega en cuanto hay red, sin tocar `VERSION`.

## 8. Cómo se genera el contenido de una baraja

**No hay ningún script que llame a una API de IA.** El contenido lo
escribe directamente el agente de IA de programación (Claude Code u
otro) que trabaja en este repositorio, como parte de su rol de
apoyo/construcción — ver el ruleset completo en "Generating deck
content" de `CLAUDE.md`. Esto sustituyó a una versión anterior que sí
llamaba a la API REST de Gemini desde `scripts/generate.js`: se quitó
por completo, no solo del sitio público sino de todo el código — cero
API keys, cero llamadas de red a servicios de IA, en ningún archivo
del proyecto.

El **punto de ingesta de contenidos** sigue siendo un archivo Markdown
con frontmatter (`topic`, `level`, `amount`, `salida`, `locale`
opcional) + el cuerpo del documento — el mismo formato de antes, solo
que ahora lo lee el agente directamente en vez de un script:

- **Solo `topic`**: el agente elige libremente los subtemas más
  relevantes para cubrir ese tema al nivel indicado.
- **`topic` + `# Índice`**: una sección `# Índice` (o `## Índice`, con
  cualquier nivel de encabezado) en el cuerpo del Markdown, con una
  lista de viñetas (`- subtema`). El agente reparte `amount` tarjetas
  entre todos los puntos, sin dejar ninguno sin tarjeta ni inventar
  otros. Útil cuando la persona de apoyo ya tiene un temario o guion
  claro y quiere que la baraja lo siga fielmente. Ver el ejemplo en
  `config.md`, o la biblioteca ya preparada en `doc/curriculum/`.

`scripts/content/config-parser.js` conserva el **análisis** de este formato
(`parseMarkdown()`, `parseIndex()`, `slugify()`) como funciones puras
sin red ni claves — las usa `scripts/checks/check.js` para validar que todos
los archivos de `doc/curriculum/` tienen un frontmatter correcto y,
si declaran un índice, que no está vacío. No genera contenido; solo
entiende su forma.

**Flujo completo** (ver también `guia-interna-crear-barajas.md`):

1. Se pide al agente que genere una baraja, señalando un archivo de
   `doc/curriculum/` o un `config.md` nuevo.
2. El agente escribe las tarjetas siguiendo las reglas de
   `CLAUDE.md` → "Generating deck content" (aprendizaje significativo,
   Lectura Fácil, tono divertido, datos curiosos, cobertura del
   índice si lo hay).
3. El agente escribe `decks/<salida>.json` directamente (formato de §3).
4. El agente añade la entrada correspondiente a `decks/manifest.json`,
   con `course`/`subject` si la baraja viene de un archivo de
   `doc/curriculum/` (ver §4).
5. Si la baraja amplía una serie existente (`literatura` → `_2` →
   `_3`…), el agente lee `decks/concepts/<base-slug>.md` en vez del
   JSON completo de cada otra baraja de la suite para ver qué está
   cubierto y cómo, y actualiza ese registro con lo que añadió la
   baraja nueva — ver `CLAUDE.md` → "Generating deck content" paso
   7. Este registro no lo lee nunca el sitio; es una herramienta de
   trabajo del agente, así que editarlo nunca requiere subir el
   `VERSION` de `sw.js`.
6. Se revisa el contenido (la propia persona que lo pidió, o el
   agente aplicando el checklist) antes de darlo por publicado.

## 9. `scripts/checks/check.js` y `scripts/checks/check-version-bump.js`

Mismo patrón que el resto de la familia de proyectos: comprobaciones
estructurales sin dependencias, pensadas para ejecutarse antes de cada
cambio.

- **`node scripts/checks/check.js`**: sintaxis JS de todo el sitio, paridad de
  claves ES/EN, que `sw.js` no liste archivos inexistentes, que los
  iconos de `manifest.json` existan, que ninguna página de cara al
  usuario mencione discapacidad o lenguaje clínico, que el CSP de
  `_headers` esté bien formado, que cada `data-i18n*`/`App.i18n.t()`
  resuelva a una clave registrada, y que `decks/manifest.json` apunte a
  archivos `.json` reales con `cards` no vacío.
- **`node scripts/checks/check-version-bump.js`**: falla si un archivo listado
  en `sw.js` cambió en el diff sin subir `VERSION` (regla de
  `CLAUDE.md`). Se salta la comprobación si no hay repositorio git o no
  hay un commit anterior con el que comparar.

<!-- suite:technical:begin -->
## C. Técnica común de la suite

Este bloque es el mismo en todas las apps y está bloqueado: se cambia en
`apptonomia/doc/templates/doc/es/tecnico.md` y se replica. Lo que una app hace de otra manera está en el resto
de este documento, con su motivo.

### C.1 La forma

- Cada app es un **sitio estático**: HTML, CSS y JavaScript sin frameworks y sin paso de build. La raíz del
  repositorio es lo que se publica.
- **Cada página es una dirección real.** Se navega con enlaces `<a>`. Las pantallas internas de una app de una
  sola página siguen el contrato de `apptonomia/doc/es/app-una-pagina.md`.
- `about/`, `legal/`, `celebration/` y `404.html` tienen la misma forma en todas. No hay página de ajustes: los
  ajustes y el borrado de datos están en el cajón del engranaje.
- El tipo de la app está en `shape`, dentro de `app.config.json`; `check-shape.js` comprueba lo que exige.

### C.2 El código compartido

- Un componente que usan dos apps se define **una vez** en `apptonomia/scripts/suite/` y se copia. La copia
  nunca se edita a mano: `scripts/checks/suite.lock.json` guarda su registro y el lint falla si cambia.
- Hay dos tipos de copia: el fichero entero y el bloque entre las marcas `suite:<nombre>:begin` y
  `suite:<nombre>:end`. Lo que queda fuera de las marcas es de la app.
- Los scripts son clásicos y cuelgan de `window.App`. El orden de carga es parte del contrato: primero el
  núcleo, luego los textos, luego los datos y al final la lógica.

### C.3 Datos en el dispositivo

- Solo `localStorage`, `sessionStorage` o IndexedDB. Sin servidor, sin cuentas y sin cookies.
- Todas las claves llevan el prefijo propio de la app. El borrado se limita a ese prefijo; nunca se usa
  `localStorage.clear()`, porque borraría datos de otras.
- Qué se guarda y qué no lo decide [`spec.md`](spec.md) §2.4.

### C.4 Qué no se hace

| No | Por qué |
|---|---|
| Dependencias de ejecución. `package.json` solo tiene herramientas de prueba | La app tiene que seguir funcionando sin mantenimiento |
| Recursos de otros dominios: CDN, letras, analítica o API | Privacidad y uso sin conexión |
| Módulos ES (`<script type="module">`) | La app se puede abrir desde `file://` |
| Fundir `about/` o `legal/` dentro de `index.html` | Se probó y se retiró: rompía la navegación |
| Textos de interfaz dentro del HTML o de la lógica | Van en `strings.<idioma>.js` |
| Repetir aquí `i18n.md` o `CI-CD.md` | Dos copias acaban diciendo cosas distintas |

### C.5 Navegadores

Las versiones actuales de Chrome, Edge, Firefox y **Safari, también en iPhone y iPad**. Una función que
Safari no tenga necesita una alternativa que haga lo mismo.

### C.6 Antes de dar un cambio por bueno

`npm run lint` mientras se edita y `npm run validate` antes de integrar. Después se abre en el navegador lo que
se ha tocado.
<!-- suite:technical:end -->
