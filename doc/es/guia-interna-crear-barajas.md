# Guía para crear barajas (ingesta de contenido)

> **Documentación interna del proyecto**: describe el flujo de trabajo
> para generar contenido *dentro del propio repositorio* de Memofun,
> no una función de la aplicación en sí — la persona usuaria final
> nunca ve ni usa esto. Es para el rol de **apoyo** (familia, docente)
> que ya tiene **el repositorio de Memofun abierto con un agente de IA
> de programación con acceso a él** (Claude Code u otro): cómo pedir
> una baraja nueva, paso a paso. **No hace falta instalar nada, ni
> tener una API key de nada**: el contenido lo escribe directamente ese
> agente. Si quieres el resumen de arquitectura en vez del paso a
> paso, ve a [`tecnico.md`](tecnico.md) §8.

> 💡 **¿Buscas un temario ya hecho?** [`doc/curriculum/es/`](../curriculum/es/)
> tiene índices listos de Primaria (1º-6º), ESO (1º-4º) y el Grado Medio
> de Gestión Administrativa. Puedes pedir directamente "genera la
> baraja de `doc/curriculum/es/primaria/3/lengua-castellana.md`" sin escribir
> nada más. Ver [`doc/curriculum/es/README.md`](../curriculum/es/README.md).

> 🤖 **¿No tienes un agente de IA con acceso a este repositorio?** Si
> solo cuentas con un chat de IA suelto (ChatGPT, Claude.ai, Gemini…),
> usa en su lugar [`guia-chat-ia-crear-barajas.md`](guia-chat-ia-crear-barajas.md) — mismas
> reglas, con un paso extra para traer el resultado al repositorio. Si
> no sabes cuál es tu caso, empieza por
> [`guia-ia-crear-barajas.md`](guia-ia-crear-barajas.md).

---

## 1. Qué necesitas

Nada que instalar ni ninguna cuenta que crear. Solo abrir este
proyecto en un IDE con un agente de IA de programación (por ejemplo,
Claude Code) y pedirle la baraja. El agente lee y escribe archivos
directamente en el repositorio.

## 2. El punto de ingesta: un tema, o un tema con índice

Puedes pedir una baraja de dos formas:

**Modo simple** — solo el tema:

> "Genera una baraja de Memofun sobre el aparato circulatorio, nivel
> intermedio, 15 tarjetas."

El agente elige por su cuenta los subtemas más relevantes para cubrir
ese tema al nivel indicado.

**Modo con índice** — si ya tienes un temario y quieres que la baraja
lo siga punto por punto, descríbelo (o pega la lista) y pide que la
baraja cubra exactamente esos puntos:

> "Genera una baraja de Memofun para 'Docker y Contenedores', nivel
> intermedio, 10 tarjetas, cubriendo estos puntos: qué es una imagen y
> qué es un contenedor; Dockerfile; volúmenes; redes en Docker;
> despliegue en un servidor Linux."

También puedes escribir primero un archivo `config.md` con ese
formato (frontmatter + `# Índice`, ver el ejemplo en la raíz del
proyecto o en `doc/curriculum/`) y pedir "genera la baraja a partir
de este archivo" — es exactamente el mismo formato que antes, solo que
ahora lo lee el agente en vez de un script.

### Campos del `config.md` (si lo usas)

| Campo | Obligatorio | Qué es | Por defecto |
|---|---|---|---|
| `tema` | Sí | El tema de la baraja, en pocas palabras. | — |
| `nivel` | No | `principiante`, `intermedio` o `avanzado`. | `intermedio` |
| `cantidad` | No | Cuántas tarjetas generar. | `10` |
| `salida` | No | Nombre del archivo `.json` de salida. | se genera del `tema` |
| `locale` | No | Idioma del contenido de la baraja (no de la interfaz). | `es` |
| `# Índice` | No | Lista de viñetas con los subtemas a cubrir. | el agente los elige |

## 3. Lo que hace el agente

Cuando le pides una baraja, el agente:

1. Escribe las `cantidad` tarjetas siguiendo las reglas de
   `CLAUDE.md` → "Generating deck content" — aprendizaje significativo
   como tarjeta de pista primero (`question` lleva una analogía, un
   ejemplo práctico o el "por qué importa" y cierra con una pregunta
   corta; `answer` es solo el concepto/término corto que se pide),
   Lectura Fácil, tono divertido y cercano, algún dato curioso cuando
   encaja, y cobertura completa del índice si le diste uno. Si el tema
   tiene una
   mecánica o regla de base (un procedimiento, una notación, una
   fórmula — p. ej. cómo se combinan los números romanos antes de
   calcular con ellos), la baraja empieza con unas tarjetas de lección
   que explican esa mecánica primero.
