#!/usr/bin/env node
/*
 * Propone la PALABRA ANCLA de cada tarjeta: la palabra del anverso que
 * devuelve el término de la respuesta (guia-crear-elementos.md §2.3) y que
 * hay que subrayar con `<u>`.
 *
 * NO modifica ningún fichero de baraja. Solo informa por consola y deja
 * `audit-out/anclas-propuestas.json` con la propuesta de cada tarjeta.
 *
 * Reutiliza los mapas y la lógica de `audit-deck-anchors.js` (mismo módulo,
 * sin duplicar vocabulario). Mejoras sobre el auditor:
 *   - Busca también sinónimos de VARIAS PALABRAS ("red interna", "punto de
 *     recogida"), que el auditor no ve porque parte el anverso en palabras.
 *   - Prioriza la coincidencia por RAÍZ morfológica sobre el sinónimo.
 *   - Distingue la coincidencia que está en texto plano de la que cae
 *     dentro de la analogía de `<mark>` (la analogía NO cuenta como ancla:
 *     el ancla tiene que estar en el anverso, no solo en la analogía).
 *
 * Uso:
 *   node scripts/content/propose-anchors.js decks/fpb_sa_1_tecnicas-administrativas-basicas
 *   node scripts/content/propose-anchors.js decks/fpb_sa_1_tecnicas-administrativas-basicas --json
 *   node scripts/content/propose-anchors.js decks/... --salida=audit-out/anclas/mi-tema.json
 */

'use strict';

var fs = require('fs');
var path = require('path');
var auditor = require('../checks/audit-deck-anchors.js');

var ROOTS = auditor.ROOTS;
var SYNONYMS = auditor.SYNONYMS;
var EMPTY_WORDS = auditor.EMPTY_WORDS;
var GENERIC_WORDS = auditor.GENERIC_WORDS;
var rootOf = auditor.rootOf;
var collectDecks = auditor.collectDecks;

var args = process.argv.slice(2).filter(function (a) {
  return a !== '--json' && a.indexOf('--salida=') !== 0;
});
var base = args[0];
var output = 'audit-out/anclas-propuestas.json';
process.argv.slice(2).forEach(function (a) {
  if (a.indexOf('--salida=') === 0) output = a.slice('--salida='.length);
});
if (!base) {
  console.error('Falta la carpeta de barajas. Ejemplo:\n' +
    '  node scripts/content/propose-anchors.js decks/fpb_sa_1_tecnicas-administrativas-basicas');
  process.exit(1);
}
var OUT_DIR = path.resolve(__dirname, '..', '..', 'audit-out');

/* Quita las etiquetas y devuelve el texto plano con la MISMA separación de
 * palabras que usa el auditor (para que raíz y sinónimos casen igual). */
