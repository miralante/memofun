# Producto — Memofun

> Qué es Memofun, qué ofrece y qué no hace. Los principios de la suite están en [`spec.md`](spec.md), y para
> quién es, en [`accesibilidad.md`](accesibilidad.md): aquí solo está lo propio de Memofun.
>
> 🌐 **Other language:** [English](../en/product.md)

## 1. Qué es Memofun

Memofun es una **app de estudio con tarjetas de memoria** (flashcards)
centrada en **aprendizaje significativo**: cada tarjeta presenta como
pista la analogía cotidiana, el ejemplo práctico o el "por qué
importa" de un concepto, y pide recordar el concepto en sí — nunca una
definición de diccionario recitada como respuesta. La prioridad nunca
es "explicar mucho": es conseguir que la persona (a) entienda una idea
concreta, (b) la reconozca en otro contexto, (c) la recuerde con poca
ayuda. Está pensada para que una persona con discapacidad intelectual
pueda repasar un tema de forma **autónoma**.

### 1.1 Qué es y qué no es

**Es:**
- Una herramienta de repaso autónomo entre sesiones o clases.
- Un complemento al trabajo con un profesor o familiar, que prepara el
  contenido de antemano.
- Una PWA instalable, usable sin conocimientos técnicos.

**No es:**
- Un chatbot ni una herramienta con IA generativa integrada. Ver §2.
- Un sistema de evaluación clínica.
- Un registro de datos personales.

### 1.2 Para quién y quién prepara el contenido

- **La persona usuaria** repasa sola las barajas ya preparadas.
- **Apoyo** (familia, docente) pide al agente de IA del proyecto que escriba cada baraja, a partir de un tema o de
  `doc/curriculum/`, y la revisa antes de publicarla.
- **Construcción** mantiene el código.

El detalle de cada papel está en [`roles.md`](roles.md).

### 1.3 Refuerzo: repetición y fidelidad al temario

El aprendizaje significativo (§1) no es solo "explicarlo bien una
vez". Se apuntala con dos mecanismos deliberados en el diseño de las
barajas:

- **Repetición, pura y con variaciones**: un concepto clave de un
  tema (una definición, una fecha, un autor) puede — y debe —
  reaparecer en más de una tarjeta y en más de una baraja del mismo
  tema o curso. A veces de forma literal (la misma pregunta casi
  igual, para consolidar memoria); a veces variada (la misma idea con
  otro ejemplo o desde otro ángulo, para tejer varias conexiones a la
  misma idea). No es un fallo de diseño ni contenido "redundante que
  sobra": es refuerzo por repetición, una técnica de aprendizaje real.
  La revisión (`guia-interna-crear-barajas.md` §4) no descarta una tarjeta
  solo por parecerse a otra — descarta una que repite sin aportar
  ningún matiz, ejemplo o contexto nuevo.
- **Fidelidad al temario**: cuando existe un temario de referencia (un
  `doc/curriculum/**/*.md`, un `# Índice` en un `config.md`, o el
  currículo oficial de la asignatura y el curso), las barajas se ciñen
  a esos puntos exactos en vez de derivar hacia temas adyacentes que
  "quedan bien" pero no forman parte de lo que se estudia en ese
  curso. Ajustarse al temario real es, en sí mismo, una forma de
  apuntalar el aprendizaje significativo: el contenido coincide con lo
  que la persona usuaria necesita repasar de verdad.

Ver "Generating deck content" en `CLAUDE.md` para cómo se aplica esto
al escribir o ampliar una baraja.

### 1.4 Autoevaluación al final de cada tema

Cada tema de una asignatura dividida en temas (el `topicGroup` de
`decks/manifest.json`) termina con un **test de autoevaluación**. Sirve
para que la persona usuaria compruebe, sin presión y sin nota, si ha
retenido lo esencial del tema antes de pasar al siguiente.

- **Opt-in por tema**: la autoevaluación se crea solo para los temas cuyo
  material está subido y verificado. El tema se marca con `"selfTest": true`
  en sus entradas de `decks/manifest.json`; sin esa marca no hay test ni
  tarjeta en la pantalla de temas. `scripts/checks/check.js` §13 valida la forma de
  cada test declarado y avisa de los ficheros sueltos que ningún tema
  reclama.
- **Del mismo temario**: las preguntas salen solo del contenido de ese
  tema (la fuente fotografiada o su `doc/revision-*/`), nunca de temas
  vecinos (§1.3).
- **Lectura Fácil**: las mismas reglas de §4 — frases cortas, una idea
  por frase, vocabulario cotidiano.
- **Sin castigo**: el resultado no bloquea ningún tema ni borra el
  progreso (§3).
- **Variedad de formatos**: selección única, verdadero o falso,
  completar con una palabra, unir parejas y clasificar en categorías,
  en vez de un test de solo opción múltiple.