2. Escribe el archivo `decks/<salida>.json` directamente. Si la baraja
   amplía una serie existente (p. ej. añadir `literatura_3` junto a
   `literatura`/`literatura_2`), primero lee el registro corto de
   `decks/concepts/<base-slug>.md` — en vez del JSON completo de cada
   otra baraja de la suite — para ver qué está cubierto y cómo, así
   las repeticiones siguen siendo con propósito sin releer la serie
   entera cada vez. Después actualiza ese registro con lo que añadió
   la baraja nueva.
3. Añade la entrada correspondiente a `decks/manifest.json` — si
   pediste la baraja a partir de un archivo de `doc/curriculum/`,
   incluye también `curso` y `asignatura`, así la pantalla de inicio
   la agrupa dentro de ese curso en vez de mostrarla suelta (ver
   `tecnico.md` §4.1). Puedes fijar un curso como acceso rápido desde
   la pantalla de asignaturas: se guarda en tu `localStorage`, solo en
   tu dispositivo.
4. Te dice qué generó y dónde, y si conviene una revisión humana
   adicional (por ejemplo, en temas muy técnicos o sensibles).

### 3.1 Opcional: añadir una imagen de apoyo visual a una tarjeta

Cualquier tarjeta puede llevar una foto/ilustración como apoyo visual
a la explicación (ver `tecnico.md` §3.1 para la lista completa de
campos). Pídelo de forma explícita — el agente no añade imágenes por
su cuenta — al generar la baraja o después, para una tarjeta o para
toda la baraja:

> "Añade una imagen de apoyo a las tarjetas de `primaria_1_literatura.json`."

Para cada tarjeta, el agente:

