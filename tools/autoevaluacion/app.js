/* Memofun — self-assessment screen. Loads decks/<folder>/autoevaluacion.json
   (technical.md §4.3) and renders its questions: single choice (seleccion),
   true/false (vf), fill the gap (completar), matching (unir) and classifying
   (clasificar). "Comprobar" marks every question with text and a symbol, not
   colour alone, and shows the right answers. When an answer is wrong, the
   option the person chose AND the right one are coloured inside the question
   itself, so both can be compared in place without reading the feedback
   line. "Corregir solo los errores" hides the answer of the questions it
   reopens, so they are done again instead of copied. Nothing is saved and
   no result blocks anything: there is no grade and no penalty (product.md
   §1.4 and §3). Only the answers the person gives on this screen are read; no
   network call besides the one JSON file. */
(function () {
  'use strict';

  var params = new URLSearchParams(location.search);
  var folder = params.get('deck') || '';
  var topicGroup = params.get('topicGroup') || '';
  var back = App.utils.sameSiteUrl(params.get('back')) || '../../';

  var titleEl = document.getElementById('test-title');
  var statusEl = document.getElementById('test-status');
  var formEl = document.getElementById('test-form');
  var introEl = document.getElementById('test-intro');
  var questionsEl = document.getElementById('test-questions');
  var btnCheck = document.getElementById('btn-check');
  var btnRetry = document.getElementById('btn-retry');
  var btnFixWrong = document.getElementById('btn-fix-wrong');
  var btnEnd = document.getElementById('btn-end');
  var resultEl = document.getElementById('test-result');
  var backEl = document.getElementById('btn-back');

  var test = null;
  var wrongIdx = []; /* question indexes the last check marked as wrong */

  function esc(text) { return App.utils.escapeHtml(String(text)); }

  /* Typed-text comparison: the raw string without accents, without capital
     letters and without any spaces ("Físico" = "fisico" = " FÍSI CO "). Only
     typed words go through this; choices are compared exactly. */
  function sameWord(a, b) {
    function raw(s) {
      return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '')
        .toLowerCase().replace(/\s+/g, '');
    }
    return raw(a) === raw(b);
  }

  function sortedKeys(obj) {
    return Object.keys(obj || {}).sort(function (a, b) {
      return Number(a) - Number(b) || (a < b ? -1 : a > b ? 1 : 0);
    });
  }

  /* ----- rendering ----- */

  function renderChoice(q, qi) {
    var name = 'q' + qi;
    var opts = sortedKeys(q.options).map(function (letter) {
      return '<label class="test-option"><input type="radio" name="' + name + '" value="' + esc(letter) + '"> ' +
        '<span>' + esc(letter) + ') ' + esc(q.options[letter]) + '</span></label>';
    }).join('');
    return '<div class="test-options">' + opts + '</div>';
  }

  function renderTrueFalse(q, qi) {
    return q.statements.map(function (a, ai) {
      var name = 'q' + qi + '-' + ai;
      return '<div class="test-row">' +
        '<span class="test-row-text">' + esc(a.text) + '</span>' +
        '<span class="test-radios">' +
        '<label><input type="radio" name="' + name + '" value="V"> ' + esc(App.i18n.t('test.trueFalseTrue')) + '</label>' +
        '<label><input type="radio" name="' + name + '" value="F"> ' + esc(App.i18n.t('test.trueFalseFalse')) + '</label>' +
        '</span></div>';
    }).join('');
  }

  /* With a `banco` (word bank) every gap is a dropdown holding those words,
     so the person picks instead of typing. Without one, the gap is a free
     text field. */
  function renderFill(q, qi) {
    var useBank = Array.isArray(q.bank) && q.bank.length > 0;
    var options = useBank ? q.bank.map(function (w) {
      return '<option value="' + esc(w) + '">' + esc(w) + '</option>';
    }).join('') : '';
    var rows = q.gaps.map(function (h, hi) {
      var parts = String(h.text).split('___');
      var name = 'name="q' + qi + '-' + hi + '" aria-label="' + esc(App.i18n.t('test.gapLabel')) + '"';
      var control = useBank
        ? '<select class="test-select test-gap" ' + name + '><option value="">—</option>' + options + '</select>'
        : '<input class="test-gap" type="text" autocomplete="off" ' + name + '>';
      return '<p class="test-gap-line">' + esc(parts[0]) + control + esc(parts.slice(1).join('___')) + '</p>';
    }).join('');
    return rows;
  }

  function renderMatch(q, qi) {
    var rightKeys = sortedKeys(q.right);
    var list = '<ol class="test-pairs-list">' + rightKeys.map(function (k) {
      return '<li value="' + esc(k) + '">' + esc(q.right[k]) + '</li>';
    }).join('') + '</ol>';
    var numbers = rightKeys.map(function (k) {
      return '<option value="' + esc(k) + '">' + esc(k) + '</option>';
    }).join('');
    var rows = sortedKeys(q.left).map(function (k) {
      return '<div class="test-row">' +
        '<span class="test-row-text">' + esc(k) + '. ' + esc(q.left[k]) + '</span>' +
        '<select class="test-select" name="q' + qi + '-' + esc(k) + '" aria-label="' +
        esc(App.i18n.t('test.pairsIn')) + ' ' + esc(k) + '">' +
        '<option value="">—</option>' + numbers + '</select></div>';
    }).join('');
    return list + rows;
  }

  function renderClassify(q, qi) {
    return q.items.map(function (el, ei) {
      var name = 'q' + qi + '-' + ei;
      var radios = q.categories.map(function (cat) {
        return '<label><input type="radio" name="' + name + '" value="' + esc(cat) + '"> ' + esc(cat) + '</label>';
      }).join('');
      return '<fieldset class="test-sub"><legend>' + esc(el.text) + '</legend>' +
        '<div class="test-radios">' + radios + '</div></fieldset>';
    }).join('');
  }

  var RENDERERS = {
    choice: renderChoice,
    truefalse: renderTrueFalse,
    fill: renderFill,
    match: renderMatch,
    classify: renderClassify
  };

  function renderQuestions() {
    questionsEl.innerHTML = test.questions.map(function (q, qi) {
      var body = RENDERERS[q.type] ? RENDERERS[q.type](q, qi) : '';
      return '<fieldset class="test-q" data-q="' + qi + '">' +
        '<legend><span class="test-num">' + (qi + 1) + '.</span> ' + esc(q.statement) + '</legend>' +
        body +
        '<p class="test-feedback" aria-live="polite"></p>' +
        '</fieldset>';
    }).join('');
  }

  /* ----- checking ----- */

  /* Returns { ok, expected } for one question. `expected` is the text shown
     when the question is wrong. */
  function checkQuestion(q, qi) {
    var parts = [];
    var expectedTexts = [];

    if (q.type === 'choice') {
      var chosen = formEl.querySelector('input[name="q' + qi + '"]:checked');
      var given = chosen ? chosen.value : '';
      parts.push(given === q.answer);
      expectedTexts.push(q.answer + ') ' + q.options[q.answer]);
    } else if (q.type === 'truefalse') {
      q.statements.forEach(function (a, ai) {
        var c = formEl.querySelector('input[name="q' + qi + '-' + ai + '"]:checked');
        parts.push(!!c && c.value === a.answer);
        expectedTexts.push((ai + 1) + ': ' + a.answer);
      });
    } else if (q.type === 'fill') {
      q.gaps.forEach(function (h, hi) {
        var input = formEl.querySelector('[name="q' + qi + '-' + hi + '"]');
        parts.push(!!input && sameWord(input.value, h.answer));
        expectedTexts.push(h.answer);
      });
    } else if (q.type === 'match') {
      sortedKeys(q.left).forEach(function (k) {
        var sel = formEl.querySelector('select[name="q' + qi + '-' + k + '"]');
        parts.push(!!sel && sel.value === String(q.answer[k]));
        expectedTexts.push(k + '→' + q.answer[k]);
      });
    } else if (q.type === 'classify') {
      q.items.forEach(function (el, ei) {
        var c = formEl.querySelector('input[name="q' + qi + '-' + ei + '"]:checked');
        parts.push(!!c && c.value === el.answer);
        expectedTexts.push((ei + 1) + ': ' + el.answer);
      });
    }

    var ok = parts.length > 0 && parts.every(function (p) { return p; });
    return { ok: ok, expected: expectedTexts.join(' · ') };
  }

  function setLocked(locked) {
    formEl.querySelectorAll('input, select').forEach(function (el) { el.disabled = locked; });
  }

  /* ----- in-place marking -----
     After "Comprobar", a wrong answer is marked inside the question: the
     option the person chose AND the right one, both coloured, so the two
     can be compared without reading the feedback line under the question.
     The ✘/✔ symbols carry the meaning too, so colour is never the only
     channel (see styles.css). */

  function groupRadios(name) {
    return Array.prototype.slice.call(formEl.querySelectorAll('input[name="' + name + '"]'));
  }

  function markChoice(input, kind) {
    var label = input.closest('label');
    if (!label) return;
    var right = kind === 'right';
    label.classList.add(right ? 'is-right-choice' : 'is-wrong-choice');
    var mark = document.createElement('span');
    mark.className = 'test-mark ' + (right ? 'is-right' : 'is-wrong');
    mark.textContent = right ? '✔' : '✘';
    mark.setAttribute('title', App.i18n.t(right ? 'test.correct' : 'test.wrong'));
    label.appendChild(mark);
  }

  /* The right answer written next to a field the person filled in wrong. */
  function showAnswer(el, answer) {
    var span = document.createElement('span');
    span.className = 'test-answer';
    span.textContent = App.i18n.t('test.answerIs').replace('{answer}', answer);
    el.insertAdjacentElement('afterend', span);
  }

  function markInPlace(q, qi) {
    if (q.type === 'choice') {
      var chosen = formEl.querySelector('input[name="q' + qi + '"]:checked');
      if (!chosen || chosen.value === q.answer) return;
      markChoice(chosen, 'wrong');
      groupRadios('q' + qi).forEach(function (r) {
        if (r.value === q.answer) markChoice(r, 'right');
      });
    } else if (q.type === 'truefalse') {
      q.statements.forEach(function (a, ai) {
        var name = 'q' + qi + '-' + ai;
        var c = formEl.querySelector('input[name="' + name + '"]:checked');
        if (!c || c.value === a.answer) return;
        markChoice(c, 'wrong');
        groupRadios(name).forEach(function (r) {
          if (r.value === a.answer) markChoice(r, 'right');
        });
      });
    } else if (q.type === 'classify') {
      q.items.forEach(function (el, ei) {
        var name = 'q' + qi + '-' + ei;
        var c = formEl.querySelector('input[name="' + name + '"]:checked');
        if (!c || c.value === el.answer) return;
        markChoice(c, 'wrong');
        groupRadios(name).forEach(function (r) {
          if (r.value === el.answer) markChoice(r, 'right');
        });
      });
    } else if (q.type === 'fill') {
      q.gaps.forEach(function (h, hi) {
        var input = formEl.querySelector('[name="q' + qi + '-' + hi + '"]');
        if (!input || sameWord(input.value, h.answer)) return;
        input.classList.add('is-wrong-field');
        showAnswer(input, h.answer);
      });
    } else if (q.type === 'match') {
      sortedKeys(q.left).forEach(function (k) {
        var sel = formEl.querySelector('select[name="q' + qi + '-' + k + '"]');
        if (!sel || sel.value === String(q.answer[k])) return;
        sel.classList.add('is-wrong-field');
        showAnswer(sel, q.answer[k]);
      });
    }
  }

  /* Clears the marks of a previous check so a second check starts clean. */
  function clearMarks() {
    questionsEl.querySelectorAll('.is-wrong-choice, .is-right-choice, .is-wrong-field')
      .forEach(function (el) {
        el.classList.remove('is-wrong-choice', 'is-right-choice', 'is-wrong-field');
      });
    questionsEl.querySelectorAll('.test-mark, .test-answer')
      .forEach(function (el) { el.remove(); });
  }

  function checkAll() {
    var right = 0;
    wrongIdx = [];
    clearMarks();
    test.questions.forEach(function (q, qi) {
      var r = checkQuestion(q, qi);
      if (r.ok) right++; else wrongIdx.push(qi);
      var box = questionsEl.querySelector('.test-q[data-q="' + qi + '"]');
      if (box) {
        box.classList.toggle('is-wrong', !r.ok);
        box.classList.toggle('is-correct', r.ok);
      }
      var fb = box && box.querySelector('.test-feedback');
      if (!fb) return;
      fb.className = 'test-feedback ' + (r.ok ? 'is-correct' : 'is-wrong');
      fb.textContent = r.ok
        ? App.i18n.t('test.correct')
        : App.i18n.t('test.wrong') + ' — ' + App.i18n.t('test.answerIs').replace('{answer}', r.expected);
      if (!r.ok) markInPlace(q, qi);
    });
    var total = test.questions.length;
    var message = App.i18n.t(right === total ? 'test.summaryAll' : 'test.summaryMore');
    resultEl.textContent = App.i18n.t('test.summary').replace('{n}', right).replace('{total}', total) +
      ' ' + message;
    setLocked(true);
    btnCheck.classList.add('hidden');
    btnRetry.classList.remove('hidden');
    /* "Terminar" is what closes the self-assessment: it leaves to the same
     * place as "Volver". It shows as soon as the test is checked, because
     * finishing the test is always an option — with every answer right it was
     * the only thing missing: the person had "Repetir" and nothing else. */
    btnEnd.classList.remove('hidden');
    btnFixWrong.classList.toggle('hidden', wrongIdx.length === 0);
    /* With everything right, the next step is to finish, not to repeat. */
    if (wrongIdx.length === 0) btnEnd.focus(); else btnRetry.focus();
  }

  /* Removes the answer from a question that is reopened for another go:
     the green ✔ on the right option, the answer written next to a field and
     the "Respuesta: …" of the feedback line all disappear. Only the verdict
     on the person's own choice stays (the ✘), so they know what to redo
     without being able to copy the solution. */
  function hideAnswer(qi) {
    var box = questionsEl.querySelector('.test-q[data-q="' + qi + '"]');
    if (!box) return;
    box.querySelectorAll('.is-right-choice').forEach(function (el) {
      el.classList.remove('is-right-choice');
      var mark = el.querySelector('.test-mark');
      if (mark) mark.remove();
    });
    box.querySelectorAll('.test-answer').forEach(function (el) { el.remove(); });
    var fb = box.querySelector('.test-feedback');
    if (fb) {
      fb.className = 'test-feedback is-wrong';
      fb.textContent = App.i18n.t('test.wrong');
    }
  }

  /* Reopens only the questions the last check marked as wrong. The right
     ones stay locked with their feedback, so the person works on the
     mistakes alone. The answer of a reopened question is hidden again, so
     it has to be done from scratch. Comprobar then checks the whole test
     again. */
  function fixWrong() {
    setLocked(true);
    wrongIdx.forEach(function (qi) {
      var box = questionsEl.querySelector('.test-q[data-q="' + qi + '"]');
      if (box) box.querySelectorAll('input, select').forEach(function (el) { el.disabled = false; });
      hideAnswer(qi);
    });
    resultEl.textContent = '';
    btnFixWrong.classList.add('hidden');
    btnRetry.classList.add('hidden');
    btnEnd.classList.add('hidden');
    btnCheck.classList.remove('hidden');
    var first = questionsEl.querySelector('.test-q[data-q="' + wrongIdx[0] + '"] input, .test-q[data-q="' + wrongIdx[0] + '"] select');
    (first || btnCheck).focus();
  }

  function retry() {
    wrongIdx = [];
    renderQuestions();
    resultEl.textContent = '';
    setLocked(false);
    btnRetry.classList.add('hidden');
    btnFixWrong.classList.add('hidden');
    btnEnd.classList.add('hidden');
    btnCheck.classList.remove('hidden');
    btnCheck.focus();
  }

  /* ----- start ----- */

  function showError() {
    statusEl.textContent = App.i18n.t('test.error');
  }

  function start() {
    /* The header always names the activity, also when the deck cannot be opened. */
    titleEl.textContent = App.i18n.t('test.title');
    backEl.setAttribute('href', back);
    /* "Terminar" closes the self-assessment and leaves to the same place as
     * "Volver" (the study screen's end screen does the same). */
    btnEnd.setAttribute('href', back);
    btnCheck.addEventListener('click', checkAll);
    btnRetry.addEventListener('click', retry);
    btnFixWrong.addEventListener('click', fixWrong);

    if (!/^[\w.\-\/]+$/.test(folder)) { showError(); return; }

    fetch('../../decks/' + folder + '/autoevaluacion.json')
      .then(function (res) {
        if (!res.ok) throw new Error('testNoEncontrado');
        return res.json();
      })
      .then(function (data) {
        if (!data || data.type !== 'selftest' || !Array.isArray(data.questions) || !data.questions.length) {
          throw new Error('testInvalido');
        }
        test = data;
        var title = topicGroup || data.topicGroup || '';
        document.title = title ? 'Memofun · ' + title : 'Memofun';
        titleEl.textContent = title || App.i18n.t('test.title');
        introEl.textContent = App.i18n.t('test.intro');
        renderQuestions();
        statusEl.classList.add('hidden');
        formEl.classList.remove('hidden');
      })
      .catch(showError);
  }

  start();
})();
