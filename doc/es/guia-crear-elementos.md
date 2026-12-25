# Guía para crear actividades / barajas

> **Cómo diseñar y construir una baraja nueva en Memofun.**
>
> Las "actividades" de Memofun son **barajas**: ficheros JSON que
> describen una secuencia de tarjetas. Hay exactamente **una actividad
> de renderizado** (`tools/study/`) que sabe cómo reproducir
> cualquier baraja bien formada; el trabajo pedagógico ocurre al
> escribir la propia baraja.
>
> Este documento **no** duplica la guía pedagógica canónica del
> suite; apunta a ella y solo recoge lo específico de Memofun. Si
> una regla aquí entra en conflicto con la guía canónica o con
> `tecnico.md`, `tecnico.md` gana.

---

## 1. La guía pedagógica canónica

Las técnicas didácticas, de gamificación, de persuasión y de
neuromarketing completas que comparten todas las apps de la suite
de Apptonomia viven en la guía canónica de **Apptonomia** en
[`guia-crear-elementos.md`](https://github.com/miralante/apptonomia/blob/main/doc/es/guia-crear-elementos.md).

Léela antes de diseñar nada. Cubre (entre otras cosas):

- Principios para definir objetivos de aprendizaje y adaptar el contenido al público.
- Pautas de accesibilidad y comprensión para las consignas y la interacción.
- Una secuencia de pistas, respuesta al error y refuerzo respetuoso.
- Gamificación y persuasión responsables, sin presión ni penalizaciones.
- Una lista de comprobación antes de publicar.

## 2. Lo específico de Memofun (barajas, no actividades)

### 2.1 Una actividad, muchas barajas

No crees una carpeta nueva en `tools/` para cada tema. Crea un
fichero JSON de baraja en `tools/study/<curso>/<nivel>/<tema>.json` y
deja que la actividad existente `tools/study/` la renderice. Las
carpetas de "actividad" nuevas solo deberían aparecer para modos de
juego genuinamente nuevos (modo quiz, juego con tiempo, etc.) y
deben consensuarse con el rol de build antes de añadirse.

### 2.2 La regla "el anverso es una pista"

El anverso de una tarjeta **nunca** es "¿Cuál es la definición de
X?". Siempre es una pista que ancla el concepto en algo que la
persona ya conoce: una analogía cotidiana, un ejemplo concreto o
un "por qué importa". La tarjeta pide a quien estudia que
**recuerde** el concepto, no que lo **recite**.

Esto forma parte de la regla de "aprendizaje significativo" del
producto (ver [`producto.md`](producto.md) §1). Una tarjeta que incumple
esta regla se rechaza en revisión, por muy correcto que sea su
reverso.

### 2.3 El ancla: la palabra que devuelve el término

Una pista sirve solo si quien estudia puede **volver al término** desde
ella. Para eso el anverso tiene que traer un **ancla**: una palabra que
apunte al término de la respuesta por su raíz o por un sinónimo
cercano.

| Respuesta | Ancla en el anverso | Cómo funciona |
| --- | --- | --- |
| Organización funcional | «se organiza por **funciones**» | misma raíz |
| Organización mixta | «es una **mezcla** de la jerárquica y la funcional» | sinónimo |
| Planificación | «la empresa hace un **plan**» | misma raíz |
| Sector terciario | «**el tercero** de los tres» | orden |
| Microempresa | «**tamaño diminuto**» | prefijo |

Reglas del ancla:

- **Es una pista, no la respuesta.** El ancla puede ser la raíz o un
  sinónimo, pero **nunca el término exacto**: si el anverso dice
  «mixta», la tarjeta ya no tiene nada que preguntar. Y al revés, si el
  anverso dice «job» para «empleo», la persona tiene que traducar.
- **El ancla va en el anverso, no solo en la analogía de `<mark>`.** La
  analogía es una pista visual; el ancla es la palabra que devuelve el
  término.
- **El ancla va subrayada.** La palabra que devuelve el término se
  marca en el anverso con `<u></u>` y sale subrayada en el color de
  acento. Son dos señales distintas y complementarias: la píldora de
  `<mark>` marca la analogía (la imagen) y el subrayado marca el ancla
  (la palabra). Un anverso sin `<u>` es un anverso sin ancla visible.
- **El ancla puede estar en la pregunta final**, cuando es una
  referencia hacia atrás («¿Cómo se llama **el peso de todo eso**?»):
  ahí la pregunta está pidiendo el nombre del ancla. Pero si la palabra
  sale ya antes en la pista, entonces no da ninguna pista y la tarjeta
  se regala.
- **El verbo vale como ancla del sustantivo.** «la empresa **organiza**
  el trabajo» ancla «Organización»; «el jefe **dirige** al equipo»
  ancla «Dirección». Es la misma palabra que la persona usaría después
  al hablar del tema.
- **Una respuesta de dos partes necesita un ancla por parte.**
  «Elementos materiales y humanos» se ancla con «medios» (materiales)
  y «personas» (humanos); «Dirigir, controlar y supervisar», con «pone
  el rumbo», «vigila» y «revisa».
- **En una tarjeta de clasificación, el ancla es la posición o el
  criterio**: «el primero de los tres», «está en el medio», «su tamaño
  es enorme».

Cómo se comprueba: `node scripts/checks/audit-deck-anchors.js decks/<curso>`
marca las tarjetas sin ancla (regla R4) y las que regalan la respuesta
(regla R3). Con `--ancla-marcada` comprueba además que el ancla esté
subrayada (R5) y que lo subrayado apunte de verdad al término (R6).
El detector es solo un punto de partida — su mapa de
sinónimos cubre el vocabulario del curso que se está revisando y hay
que confirmar cada caso a mano.

### 2.4 Repetición con variación

Un concepto clave puede — y debe — reaparecer en más de una tarjeta
y más de una baraja para el mismo tema/curso. A veces de forma
literal (casi la misma pregunta, para consolidar memoria); a veces
variada (la misma idea con un ejemplo o ángulo distinto). La
revisión no descarta una tarjeta solo por parecerse a otra;
descarta una tarjeta que se repite sin aportar ningún matiz,
ejemplo o contexto nuevo.

### 2.5 Convenciones de curso y nivel

Las barajas viven en
`tools/study/<locale>/<curso>/<nivel>/<tema>.json`. Añadir un curso
nuevo (un currículo nuevo) o un nivel nuevo (un año escolar más)
sigue el patrón de carpetas existente; consulta
[`actividades.md`](actividades.md) §2 para los cursos que se
distribuyen ahora.

### 2.6 La imagen de la tarjeta muestra la pista, no el concepto

Cuando una tarjeta lleva imagen, la imagen **ilustra la pista** —la
analogía o el ejemplo que va marcado en el anverso—, no el concepto
que hay que recordar. Si la pista dice "es como un rascacielos", la
foto es un rascacielos; si dice "es como un kiosco en la esquina", la
foto es un kiosco en una esquina. Mostrar el concepto (un edificio
de oficinas para "empresa mediana") repite lo que el anverso ya dice
en texto y no ayuda a recordar nada.

Dos trampas que ya han costado imágenes:

- **La miniatura de un PDF es la portada del documento, no su
  contenido.** Buscar "planetas" en Wikimedia devuelve a menudo
  documentos escaneados; su miniatura es la portada (un título, un
  sello, un texto) y no sirve de ilustración. Descarta a mano todo
  candidato cuyo `source` termine en `.pdf`, `.tif` o `.djvu`.
- **La descripción de la fuente puede no describir la imagen.** En
  Commons, un archivo puede acompañar a una ficha que habla de otra
  cosa (la ficha de un edificio de seis pisos con la foto de su
  portal). El `alt` tiene que describir lo que la imagen muestra de
  verdad, y eso solo se comprueba mirando la imagen.

Por eso la imagen se mira siempre antes de darla por buena: que
exista, pese bien y no supere los 200 KB no significa que ilustre la
tarjeta. Y como en pantalla la miniatura es pequeña (140 px), la
composición importa: un tema legible a ese tamaño (un rascacielos
entero, un cartel, una fachada) y no un plano imposible de leer.

## 3. La receta técnica

El esquema JSON de la baraja, las reglas de validación y la lista
de comprobación de publicación se describen en
[`tecnico.md`](tecnico.md) §3. El flujo del rol de apoyo con un
asistente de IA que tiene acceso al repositorio está en
[`guia-interna-crear-barajas.md`](guia-interna-crear-barajas.md);
con un chat de IA suelto, en
[`guia-chat-ia-crear-barajas.md`](guia-chat-ia-crear-barajas.md).

## 4. Lista de comprobación antes de abrir un PR

- [ ] Fichero JSON de baraja creado en la carpeta correcta de
      curso / nivel.
- [ ] Cada anverso es una **pista**, no una definición para
      recitar.
- [ ] Cada reverso es **una frase** en vocabulario de lectura
      fácil.
- [ ] Cada anverso trae un **ancla**: una palabra que devuelve el
      término de la respuesta (raíz o sinónimo), sin escribir el
      término exacto (§2.3), y **subrayada** con `<u></u>`.
- [ ] La repetición, cuando aparece, añade un matiz o ejemplo
      nuevo.
- [ ] El número de tarjetas es realista para una sesión (objetivo
      8–15 tarjetas por baraja en la primera publicación; barajas
      largas se pueden partir).
- [ ] Cada imagen muestra **la pista** de su tarjeta (la analogía
      marcada), se ha **mirado** antes de darla por buena y su
      `alt` describe lo que se ve de verdad.
- [ ] Baraja revisada en voz alta con la persona (o con alguien
      haciendo de persona) antes de publicar.
- [ ] `node scripts/checks/check.js` pasa.
- [ ] Caché del service worker: `VERSION` subida en `sw.js` si la
      nueva baraja debe estar disponible sin conexión (por
      defecto: sí).

## 5. Ver también

- Guía pedagógica canónica (Apptonomia):
  [guia-crear-elementos.md](https://github.com/miralante/apptonomia/blob/main/doc/es/guia-crear-elementos.md).
- Creación interna de barajas con IA:
  [`guia-interna-crear-barajas.md`](guia-interna-crear-barajas.md).
- Creación de barajas con chat de IA:
  [`guia-chat-ia-crear-barajas.md`](guia-chat-ia-crear-barajas.md).
- Receta técnica: [`tecnico.md`](tecnico.md) §3.
- Reglas innegociables del producto: [`spec.md`](spec.md).
- Catálogo de barajas: [`actividades.md`](actividades.md).