- **Corrección visible y por partes**: al comprobar, cada fallo se marca
  con un color que **no es el rojo** (azul de foco en el tema) además
  del símbolo y del texto "Revisa", para localizarlo de un vistazo. Los
  aciertos quedan en verde y bloqueados.
- **Marcado dentro de la pregunta**: cuando la respuesta es incorrecta, la
  opción elegida y la correcta se colorean **en la propia pregunta** (la
  elegida en azul con ✘, la correcta en verde con ✔), para poder compararlas
  sin leer el aviso de abajo. En las preguntas de campo (completar, unir) el
  campo queda marcado y la respuesta correcta se escribe al lado.
- **Tres salidas tras corregir**: "Corregir solo los errores" reabre solo
  las preguntas falladas y deja bloqueadas las acertadas; "Repetir"
  empieza el test completo de nuevo; "Terminar" cierra la autoevaluación y
  vuelve a la pantalla desde la que se llegó (el mismo destino que
  "Volver"). Cualquier autoevaluación nueva debe tener las tres.
  "Terminar" aparece **siempre que el test está comprobado**, haya fallos o
  no: quien suspende también tiene que poder salir. Con todas las respuestas
  correctas el foco pasa a "Terminar" (el paso natural es cerrar, no repetir)
  y al reabrir el test ("Repetir" o "Corregir solo los errores") "Terminar"
  se oculta otra vez. Al reabrir una pregunta fallada **se oculta la
  respuesta** (la ✔ verde y el texto con la solución): solo queda el ✘ sobre
  lo que el alumno eligió, para que la vuelva a hacer en vez de copiarla.
- **Comparación de texto escrito**: la respuesta tecleada se compara sin
  acentos, sin mayúsculas y sin espacios (cadena «raw»). "Físico",
  "fisico" y " F ís ico " son la misma respuesta. Las opciones de
  desplegable o selección se comparan tal cual.

El formato del fichero (`autoevaluacion.json`) está en `tecnico.md` §4.3.

## 2. Sin IA generativa en el producto

**Memofun no incluye ningún chatbot, generación de contenido en
directo, ni integración con ninguna API de IA — en ningún punto del
código.** El contenido de las barajas lo escribe directamente el
agente de IA de programación (Claude Code u otro) que construye y
mantiene este repositorio, como parte del rol de apoyo/construcción
(ver `roles.md`), nunca en tiempo real ni desde el navegador de quien
estudia. Las razones:

- **Determinismo y accesibilidad**: una persona con discapacidad
  intelectual necesita una interfaz predecible; una IA generativa
  invocada en directo no lo es (respuestas distintas cada vez,
  posibilidad de contenido inadecuado sin revisión).
- **Sin coste, sin cuenta, sin API key — ni siquiera en el repositorio**:
  el proyecto no gestiona ninguna clave de API en ningún sitio. Pedir
  una a quien estudia (o depender de una para desplegar el sitio)
  contradice el principio de "gratis, sin fricción, sin barreras
  técnicas".
- **Revisión antes de publicar**: todo el contenido que llega a
  `decks/` se revisa (por quien lo pidió, o por el propio agente que
  lo escribió) antes de añadirlo a `decks/manifest.json` — ver
  `guia-interna-crear-barajas.md` §4.

Esta decisión ha evolucionado dos veces, siempre en la misma
dirección — menos superficie de IA en el producto, no más:

1. Una versión inicial tenía un formulario donde el propio usuario
   pegaba su API key de Gemini en el navegador. Se quitó al alinear el
   proyecto con el resto de la familia (Apptonomia, Calculia,
   Okeymoney, Sinonimia, Teclatlon), que comparten la regla de "sin IA
   generativa en el producto".
2. Una versión posterior tenía `scripts/generate.js`, una herramienta
   de construcción offline que sí llamaba a la API REST de Gemini
   (con una clave del desarrollador, nunca del usuario). Se eliminó
   también: el contenido se escribe ahora directamente por el agente
 de IA que trabaja en este repositorio, sin ninguna llamada a una
 API externa en ningún archivo del proyecto — ver "Generating deck
 content" en `CLAUDE.md`.

## 3. El repaso

- Las tarjetas salen **siempre en el orden de la baraja**: ese orden es la secuencia de aprendizaje. No hay botón de
  orden aleatorio ni inverso.
- No se corrige tarjeta a tarjeta. Se puede dar tantas vueltas como se quiera.
- Una pasada completa da una estrella. Cada baraja da la suya una vez por sesión.
- Las estrellas viven **solo en la sesión de estudio** (`sessionStorage`). Una visita nueva empieza en 0: no hay una
  puntuación permanente que sirva de excusa para no volver.

## 4. Lectura fácil en una tarjeta

Además de [`accesibilidad.md`](accesibilidad.md) §2:

- **`question` es la pista**: de 2 a 4 frases de 12 palabras como máximo, y una pregunta final corta. **`answer` es el
  concepto**: de 1 a 6 palabras, no una frase.
- **Un solo concepto nuevo por tarjeta**, anclado en una imagen cotidiana antes de nombrarlo. Nunca una comparación
  entre dos ideas abstractas que la persona aún no conoce.
- Un tema con muchos nombres seguidos, como los movimientos literarios, necesita más tarjetas y más pequeñas, no
  comprimirlas.
- El detalle por nivel (`principiante`, `intermedio`, `avanzado`) está en
  [`guia-interna-crear-barajas.md`](guia-interna-crear-barajas.md) §8.

## 5. Tono divertido y datos curiosos

Aprender algo debe dar gusto, no obligación. Cada tarjeta se escribe
como quien le cuenta algo interesante a un amigo, no como un manual:

- **Tono cálido y con gracia**: comparaciones simpáticas, detalles
  pintorescos, un punto de humor amable. Nunca sarcasmo, ironía, ni
  juegos de palabras o dobles sentidos — chocan con la Lectura Fácil
  (§4): quien lee de forma literal necesita que lo escrito signifique
  exactamente lo que dice.
- **Datos curiosos**: cuando encaja de forma natural con el tema, la
  pista en `question` teje un "¿Sabías que...?" sorprendente o
  pintoresco, para anclar mejor el aprendizaje significativo y hacerlo
  memorable. Nunca se fuerza uno si el tema no da pie a ello, nunca a
  costa de la claridad, y nunca en `answer`.
- Esto se aplica al escribir el contenido (regla obligatoria para el
  agente de IA, ver "Generating deck content" en `CLAUDE.md`) y a la
  revisión antes de publicar: una tarjeta con tono plano o de examen se
  reescribe, no se publica así.

## 6. Recompensas y qué se guarda

La política es la de [`spec.md`](spec.md) §2.6. Lo propio de Memofun:

- **Estrellas**: una por baraja repasada, solo durante la sesión (§3).
- **Logros**: *Primera estrella* (1 estrella), *Diez estrellas* (10), *Otra vuelta* (una baraja repasada otra vez),
  *Diez barajas* (10 distintas), *Baraja grande* (20 tarjetas o más) y *Asignatura completa* (todas las barajas de una
  asignatura).
- **Aviso**: una sola vez, en la pantalla final de la baraja que lo consigue. Los que salen de progreso anterior se
  guardan en silencio al abrir la portada.
- **Línea de progreso**: "Ya tienes X estrellas · A por las Y estrellas". Y es el siguiente múltiplo de 5.
- **En el dispositivo** se guardan las barajas terminadas (`completado`) y los logros con su fecha
  (`memofun:achievements`). Se borran juntos.

## 7. Sencillez para quien estudia

- Para estudiar no hacen falta conocimientos técnicos, cuenta, clave ni instalar nada.
- **La pantalla final de una baraja no tiene botón de salida.** El enlace de vuelta de la cabecera lleva a la pantalla
  de la que venía la persona: el tema, si abrió la baraja desde uno, o el inicio. Sigue donde estaba y decide qué
  estudiar después.
- **La tarjeta de una baraja no dice cuántas tarjetas tiene.** Un número solo convierte la baraja en una cifra que
  juzgar. En su lugar invita a practicarla. Quien la prepara sí conoce el tamaño: de 8 a 15 tarjetas por sesión
  (`amount`, en `decks/manifest.json`).
- No hay voz: todo se lee y se ve.

## 8. Qué hay en cada sitio

| Sitio | Para quién | Qué permite |
|---|---|---|
| `index.html` | Persona usuaria | Elegir una baraja ya preparada |
| `tools/study/` | Persona usuaria | Repasar la baraja, tarjeta a tarjeta |
| `tools/autoevaluacion/` | Persona usuaria | Hacer el test de un tema (§1.4) |
| Cajón del engranaje | Todas | Tamaño del texto, tema, idioma y borrado del progreso |
| `importar/` | Apoyo | Repasar una baraja propia en `.json` sin publicarla |
| Agente de IA del proyecto | Apoyo y construcción | Escribir una baraja nueva para revisarla antes de publicar |

## 9. Lo que Memofun no hace

Además de los límites comunes ([`spec.md`](spec.md) §2):

| No | Por qué |
|---|---|
| Pedir una clave de API a quien estudia | El contenido ya está escrito y revisado (§2) |
| Corregir cada tarjeta con "bien" o "mal" | El repaso es libre (§3) |
| Evaluar clínicamente | Es una herramienta de estudio |
| Enseñar el número de tarjetas de una baraja | No ayuda a decidir si empezar (§7) |

## 10. Cuándo un cambio está bien

Además de [`spec.md`](spec.md) §4: las tarjetas nuevas dan una pista significativa, piden un concepto corto y cumplen
§4 y §5.