1. Busca con `node scripts/content/buscar-imagen.js "<término>"` — esto
   consulta Openverse (openverse.org), un banco de imágenes gratuito
   que agrega fotos con licencia abierta, sin necesidad de registro,
   restringido a licencias que permiten reutilizar y modificar sin
   restricciones extra (CC0, Dominio público, CC BY, CC BY-SA — nunca
   `-NC`/`-ND`). Igual que la búsqueda de ARASAAC en sinonimia, es una
   **herramienta de preparación de contenido que se ejecuta al
   escribir la baraja**, no una llamada en tiempo de ejecución desde
   el sitio publicado — la imagen descargada acaba siendo un archivo
   estático más, como cualquier otro recurso (`CLAUDE.md` → "No
   generative AI in the shipped product").
2. Elige la candidata que de verdad encaja con la tarjeta **solo a
   partir del texto (título/fuente) que imprime el script** (no solo
   la que coincide literalmente con el término buscado — la búsqueda
   de Openverse es por etiquetas, no semántica, así que probar un
   término más concreto o más común cuando la primera búsqueda no da
   nada o da resultados fuera de tema funciona igual que con
   `buscar-pictograma.js` en sinonimia). **Nunca abre un archivo de
   imagen para verlo — tampoco la candidata final.** El título/fuente
   del resultado de búsqueda se trata como la señal ya curada para
   decidir el encaje; es una decisión deliberada, no un atajo, porque
   abrir cualquier imagen gasta ~1000 tokens de visión o más por un
   chequeo que el título ya resuelve. La tarjeta puntual que acabe con
   una imagen de verdad desajustada la detecta después una persona
   leyendo la baraja, que lo reporta según `CONTRIBUTING.es.md` — no el
   agente reverificando cada imagen al escribir el contenido.
3. Descarga la URL `thumb` (no la `image` de resolución completa) en
   `assets/img/decks/<slug-de-la-baraja>/<archivo>.jpg` — es la misma
   foto a una fracción del tamaño, de sobra para ilustrar una tarjeta.
   Si el proxy de miniaturas de Openverse falla con un 400 en ese
   origen concreto, **genera la miniatura tú mismo en vez de caer al
   fallback `image` a resolución completa** — el campo `source` de
   la candidata casi siempre apunta a Wikimedia Commons, y Wikimedia
   sirve una miniatura oficial de cualquier archivo vía
   `https://commons.wikimedia.org/w/index.php?title=Special:FilePath/<nombre>&width=800`
   (o su equivalente por API `?action=query&prop=imageinfo&iiprop=url&iiurlwidth=800`
   sobre la página con ese `curid`), que es la herramienta correcta
   para este caso concreto — mismo autor, misma licencia, sólo más
   pequeña. Sólo si ni la miniatura de Openverse ni la de Wikimedia
   funcionan, aborta y reporta la imagen que falta — nunca recurras a
   la URL `image` a resolución completa como opción por defecto.
   **Presupuesto de tamaño: el archivo guardado tiene que quedar por
   debajo de 200 KB en disco** (≤1024 px en el lado largo — ver
   `tecnico.md` §3.1). El check en `scripts/checks/check.js` falla el build
   por encima de 200 KB.
4. Añade el campo `image` a esa tarjeta con todos sus subcampos
   (`file`, `alt`, `title`, `author`, `source`, `license`) — `alt`
   describe lo que la imagen muestra de verdad, en el idioma de la
   baraja.

Si te piden añadir imágenes a toda una baraja en vez de a una sola
tarjeta, agrupa las ediciones del campo `image` en el menor número de
pasadas posible sobre el JSON de la baraja, en vez de releer y volver a
editar el archivo completo por cada tarjeta — la búsqueda y descarga sí
va tarjeta a tarjeta (cada una necesita su propia imagen), pero el
archivo en sí no hace falta releerlo cada vez.

## 4. Revisar antes de dar por publicada la baraja

Aunque el agente aplica las reglas al escribir, sigue mereciendo la
pena echar un vistazo antes de considerarla publicada — es la misma
idea que revisar cualquier contenido antes de un examen. Comprueba:

- [ ] **Lectura fácil**: frases cortas, una idea por frase.
- [ ] **Formato pista-primero**: `question` es la pista (analogía,
      ejemplo o "por qué importa"), sin nombrar el concepto;
      `answer` es solo ese concepto/término, corto (1-6 palabras) —
      nunca una frase, nunca una definición de diccionario reformulada.
- [ ] **Densidad conceptual**: como mucho un concepto nuevo por
      tarjeta, anclado en algo concreto — no varios nombres o ideas
      abstractas seguidos sin ejemplo (temas como movimientos
      literarios o épocas históricas son los que más fallan aquí).
- [ ] **Sin lenguaje clínico**: nada de "discapacidad", "paciente", etc.
- [ ] **Tono divertido y cercano**: como quien cuenta algo interesante a
      un amigo — nunca sarcasmo, ironía ni dobles sentidos
      (`producto.md` §5).
- [ ] **Dato curioso** cuando el tema se presta a ello.
- [ ] **Repetición con propósito**: repetir un concepto clave (igual o
      con variación, incluso entre barajas del mismo tema/curso) está
      bien y apuntala el aprendizaje — lo que se descarta es una
      tarjeta que repite sin aportar ningún matiz, ejemplo o contexto
      nuevo (`producto.md` §1.3).
- [ ] **Fiel al temario**: si hay un temario de referencia
      (`doc/curriculum/`, un `# Índice`, el currículo oficial), la
      baraja se ciñe a esos puntos y no deriva a temas adyacentes que
      no se estudian en ese curso (`producto.md` §1.3).
- [ ] Si pediste un índice: **todos los puntos están cubiertos**.
- [ ] Si alguna tarjeta tiene `image`: la licencia es CC0/Dominio
      público/CC BY/CC BY-SA (nunca `-NC`/`-ND` — `scripts/checks/check.js` lo
      detecta, pero conviene un vistazo humano también) y el texto
      `alt` describe la propia imagen. Si de verdad muestra lo que
      trata la tarjeta *no* se reverifica aquí — el título/fuente de la
      búsqueda ya fue la señal curada al escribir el contenido, y
      reabrir cada archivo para comprobarlo otra vez gastaría
      justo los tokens de visión que este flujo busca evitar. Si tú (o
      cualquiera leyendo la baraja publicada) encuentra una tarjeta
      cuya imagen de verdad no encaja, repórtalo según
      `CONTRIBUTING.es.md` en vez de arreglarlo de paso sin más — así
      la tasa de desajustes queda visible.

Si algo no cumple, pide al agente que reescriba esa tarjeta o edita el
`.json` directamente (es texto plano).

## 5. Comprobar que todo encaja

```
node scripts/checks/check.js
```

Valida, entre otras cosas, que `decks/manifest.json` apunta a archivos
reales con tarjetas, y que ningún archivo de `doc/curriculum/` está
mal formado. No revisa la calidad del contenido — eso sigue siendo
cosa de una persona (o del agente aplicando el checklist del punto 4).

Si la baraja es el primer tema de un `topicGroup` nuevo, o el último de
uno ya existente, el tema necesita además su `autoevaluacion.json` en la
misma carpeta (8-15 preguntas). Formato en `tecnico.md` §4.3, diseño en
`producto.md` §1.4; `check.js` falla si falta.

## 6. Publicar la baraja

Si el agente ya añadió la entrada a `decks/manifest.json`, no queda
nada más que hacer: abre `index.html` y la baraja ya aparece en la
rejilla de inicio.

---

## 7. Referencias cruzadas

- §8 de esta guía — el conjunto completo de reglas que sigue el agente al escribir tarjetas.
- [`tecnico.md`](tecnico.md) §3 — formato JSON de una baraja.
- [`tecnico.md`](tecnico.md) §3.1 — el campo opcional `image` por tarjeta.
- [`tecnico.md`](tecnico.md) §8 — cómo funciona la ingesta de contenido por dentro.
- [`guia-chat-ia-crear-barajas.md`](guia-chat-ia-crear-barajas.md) — la misma tarea, pero con un chat de IA genérico sin acceso al repositorio.
- [`producto.md`](producto.md) §1.3 — por qué repetir con propósito y ceñirse al temario apuntalan el aprendizaje significativo.
- [`producto.md`](producto.md) §2 — por qué no hay ninguna IA generativa en el producto.
- [`producto.md`](producto.md) §5 — el porqué del tono divertido y los datos curiosos.
- [`CONTRIBUTING.es.md`](../../CONTRIBUTING.es.md) — cómo abrir un PR con la baraja nueva.

## 8. Reglas para escribir el contenido de una baraja

No hay `scripts/generate.js`. Cuando se pide crear o ampliar una baraja, **tú** (el agente de programación con IA) escribes directamente los pares `{pregunta, respuesta}`, siguiendo las reglas exactas de esta sección. Esto sustituye a lo que antes era un *system prompt* enviado a una API externa; lo único que cambió es eso: las reglas en sí no cambian y siguen siendo vinculantes.

**OBLIGATORIO: barajas en inglés (`idioma: "en"`): nunca generarlas en bloque.**
La biblioteca `doc/curriculum/en/**` (Key Stages 1-4, BTEC, Entry Level Business) se deja deliberadamente como una **convocatoria abierta de aportaciones**. Véanse `strings.en.js` `enSubjectInvite`/`enSubjectInviteHelp` ("No deck yet — be the first to contribute" / "Pick this subject and ask the AI coding agent for the matching deck, or write one by hand"). Esa invitación se atiende **una asignatura cada vez, cuando una persona nombra explícitamente esa única asignatura**: nunca como barrido de varias asignaturas, y nunca deducida de una instrucción general del tipo "haz el currículo en inglés", por muy formulada que esté. Si una petición puede leerse de las dos maneras, para y pregunta qué asignatura o asignaturas concretas antes de escribir nada. No uses agentes en segundo plano para generar varias barajas en inglés en paralelo por iniciativa propia. Esto restaura y fija el valor por defecto del proyecto: las barajas en inglés las construye la comunidad, no la IA en bloque.

1. Lee la configuración del contenido: un fichero `doc/curriculum/**/*.md` o un fichero de un solo uso con forma de `config.md` (frontmatter: `topic`, `level`, `amount`, `salida`, `locale` opcional; cuerpo: una lista opcional `# Índice` con viñetas; consulta `doc/es/tecnico.md` §3 y §8 para la forma exacta, y `scripts/content/config-parser.js` para las reglas de análisis si necesitas leerlas por programa).
2. Si el tema tiene una mecánica o regla de fondo que la persona necesita antes de poder responder nada (un procedimiento, una notación, una fórmula; por ejemplo, cómo se combinan los números romanos para formar un valor antes de practicar cálculos con ellos), abre la baraja con una pequeña serie de **tarjetas de lección** que enseñen esa mecánica de forma directa y que se apoyen unas en otras, antes de pasar a las tarjetas tipo cuestionario del paso 3. Mismo formato `{pregunta, respuesta}` y misma dirección "pista primero" que en el paso 3, sin cambio de esquema: solo van al principio y son más directamente didácticas (enuncia la regla y luego muéstrala funcionando), en lugar de tipo cuestionario. Omite este paso en temas que son solo un conjunto de datos sin mecánica que adelantar.
3. Escribe `amount` tarjetas en español (o en `locale` si está definido), cada una como `{"question": "...", "answer": "..."}`. **Principio de diseño de las tarjetas — léelo antes de escribir una sola tarjeta**: la prioridad nunca es "explicar mucho". Es que la persona (a) entienda una idea concreta, (b) la reconozca en otro contexto y (c) la recuerde con poca ayuda. Cada regla de abajo sirve a ese objetivo: cuando una tarjeta explica demasiado, recórtala, no la comprimas en una prosa más densa.
   - **Formato: pista primero, concepto como respuesta.** `question` contiene la explicación: una ANALOGÍA cotidiana, un EJEMPLO PRÁCTICO concreto o el PROBLEMA real que resuelve el concepto ("por qué importa"), descrito sin nombrar el concepto en sí y cerrado con una pregunta corta y directa que pide nombrarlo o identificarlo ("¿Cómo se llama...?", "¿Quién...?", "¿Qué número es?"). `answer` es SOLO el concepto, término, nombre o valor que se pide: corto (1-6 palabras), envuelto en `<mark></mark>`, nunca una frase completa, nunca una repetición de la pista, nunca una definición de diccionario. Esto se aplica a todas las tarjetas, sin excepciones, incluidas las tarjetas de lección del paso 2: enuncia la regla o el dato como pista y deja que el término, valor o resultado concreto sea la respuesta breve que se recuerda.
   - **Resalta también el ejemplo dentro de `question`.** La pantalla de estudio muestra ahora `answer` como título grande y `question` como pie pequeño debajo (`tools/study/app.js` `paintAnswer()`, `assets/css/components.css` `.flashcard .respuesta`/`.cara`), así que la pista se beneficia del mismo color de acento que ya usa la respuesta. Envuelve en `<mark></mark>` la frase de ANALOGÍA o EJEMPLO en sí — no toda la pista, ni la pregunta de cierre — para que se lea con el mismo color de acento que la pastilla de `answer` frente a la frase normal que la rodea. Un solo `<mark>` por tarjeta, solo alrededor de la imagen o del ejemplo concreto, nunca alrededor del término abstracto que se enseña (eso duplicaría `answer`).
   - **Subraya también el ANCLA dentro de `question`.** Una pista solo funciona si la persona puede volver al término desde ella, así que el anverso debe llevar un ANCLA: la palabra que apunta al término de `answer` por raíz o sinónimo cercano ("la empresa **organiza** el trabajo" ancla "Organización"; "es una **mezcla**" ancla "Mixta"). Marca esa palabra con `<u></u>`: se ve SUBRAYADA en el color de acento, una señal distinta de la pastilla `<mark>`: la pastilla marca la ANALOGÍA (la imagen), el subrayado marca el ANCLA (la palabra). El ancla vive en el texto plano de la pista, nunca dentro del `<mark>` de la analogía, y nunca repite una palabra de `answer` (eso daría la respuesta). Puede estar en la pregunta de cierre cuando es una referencia a la pista ("el peso de todo eso", "ese contacto"): ahí la tarjeta pide nombrar el ancla, pero entonces esa palabra no debe aparecer ya en la pista.
     `node scripts/checks/audit-deck-anchors.js <dir> --ancla-marcada` lo comprueba: R5 (ningún `<u>` en el anverso), R6 (la palabra subrayada no apunta al término), R7 (el ancla está dentro de la analogía) y R8 (el ancla está en la pregunta de cierre y la palabra ya estaba en la pista).
   - Controla la densidad conceptual, no solo la longitud de las frases. Lectura fácil para este público (`doc/en/product.md` §1.2: siempre una persona con discapacidad intelectual) significa frases cortas Y pocas ideas nuevas a la vez. Como máximo un concepto nuevo con nombre o abstracto por tarjeta (un movimiento, un autor, un término técnico): ese concepto es exactamente lo que `answer` nombra; la pista de `question` no debe colar un segundo concepto sin nombre. Ancla cada idea abstracta en una imagen cotidiana concreta antes de nombrarla (por ejemplo, describe *desengaño* como "una pompa de jabón: brilla y luego desaparece", y deja que la respuesta sea la palabra misma). Una tarjeta "en qué se diferencian X e Y" solo se permite después de que X e Y hayan tenido cada una su propia tarjeta concreta, e incluso entonces la comparación se apoya en las mismas imágenes concretas ya usadas, no en nueva abstracción. Los temas con muchos nombres seguidos (movimientos literarios, periodos históricos) necesitan *más* tarjetas, más pequeñas, y repetición deliberada, no compresión.
   - Tono: divertido y cercano, como explicar algo interesante a un amigo; nunca sarcasmo, ironía, juegos de palabras ni doble sentido (rompen la comprensión literal y la lectura fácil).
   - Cuando encaje de forma natural, incluye UN dato sorprendente o curioso (un "¿Sabías que...?") dentro de la pista de `question`; nunca forzado, nunca a costa de la claridad, y nunca en `answer`.
   - `question`: 2-4 frases de pista de como máximo 12 palabras cada una, una idea por frase, vocabulario cotidiano, voz activa, terminando en una pregunta de cierre corta. Son techos, no objetivos: prefiere 2 frases a 4 y palabras cortas a largas siempre que la pista siga funcionando; la tarjeta más corta que enseña la idea siempre gana a la más larga que explica más.
     `answer`: 1-6 palabras, sin necesidad de estructura de frase. Solo HTML sencillo (`<mark>`, `<b>`, `<i>`, `<u>`, `<br>`); nunca markdown.
   - Adapta la profundidad a `level` (principiante/intermedio/avanzado). No numeres las tarjetas ni repitas el nombre del tema literalmente en cada pregunta. Repetir un concepto a propósito (véase el paso 7) es válido; rellenar con una tarjeta que no aporta ningún matiz, ejemplo o ángulo nuevo, no.
   - Nunca uses "discapacidad", "paciente" ni lenguaje clínico: el contenido trata del tema, no de quién lo estudia.
   - Si hay un `# Índice`: reparte las tarjetas entre **todos** los puntos; ninguno se salta y ninguno se inventa que no esté en la lista. Sin índice, elige tú los subtemas.
   - **Una clasificación lleva una tarjeta por miembro.** Cuando una tarjeta presenta una clasificación (por tamaño, por sector, por ámbito geográfico, por titularidad del capital…), esa tarjeta es solo la cabecera: síguela con **una tarjeta por miembro** de la clasificación, en el orden en que lo lista el temario, cada una con su propio criterio ("más de 250 trabajadores") y su propio ejemplo concreto. Una sola tarjeta que enumera cuatro tipos enseña a la persona el NOMBRE de la clasificación y nada sobre sus miembros; ese fue el hueco de `fpb_sa_1_tecnicas-administrativas-basicas/tema-1-la-empresa/tipos-empresa-empresario.json` hasta octubre de 2026.
   - Razonamiento completo: `doc/en/product.md` §5.
4. Escribe la baraja directamente: `decks/<salida>` (o `decks/<slug>.json` derivado de `topic` si no se dio `salida`; véase `slugify()` en `scripts/content/config-parser.js`), siguiendo el esquema de `doc/es/tecnico.md` §3: `{topic, level, idioma, tarjetas}`.
5. Añade la entrada a `decks/manifest.json` tú mismo: `{id, topic, level, amount, file, icon}`. `id` puede ser simplemente el slug (legible, determinista, sin hash). Si el origen fue un fichero `doc/curriculum/<idioma>/<etapa>/<course>/<subject>.md`, pon también `course` y `subject` (derivados de la ruta, por ejemplo `primaria/3/lengua-castellana.md` → `course: "3º de Primaria"`, `subject: "Lengua Castellana"`; `doc/es/tecnico.md` §4) para que la pantalla de inicio agrupe la baraja bajo ese curso en lugar de listarla como tema suelto. Deja ambos sin definir en las barajas "modo simple" ad hoc.
   Si la asignatura se divide en *temas* y cada tema en *secciones* (por ejemplo, el módulo de un itinerario), define `topicGroup` con el nombre del tema y deja `topic` con el nombre propio de la sección: **nunca** "Tema 1 · <sección>" en `topic`. El tema es su propio nivel de navegación, y prefijar cada título de sección repite las mismas palabras en dos niveles. `scripts/checks/check.js` §8 falla con ese prefijo y con un `topicGroup` reutilizado bajo dos asignaturas. La ruta de la baraja y el `file` del manifiesto siguen la misma convención: `decks/<slug>/topic-<n>-<topic>/<seccion>.json`.
   Si el tema aún no está validado, marca **cada una** de sus entradas con `"draft": true`: la tarjeta del tema muestra entonces la insignia "Borrador", con la misma forma que "Próximamente", y el tema no tiene autoevaluación. La tarjeta sigue abriéndose (un borrador está para revisarlo); solo la insignia y el icono atenuado indican "todavía no terminado". `scripts/checks/check.js` §14 falla cuando las entradas de un tema no coinciden en esa marca.
6. Di al usuario qué has generado y dónde, y que has aplicado tú mismo la lista de revisión (`doc/es/guia-interna-crear-barajas.md` §4). Pero si el tema es desconocido, técnico o de alto riesgo, dilo y sugiere una revisión humana antes de publicar la baraja.
7. **La repetición refuerza; no es redundancia.** Cuando una baraja amplía un tema o curso existente (por ejemplo, añadir `literatura_3` junto a `literatura` y `literatura_2` del mismo curso), reutiliza a propósito los conceptos clave de ese curso en lugar de buscar curiosidades nunca tocadas. Algunas tarjetas pueden repetir casi literalmente una pregunta anterior (repetición pura, para consolidar); otras deben volver a enunciar la misma idea con un ejemplo, ángulo o contexto nuevo (repetición variada, para codificarla de varias maneras). No persigas la novedad a costa de dejar caer un concepto que el temario espera que la persona encuentre más de una vez. Razonamiento completo: `doc/en/product.md` §1.3.

   Para saber qué se ha cubierto ya sin releer el JSON completo de cada baraja hermana (esto se vuelve caro a medida que crece una serie: `literatura` → `_2` → `_3` → `_4`…), lleva un registro breve en `decks/concepts/<base-slug>.md`, donde `base-slug` es el tema sin su sufijo final `_2`/`_3`/… (por ejemplo, `eso_1_literatura` cubre desde `eso_1_literatura.json` hasta `eso_1_literatura_4.json`). Una línea por concepto: qué baraja o barajas de la serie lo han usado y, en las repeticiones variadas, el ángulo, la analogía o el ejemplo ya gastados, para que la siguiente repetición sea de verdad nueva y no otra pompa de jabón. Lee ese registro primero; abre el JSON completo de una baraja hermana solo si el registro no dice lo suficiente sobre una tarjeta concreta. Si la serie aún no tiene registro, créalo ahora a partir de las barajas hermanas existentes (un coste único) antes de escribir la nueva, para que la *siguiente* ampliación no pague ese coste otra vez. Tras escribir la nueva baraja, actualiza el registro con lo que ha añadido. Este fichero es una herramienta de trabajo para ti, no contenido distribuido: nunca lo lee `index.html`/`app.js`/`sw.js` y no necesita subir `VERSION` al cambiar.
8. **Ceñirse al temario.** Cuando existe un fichero `doc/curriculum/**/*.md` o el temario oficial real de la asignatura o del curso, ese es el mínimo y el máximo de lo que cubre una baraja (o una baraja que la amplía): no te desvíes hacia temas contiguos que no figuran en él solo porque "quedan bien". Razonamiento completo: `doc/en/product.md` §1.3.
8b. **Autoevaluación al final de un tema: opcional.** Solo se crea para los temas cuyo material está subido y verificado. El tema se marca con `"selfTest": true` en sus entradas de `decks/manifest.json` y lleva su `autoevaluacion.json` en la misma carpeta, con 8-12 preguntas del temario de ese tema. Formato y reglas: `doc/es/tecnico.md` §4.3; diseño: `doc/es/producto.md` §1.4. `scripts/checks/check.js` §13 valida los tests declarados y avisa de los ficheros sueltos. No inventes autoevaluaciones de temas cuyo material no esté subido. **Un tema en borrador (`"draft": true`) no tiene autoevaluación**: ni `"selfTest": true` ni `autoevaluacion.json` (`scripts/checks/check.js` §14).
9. **Imagen por tarjeta: siempre una miniatura, en cada tarjeta por defecto.** Cada tarjeta de una baraja debe llevar un campo `image` con una foto o ilustración de apoyo visual (esquema: `doc/en/technical.md` §3.1). Ya no es un paso opcional que la persona tiene que pedir: genera imágenes para cada tarjeta de cada baraja nueva (y en cada nueva ronda de una baraja existente) como parte del paso 3, no como ocurrencia tardía. La imagen que se distribuye es **siempre una miniatura del original**, no el original a plena resolución: la tarjeta la muestra a unos 300-400 px de ancho en un teléfono, así que todo lo que pase de eso son bytes sin ningún efecto visible, y el repositorio se sirve como recursos estáticos de Cloudflare Workers con un presupuesto de unos 25 MB en total, que una sola imagen a plena resolución (1-10 MB) rompe por sí sola. Para obtener una:
   `node scripts/content/buscar-imagen.js "<término>"` busca en Openverse (banco de imágenes libres, sin registro) limitado a CC0/Dominio Público/CC BY/CC BY-SA, nunca `-NC` ni `-ND`. Lista candidatas con título, fuente y dimensiones, y tú eliges la que de verdad encaja **a partir de ese texto** (la búsqueda es por etiquetas, no semántica, así que reintenta con un término más concreto o más común cuando los resultados estén vacíos o no vengan al caso). **Nunca abras los ficheros de imagen de las candidatas para verlos, ni siquiera la elegida**: el título y la fuente del resultado son la señal curada de encaje; darla por suficiente es el objetivo, no un atajo, porque abrir cualquier imagen gasta más de 1000 tokens de visión para una comprobación que el texto del título ya da. Si una tarjeta publicada acaba teniendo una imagen que no encaja, lo detecta una persona lectora después y se informa según `CONTRIBUTING.md`, no revisando el agente cada imagen en el momento de crear la baraja. **Descarga la URL `thumb` que imprime el script, no la URL `image` a plena resolución**: es la misma imagen, una fracción del tamaño, suficiente para una tarjeta, y más barata de inspeccionar si alguna vez hace falta. Si el proxy de miniaturas de Openverse devuelve 400 para ese host de origen concreto, **genera tú la miniatura en lugar de recurrir a la URL `image` a plena resolución**: el campo `source` del candidato casi siempre apunta a Wikimedia Commons, y Wikimedia sirve una miniatura oficial de cualquier fichero mediante `https://commons.wikimedia.org/w/index.php?title=Special:FilePath/<nombre>&width=800` (o el equivalente de la API `?action=query&prop=imageinfo&iiprop=url&iiurlwidth=800` sobre la página `curid`), que es la herramienta adecuada para este caso exacto: mismo autor, misma licencia, solo más pequeña. Solo si ni la miniatura de Openverse ni la de Wikimedia funcionan, aborta e informa de la imagen que falta; nunca uses la URL `image` a plena resolución como opción por defecto. **Presupuesto de tamaño: el fichero guardado en `assets/img/decks/<deck-slug>/<file>.<ext>` debe quedar por debajo de 200 KB en disco** (≤1024 px en el lado largo). `scripts/checks/check.js` **falla la compilación por encima de 200 KB**: es una barrera dura, no una preferencia estética blanda. Guárdala en `assets/img/decks/<deck-slug>/<file>.<ext>` y rellena todos los subcampos de `image`, incluida la atribución TASL (`title`/`author`/`source`/`license`). Cuando una petición cubre una baraja entera, agrupa las ediciones del JSON en tan pocas pasadas de lectura/escritura sobre el fichero como sea práctico, en lugar de un viaje completo por tarjeta. Sube la `VERSION` de `sw.js` si tocaste `tools/study/app.js` o `components.css` para añadir el renderizado: las imágenes no necesitan entrada en `FILES` (véase la regla del service worker de arriba; se cachean al primer uso como cualquier JSON de baraja).
10. **Fuente de verdad FPB-SA1 (itinerario de empleabilidad y técnicas administrativas): sin currículo oficial.** Para estas dos asignaturas, y solo para ellas, el temario oficial NO existe como `doc/curriculum/**/*.md` ni como documentación paralela: los temarios y las barajas se elaboran a partir del contenido fotografiado en `D:/img_memofun/{itinerario-personal-empleabilidad|tecnicas_administrativas}/<tema>/` (páginas del libro de texto enviadas como fotos por WhatsApp y similares). Antes de crear, ampliar o incluso transformar imágenes de una baraja de estas asignaturas, **verifica que existe `D:/img_memofun/<asignatura>/temaN/`** con su `MD` correspondiente en `doc/revision-<asignatura>/tema-NN.md`. Si esa carpeta no existe, el tema NO pertenece al temario real aunque haya una baraja huérfana o una entrada en `decks/manifest.json` de un commit anterior: en ese caso pregunta al usuario antes de tocar nada; no asumas que "el manifest lo autoriza". El agente no inventa temas para estas asignaturas: la cobertura la dicta lo que está fotografiado, no el manifest.

🌐 English version: [`../en/internal-creating-decks-guide.md`](../en/internal-creating-decks-guide.md)
