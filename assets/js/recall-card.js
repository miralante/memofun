/* ==========================================================================
   The recall card wiring. ONE definition for every suite app.
   Canonical source: apptonomia/scripts/suite/recall-card.js. Copied byte for byte into
   assets/js/recall-card.js of the new-app template by apptonomia/scripts/suite/sync-whole-files.js.
   Never edit a copy by hand.

   Exposes window.App.utils.recallCard(options). It moves through a deck of cards whose
   answer stays hidden until the person reveals it: a reveal button, and ← and → (or a
   swipe) to move between cards. The app paints the text (paint(index, revealed)); this
   file keeps the state, the squash transition and the controls. Load it after the app's
   own utils script, or before it: it creates window.App.utils when it is missing.

   Differences from the explanation carousel (carousel.js): the cards do not wrap around,
   the answer is hidden until asked for, and "back" first hides a revealed answer.
   ========================================================================== */
(function () {
  'use strict';

  window.App = window.App || {};
  window.App.utils = window.App.utils || {};

  var FLIP_FALLBACK_MS = 200; /* the squash has ended by then, even if no transitionend came */
  var SWIPE_MIN_PX = 60;      /* a horizontal swipe shorter than this is a tap, not a move */

  /* Runs `done` once the card's squash-and-release has finished. */
  function onceSquashed(card, done) {
    var finished = false;
    var timer = null;
    function finish() {
      if (finished) return;
      finished = true;
      card.removeEventListener('transitionend', onEnd);
      clearTimeout(timer);
      done();
    }
    function onEnd(e) { if (e.target === card && e.propertyName === 'transform') finish(); }
    card.addEventListener('transitionend', onEnd);
    timer = setTimeout(finish, FLIP_FALLBACK_MS);
  }

  /**
   * Wires a recall deck to its card and controls.
   * @param {Object} options
   * @param {Element} options.card - the card element; gets .is-revealed and .is-flipping
   * @param {number|function():number} options.count - how many cards the deck has
   * @param {function(number, boolean)} options.paint - paints card `index`; `revealed` says whether the answer shows
   * @param {Element} [options.reveal] - the "show answer" button; hidden while the answer shows
   * @param {Element} [options.prev] - the back button
   * @param {Element} [options.next] - the forward button
   * @param {function} [options.onEnd] - called when "next" is pressed on the last card (e.g. to show the end screen)
   * @param {boolean} [options.keys] - when true, ← and → on the keyboard move back and forward
   * @returns {{start: function, reveal: function, next: function, prev: function, index: function, revealed: function}}
   */
  function recallCard(options) {
    var card = options.card;
    var count = options.count;
    var paint = options.paint;
    var reveal = options.reveal || null;
    var prev = options.prev || null;
    var next = options.next || null;
    var onEnd = options.onEnd || null;

    var index = 0;
    var revealed = false;
    var flipping = false;
    var pending = null;   /* the one action asked for during a squash; a newer one replaces it */
    var generation = 0;   /* bumped by start(), so a squash still running from before is dropped */
    var touchX = null;
    var touchY = null;

    function total() { return typeof count === 'function' ? count() : count; }

    /* What the card shows now: the question, or the answer when revealed. */
    function paintNow() {
      card.classList.toggle('is-revealed', revealed);
      if (reveal) reveal.hidden = revealed;
      paint(index, revealed);
    }

    /* Each action first asks whether it can move (a plan). A plan returns the change to make
       after the squash, or null when there is nothing to do. */
    function planReveal() {
      if (revealed || total() < 1) return null;
      return function () { revealed = true; };
    }

    function planNext() {
      if (index + 1 < total()) {
        return function () { index += 1; revealed = false; };
      }
      if (onEnd) onEnd();
      return null;
    }

    function planPrev() {
      if (revealed) return function () { revealed = false; };
      if (index > 0) return function () { index -= 1; };
      return null;
    }

    /* Every change (a new card, or the answer appearing) plays as a 2D squash-and-release,
       not a plain content swap. A change asked while one is running waits for it. */
    function act(plan) {
      if (flipping) { pending = plan; return; }
      var change = plan();
      if (!change) return;
      var mine = generation;
      flipping = true;
      card.classList.add('is-flipping');
      onceSquashed(card, function () {
        if (mine !== generation) return;
        change();
        paintNow();
        card.classList.remove('is-flipping');
        onceSquashed(card, function () {
          if (mine !== generation) return;
          flipping = false;
          if (pending) {
            var later = pending;
            pending = null;
            act(later);
          }
        });
      });
    }

    /* Starts the deck on its first card, unanswered. Call it again to restart. */
    function start() {
      generation += 1;
      flipping = false;
      pending = null;
      index = 0;
      revealed = false;
      card.classList.remove('is-flipping');
      paintNow();
    }

    if (reveal) reveal.addEventListener('click', function () { act(planReveal); });
    if (next) next.addEventListener('click', function () { act(planNext); });
    if (prev) prev.addEventListener('click', function () { act(planPrev); });

    /* A swipe left moves on, a swipe right moves back. Vertical scrolling is left alone. */
    card.addEventListener('touchstart', function (e) {
      var t = e.changedTouches[0];
      touchX = t.clientX;
      touchY = t.clientY;
    }, { passive: true });
    card.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var t = e.changedTouches[0];
      var dx = t.clientX - touchX;
      var dy = t.clientY - touchY;
      touchX = null;
      if (Math.abs(dx) > SWIPE_MIN_PX && Math.abs(dx) > Math.abs(dy) * 1.5) {
        act(dx < 0 ? planNext : planPrev);
      }
    }, { passive: true });

    if (options.keys) {
      document.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') act(planNext);
        else if (e.key === 'ArrowLeft') act(planPrev);
      });
    }

    return {
      start: start,
      reveal: function () { act(planReveal); },
      next: function () { act(planNext); },
      prev: function () { act(planPrev); },
      index: function () { return index; },
      revealed: function () { return revealed; }
    };
  }

  window.App.utils.recallCard = recallCard;
})();