function plain(texto) {
  return texto.replace(/<mark>[\s\S]*?<\/mark>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/* Trocea el anverso en: texto plano + zonas dentro de `<mark>` (analogía). */
function zones(q) {
  var out = [];
  var re = /<mark>([\s\S]*?)<\/mark>/g;
  var last = 0;
  var m;
  while ((m = re.exec(q)) !== null) {
    if (m.index > last) out.push({ txt: q.slice(last, m.index), mark: false });
    out.push({ txt: m[1], mark: true });
    last = re.lastIndex;
  }
  if (last < q.length) out.push({ txt: q.slice(last), mark: false });
  return out;
}

/* Palabras de contenido de la respuesta. */
function answerWords(a) {
  return auditor.norm(a).split(' ').filter(function (w) {
    return w.length > 2 && EMPTY_WORDS.indexOf(w) === -1;
  });
}

/* Todas las sinónimos de una palabra, incluidos los de varias palabras. */
function synonymsOf(aw) {
  var sin = SYNONYMS[aw] || [];
  var extra = Object.keys(SYNONYMS).filter(function (k) {
    return SYNONYMS[k].indexOf(aw) !== -1;
  }).map(function (k) { return k; });
  return sin.concat(extra);
}

/* Busca una frase (o palabra) dentro de un texto plano, sin acentos ni
 * mayúsculas, devolviendo la posición en el texto ORIGINAL (para poder
 * marcar el rango exacto). */
function findPhrase(texto, plainText, frase) {
  var f = frase.toLowerCase()
    .replace(/[áéíóúüñ]/g, function (c) {
      return { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ü': 'u', 'ñ': 'n' }[c];
    });
  var p = plainText.toLowerCase();
  var fromIndex = 0;
  while (true) {
    var i = p.indexOf(f, fromIndex);
    if (i === -1) return null;
    /* Que sea palabra completa por los dos lados. */
    var antes = i === 0 ? ' ' : p.charAt(i - 1);
    var afterIndex = p.charAt(i + f.length);
    if (!/[a-z0-9áéíóúüñ]/i.test(antes) && !/[a-z0-9áéíóúüñ]/i.test(afterIndex || ' ')) {
      return { inicio: i, fin: i + f.length };
    }
    fromIndex = i + 1;
  }
}

/* ¿El candidato repite una palabra de la respuesta? entonces NO es un
 * ancla: el término ya está en el anverso (la tarjeta se regala). Se
 * comparan también las variantes de número ("empresa" / "empresas"), pero
 * NO la raíz: «organiza» SÍ ancla «organización» (guia §2.3). */
function repeatsAnswer(w, ans) {
  function forms(x) {
    var out = [x];
    if (/es$/.test(x) && x.length > 3) out.push(x.slice(0, -2));
    if (/s$/.test(x) && x.length > 3) out.push(x.slice(0, -1));
    return out;
  }
  var ws = forms(w);
  return ans.some(function (a) {
    var as = forms(a);
    return ws.some(function (x) { return as.indexOf(x) !== -1; });
  });
}

/* Candidatos de ancla de una tarjeta, ordenados de mejor a peor. */
function candidates(q, a) {
  var zs = zones(q);
  var plainText = zs.map(function (z) { return z.txt; }).join(' ');
  plainText = plainText.replace(/\s+/g, ' ');
  var plainTextNorm = plainText.toLowerCase()
    .replace(/[áéíóúüñ]/g, function (c) {
      return { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ü': 'u', 'ñ': 'n' }[c];
    });

  var res = [];
  var ans = answerWords(a);
  var allAnswerWords = auditor.norm(a).split(' ').filter(function (w) { return w.length > 2; });
  ans.forEach(function (aw) {
    var stem = rootOf(aw);
    /* 1) Misma raíz morfológica: la mejor señal. */
    Object.keys(ROOTS).forEach(function (k) {
      var r = ROOTS[k];
      if (stem.length < 4) return;
      if (r !== stem) return;
      zs.forEach(function (z) {
        var zp = z.txt.toLowerCase()
          .replace(/[áéíóúüñ]/g, function (c) {
            return { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ü': 'u', 'ñ': 'n' }[c];
          });
        zp.split(/[^a-z0-9]+/).forEach(function (w) {
          if (!w) return;
          if (w === aw) return; /* el término exacto regala la respuesta */
          if (repeatsAnswer(w, allAnswerWords)) return;
          if (rootOf(w) !== stem) return;
          res.push({ word: w, type: 'raiz', term: aw, mark: z.mark, zone: z.txt });
        });
      });
    });
    /* 2) Sinónimos: palabra o frase. */
    synonymsOf(aw).forEach(function (s) {
      if (!s) return;
      var sNorm = s.toLowerCase()
        .replace(/[áéíóúüñ]/g, function (c) {
          return { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ü': 'u', 'ñ': 'n' }[c];
        });
      if (!repeatsAnswer(sNorm, allAnswerWords)) {
        zs.forEach(function (z) {
          var zp = z.txt.toLowerCase()
            .replace(/[áéíóúüñ]/g, function (c) {
              return { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ü': 'u', 'ñ': 'n' }[c];
            });
          if (sNorm.indexOf(' ') === -1) {
            if (zp.split(/[^a-z0-9]+/).indexOf(sNorm) === -1) return;
          } else {
            if (zp.indexOf(sNorm) === -1) return;
          }
          res.push({ word: s, type: 'sinonimo', term: aw, mark: z.mark, zone: z.txt });
        });
      }
    });
  });

  /* Dedup + prioridad: raíz > sinónimo; fuera de `<mark>` > dentro. */
  var seen = {};
  var out = [];
  res.forEach(function (c) {
    var k = c.word + '|' + c.term;
    if (seen[k]) { if (!c.mark) seen[k].mark = false; return; }
    seen[k] = c;
    out.push(c);
  });
  out.sort(function (x, y) {
    if (x.mark !== y.mark) return x.mark ? 1 : -1;
    if (x.type !== y.type) return x.type === 'raiz' ? -1 : 1;
    if (x.word.length !== y.word.length) return y.word.length - x.word.length;
    return 0;
  });
  return out;
}

function main() {
  var stat = fs.statSync(base);
  var files = stat.isDirectory() ? collectDecks(base, base, '', []) : [base];
  var out = [];
  files.forEach(function (f) {
    var deck = JSON.parse(fs.readFileSync(f, 'utf8'));
    var cards = deck.cards;
    if (!Array.isArray(cards)) return;
    cards.forEach(function (card, i) {
      var q = card.question || '';
      var a = card.answer || '';
      var cands = candidates(q, a);
      var chosen = cands[0] || null;
      out.push({
        file: path.relative(path.resolve(__dirname, '..', '..'), f),
        idx: i,
        answer: auditor.norm(a),
        proposal: chosen ? chosen.word : null,
        type: chosen ? chosen.type : null,
        insideMark: chosen ? chosen.mark : null,
        candidates: cands.map(function (c) {
          return c.word + '→' + c.term + (c.mark ? ' (mark)' : '');
        })
      });
    });
  });

  var noProposal = out.filter(function (r) { return !r.proposal; });
  var onlyInsideMark = out.filter(function (r) {
    return r.proposal && r.insideMark;
  });

  console.log('Barajas: ' + files.length + ' | tarjetas: ' + out.length);
  console.log('Con ancla propuesta: ' + (out.length - noProposal.length) +
    ' | sin propuesta: ' + noProposal.length +
    ' | solo dentro de <mark>: ' + onlyInsideMark.length);
  console.log('');

  if (!process.argv.includes('--json')) {
    console.log('=== SIN PROPUESTA (revisar a mano) ===');
    noProposal.forEach(function (r) {
      console.log('  [' + (r.idx + 1) + '] ' + path.basename(r.file) + ' — ' + r.answer);
    });
    console.log('');
    console.log('=== PROPUESTA SOLO DENTRO DE <mark> ===');
    onlyInsideMark.forEach(function (r) {
      console.log('  [' + (r.idx + 1) + '] ' + path.basename(r.file) + ' — ' +
        r.answer + ' → ' + r.proposal);
    });
  }

  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  var destino = path.resolve(__dirname, '..', '..', output);
  var destDir = path.dirname(destino);
  if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
  fs.writeFileSync(destino,
    JSON.stringify(out, null, 2), 'utf8');
  console.log('\nPropuestas en ' + output);
}

main();
