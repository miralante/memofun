# <img src="assets/img/logo.svg" alt="" height="40"> Memofun

> 🌐 **Otros idiomas:** [English](README.md)
>
> 🚀 **Pruébalo en vivo:** [memofun.apptonomia.uk](https://memofun.apptonomia.uk/)

[![Licencia GNU AGPL v3.0](https://img.shields.io/badge/licencia-AGPL--3.0-blue.svg)](LICENSE)
[![Sin dependencias](https://img.shields.io/badge/dependencias-ninguna-success.svg)](#-caracter%C3%ADsticas)
[![Sitio estático](https://img.shields.io/badge/build-ninguno-informational.svg)](#-caracter%C3%ADsticas)
[![PWA](https://img.shields.io/badge/PWA-instalable-5A0FC8.svg)](manifest.json)
[![i18n](https://img.shields.io/badge/i18n-es%20%7C%20en-yellow.svg)](#-documentaci%C3%B3n-del-proyecto-biling%C3%BCe)
[![CI](https://img.shields.io/badge/CI-node%20scripts%2Fcheck.js-blue.svg)](.github/workflows/validate.yml)
[![Pacto del colaborador](https://img.shields.io/badge/Pacto%20del%20colaborador-2.1-4baaaa.svg)](CODE_OF_CONDUCT.es.md)

Memofun es una app de tarjetas de memoria para practicar con **aprendizaje significativo**:
cada tarjeta explica un concepto con una analogía cotidiana, un ejemplo práctico o el "por
qué importa", nunca con una definición de diccionario. No tiene build, ni backend, ni cuentas,
y **ninguna API de IA en ningún punto del código**. Las barajas se escriben de antemano y se
publican como JSON estático, en formato propio.

- 🌐 **Aplicación**: [memofun.apptonomia.uk](https://memofun.apptonomia.uk/)
- 📦 **Repositorio**: [github.com/miralante/memofun](https://github.com/miralante/memofun)
- 💻 **Ejecutar en local**: abre `index.html` en un navegador, o sirve la carpeta con
  cualquier servidor estático (`npx serve .` / `python -m http.server 8080`).

---

## 📖 Acerca de

Memofun es una **app de tarjetas de estudio para repasar de forma autónoma**: la persona
usuaria elige una tarjeta, la gira y escucha la respuesta si quiere. Terminar una baraja
suma una ⭐, guardada solo en el dispositivo. Las barajas las prepara una persona de apoyo
(familia o docente). La definición del producto está en [`doc/es/producto.md`](doc/es/producto.md) §1.

Memofun es una de las siete apps de la suite **Miralante**; ver
[🌐 La suite Miralante](#-la-suite-miralante--proyectos-del-grupo) más abajo.

---

## 🎯 Objetivos

- 🃏 **Abrir cada tarjeta con una analogía o un ejemplo concreto**, no con el término.
- 🪶 **Mantenerse sin dependencias y sin build**: HTML, CSS y JavaScript puros.
- 🌐 **Mantenerse bilingüe**: el español es la fuente de verdad; el inglés mantiene paridad en la interfaz.
- 🔒 **Guardar el progreso en el dispositivo**: las estrellas viven en `localStorage`.
- 📦 **Funcionar sin conexión** como PWA.
- 🚫 **No incluir ninguna integración con API de IA**, ni en build ni en ejecución: ver [`doc/es/producto.md`](doc/es/producto.md) §2.

Cada objetivo está respaldado por una sección de [`doc/es/spec.md`](doc/es/spec.md).

---

## 👥 Audiencia y roles

Memofun está pensada para el usuario/persona tipo: quien quiera repasar un tema en tarjetas cortas y autónomas, en su propio dispositivo. Los tres roles están definidos una sola vez, en [`doc/es/roles.md`](doc/es/roles.md). Para este repositorio:

| Rol | Qué hace aquí |
|---|---|
| 👤 **Persona usuaria** | Abre la app y repasa las barajas que ya están preparadas. |
| ❤️ **Apoyo** | Pide al agente de IA una baraja, la revisa y la publica. Ver [`CONTRIBUTING.es.md`](CONTRIBUTING.es.md). |
| 💻 **Construcción** | Mantiene el código, revisa las pull requests y despliega. Empieza por [`doc/es/tecnico.md`](doc/es/tecnico.md). |

---

## ✨ Características

- 🗂️ **Rejilla de barajas** en la pantalla de inicio: eliges una y la repasas.
- 🔊 **Repaso con tarjetas**: tocar para girar, flechas para moverse, audio bajo demanda. Sin cronómetro y sin corrección bien/mal.
- ♿ **Accesibilidad**: botones grandes, alto contraste, tipografía legible, navegación por teclado, movimiento reducido.
- 🌍 **Español e inglés** en toda la interfaz, y uso sin conexión una vez instalada.

Cómo está construida la app: [`doc/es/tecnico.md`](doc/es/tecnico.md).

---

## 📚 Documentación del proyecto (bilingüe)

Empieza por este índice y abre el documento que responde a tu pregunta.

| Quiero… | Leer |
|---|---|
| Conocer los principios generales de la suite | [`doc/es/spec.md`](doc/es/spec.md) |
| Entender qué es Memofun y para quién es | [`doc/es/producto.md`](doc/es/producto.md) |
| Ver el diseño y la interfaz | [`doc/es/diseno.md`](doc/es/diseno.md) |
| Conocer las reglas de accesibilidad y a la persona usuaria | [`doc/es/accesibilidad.md`](doc/es/accesibilidad.md) |
| Saber quién hace qué | [`doc/es/roles.md`](doc/es/roles.md) |
| Ver cómo está construida la app | [`doc/es/tecnico.md`](doc/es/tecnico.md) |
| Crear y publicar una baraja | [`doc/es/guia-interna-crear-barajas.md`](doc/es/guia-interna-crear-barajas.md) |
| Crear una baraja con una IA de chat sin acceso al repo | [`doc/es/guia-chat-ia-crear-barajas.md`](doc/es/guia-chat-ia-crear-barajas.md) |
| Añadir o cambiar un idioma | [`doc/es/i18n.md`](doc/es/i18n.md) |
| Saber cómo se despliega | [`CI-CD.md`](CI-CD.md) |
| Ver todos los documentos | [`doc/es/indice.md`](doc/es/indice.md) |

La versión en inglés de cada documento está en `doc/en/` (índice: [`doc/en/index.md`](doc/en/index.md)).

### 📄 Otros documentos del repo

| Documento | Para quién |
|---|---|
| [`CONTRIBUTING.es.md`](CONTRIBUTING.es.md) | Cualquiera que quiera contribuir |
| [`CODE_OF_CONDUCT.es.md`](CODE_OF_CONDUCT.es.md) | Pacto del colaborador (Contributor Covenant 2.1) |
| [`CLAUDE.md`](CLAUDE.md) | Agentes de IA: flujo operativo y aprobaciones |
| `config.md` | Punto de entrada del mantenedor para crear barajas |

---

## 🛠️ Añadir o ampliar contenido

Para preparar una baraja, pídesela al agente de IA de programación que trabaja en este
repositorio. El agente escribe las tarjetas según las reglas de [`CLAUDE.md`](CLAUDE.md),
crea el JSON y lo añade a `decks/manifest.json`. Revisa el contenido antes de publicarlo.
El proceso completo está en [`doc/es/guia-interna-crear-barajas.md`](doc/es/guia-interna-crear-barajas.md).

---

## ✅ Validar cambios

```bash
node scripts/checks/check.js
```

No hace falta `npm install`: el script solo usa la biblioteca estándar de Node. Si cambias
un archivo cacheado por `sw.js`, sube también `VERSION` y ejecuta
`node scripts/checks/check-version-bump.js`. La lista completa de controles está en
[`CLAUDE.md`](CLAUDE.md).

---

## ☁️ Despliegue

Este proyecto es un sitio totalmente estático (HTML/CSS/JS, sin necesidad de paso de build para ejecutarlo), por lo que se publica directamente en **[Cloudflare Workers (static assets)](https://developers.cloudflare.com/workers/static-assets/)** mediante su integración nativa con GitHub. Las cabeceras de seguridad HTTP están en [`_headers`](_headers) y los metadatos del proyecto en [`wrangler.toml`](wrangler.toml). Consulta [`CI-CD.md`](CI-CD.md) para el runbook completo (rebuild, rollback, dominio propio, rotación de credenciales).

---

## 🛡️ Seguridad

Este proyecto es un sitio estático puramente del lado del cliente: sin backend, sin base de datos, sin telemetría y sin runtime de terceros. El modelo de amenaza es, esencialmente, «lo que una página maliciosa sin conexión podría hacer sobre el mismo origen», algo que el navegador ya aísla. Consulta [`SECURITY.es.md`](SECURITY.es.md) (o [`SECURITY.md`](SECURITY.md)) para saber cómo reportar de forma privada un posible problema.

---

## 📄 Licencia

GNU AGPL v3.0 — ver [`LICENSE`](LICENSE).

Memofun publica **dos** licencias, una por tipo de activo:

- El **código** (HTML, CSS, JS) está bajo **GNU AGPL v3.0** (ver [`LICENSE`](LICENSE)).
- El **contenido de las barajas** (preguntas y respuestas) está bajo **CC BY-SA 4.0**, salvo que una baraja indique lo contrario.

---

## 🤝 Contribuir

Las issues y las pull requests son bienvenidas. Consulta [`CONTRIBUTING.es.md`](CONTRIBUTING.es.md) para el flujo de trabajo (y [`CONTRIBUTING.md`](CONTRIBUTING.md) para la versión en inglés). Se espera que todas las personas participantes sigan [`CODE_OF_CONDUCT.es.md`](CODE_OF_CONDUCT.es.md).

---

## 🧹 Mantenimiento

`node_modules` y los artefactos de compilación están ignorados por git y nunca se suben al repositorio. Para limpiar la caché PWA local durante el desarrollo, desregistra el service worker desde DevTools (`Application → Service workers → Unregister`) y borra los datos del sitio.

---

## 🙏 Créditos

La regla "sin IA en el producto" de Memofun se hereda de [`spec.md`](../apptonomia/doc/es/spec.md)
de Apptonomia. El contenido de las barajas lo escribe el agente de IA que trabaja en este
repositorio, según las reglas de [`CLAUDE.md`](CLAUDE.md) y los requisitos de tono y lectura
fácil de [`doc/es/producto.md`](doc/es/producto.md) §5. La biblioteca de currículo de `doc/curriculum/`
se construye a partir del currículo español de la Comunidad de Madrid y del English National
Curriculum (DfE), y de las rutas vocacionales Entry Level y BTEC Level 2.

---

## 🌐 La suite Miralante — proyectos del grupo

Memofun es una de las **siete apps** de la suite **Miralante**. Apptonomia es el portal
que presenta la suite; las apps son iguales, cada una con su propio repositorio.

| Proyecto | Qué es | Repositorio |
|---|---|---|
| **Apptonomia** *(portal — landing, no es app)* | Landing que presenta la suite Miralante | [github.com/miralante/apptonomia](https://github.com/miralante/apptonomia) |
| [Calculia](https://calculia.apptonomia.uk/) | Cálculo y razonamiento lógico | [github.com/miralante/calculia](https://github.com/miralante/calculia) |
| [Ludia](https://ludia.apptonomia.uk/) | Juegos adaptados con reglas, ejercicios y partidas | [github.com/miralante/ludia](https://github.com/miralante/ludia) |
| **Memofun** *(este repo)* | Tarjetas de memoria con aprendizaje significativo | [github.com/miralante/memofun](https://github.com/miralante/memofun) |
| [Okeymoney](https://okeymoney.apptonomia.uk/) | Finanzas personales y autonomía cotidiana | [github.com/miralante/okeymoney](https://github.com/miralante/okeymoney) |
| [Routime](https://routime.apptonomia.uk/) | Actividades para rutinas y vida cotidiana | [github.com/miralante/routime](https://github.com/miralante/routime) |
| [Sinonimia](https://sinonimia.apptonomia.uk/) | Diccionario en lectura fácil | [github.com/miralante/sinonimia](https://github.com/miralante/sinonimia) |
| [Teclatlon](https://teclatlon.apptonomia.uk/) | Mecanografía con el teclado físico | [github.com/miralante/teclatlon](https://github.com/miralante/teclatlon) |
