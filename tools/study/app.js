/* Memofun — study screen: pass through one deck's cards, revealing the
   answer with a button (swipe or the prev/next buttons move between
   cards). Cards always go in the deck's own order (sequential): the
   JSON order IS the teaching sequence, and memorising works from that
   sequence, not from a shuffle — so there is no order picker (the old
   Normal/Aleatorio/Inverso row was removed on purpose, see
   doc/es/producto.md §3). No timers, no right/wrong grading — finishing a
   full pass earns one star (product.md §3 and §6: praise-only, progress
   only ever adds up). Ends on a persistent screen (not an
   auto-redirect): the person decides when to leave, matching
   Apptonomia's activity contract and product.md §7. */
(function () {
  'use strict';

  var params = new URLSearchParams(location.search);
  var deckFile = params.get('deck');
  var deckId = params.get('id') || deckFile || 'deck';
  /* `title` is what the home and every link send; `titulo` is still read for links made before the rename. */
  var deckTitle = params.get('title') || params.get('titulo') || App.i18n.t('study.title');
  var deckIcon = App.utils.iconParam(params.get('icono'));
  var topicIcon = App.utils.iconParam(params.get('iconoTema'));
  var deckCourse = params.get('course');
  var deckSubject = params.get('subject');
  var deckTopicGroup = params.get('topicGroup');
  /* An explicit back-target that wins over the inferred one below. The
     home grid passes this for shortcut entries (single-deck topic /
     single-topic subject / single-deck flat subject) where the user
     skipped an intermediate listing page that we never visited, and
     the inferred back would land on. Already a study-tool-relative
     URL like "../../index.html?…". An address outside this site is ignored. */
  var explicitBack = App.utils.sameSiteUrl(params.get('back'));

  var cards = [];

  var statusEl = document.getElementById('study-status');
  var areaEl = document.getElementById('study-area');
  var endScreenEl = document.getElementById('end-screen');
  var progressEl = document.getElementById('progress');
  var progressLabelEl = document.getElementById('progress-label');
  var progressFillEl = document.getElementById('progressFill');
  var cardEl = document.getElementById('flashcard');
  var btnReveal = document.getElementById('btn-reveal');
  var btnPrev = document.getElementById('btn-prev');
  var btnNext = document.getElementById('btn-next');
  var btnStudyAgain = document.getElementById('btn-study-again');
  var btnFinish = document.getElementById('btn-finish');
  var starsEl = document.getElementById('stars-total');
  var btnBack = document.getElementById('btn-back');

  document.title = deckTitle + ' | Memofun';

  /* Header, by the suite rule for a page under a group (guia-de-cumplimiento
     §6.4): the group is the title and the page's own name is the subtitle,
     each with its card's pictogram. Without a topic the deck is the title
     (with its own pictogram) and the subtitle stays empty. */
  if (deckTopicGroup) {
    App.suiteChrome.setTitle(deckTopicGroup, topicIcon);
    App.suiteChrome.setSubtitle(deckTitle, deckIcon);
  } else {
    App.suiteChrome.setTitle(deckTitle, deckIcon);
    App.suiteChrome.setSubtitle('');
  }

  /* "Volver" returns to the screen this deck was opened from — the topic
     level when the deck carries `topicGroup`, the subject level
     otherwise (same query-param levels app.js's buildUrl /
     renderSubjectLevel / renderSectionLevel use) instead of always
     resetting to the top-level home — see studyUrl() in the root
     app.js for where these params come from. Falls back to plain home
     for ad-hoc decks with no course/subject, or when the page was
     opened directly. */

  /* Shortcut entries (single-deck topic / single-topic subject /
     single-deck flat subject) set an explicit `back` query param so
     the user lands on the level they were on a step ago instead of
     the topic listing they skipped; the inferred fallback below would
     otherwise dump them on a deck list they never saw. */
  var backUrl;
  if (explicitBack) {
    backUrl = explicitBack;
  } else if (deckCourse) {
    backUrl = '../../index.html?course=' + encodeURIComponent(deckCourse);
    if (deckSubject) backUrl += '&subject=' + encodeURIComponent(deckSubject);
    if (deckTopicGroup) backUrl += '&topicGroup=' + encodeURIComponent(deckTopicGroup);
  }
  if (backUrl) btnBack.href = backUrl;
  /* "Terminar" on the end screen leaves the deck, to the same place as "Volver". */
  btnFinish.href = btnBack.href;

  function renderStars() {
    App.chrome.paintStars(App.storage.totalStars(), starsEl);
  }


  function progressText(i) {
    var base = App.i18n.t('study.progress')
      .replace('{n}', i + 1)
      .replace('{total}', cards.length);
    /* Gentle milestone nudge (halfway / three-quarters), read by the
       screen reader via the existing aria-live="polite". Not gamified:
       no points, no streak, just a warm text cue that the person is
       making progress. Only fires when the deck is long enough for the
       midpoint to actually feel like progress (≥ 6 cards). */
    if (cards.length >= 6) {
      var pos = (i + 1) / cards.length;
      var key = pos >= 0.75 ? 'study.milestoneThreeQuarters'
             : pos >= 0.5  ? 'study.milestoneHalf'
             : null;
      if (key) base += ' — ' + App.i18n.t(key);
    }
    return base;
  }

  function updateProgress(i) {
    progressEl.textContent = progressText(i);
    progressLabelEl.textContent = '';
    progressFillEl.style.width = Math.round(((i + 1) / cards.length) * 100) + '%';
  }

  /* Renders a card's optional `image` (visual support — see
     technical.md §3.1) as a small thumbnail to the side of the text.
     The attribution (title/author/source/license) is intentionally NOT
     shown on the card itself: that data stays in the JSON and in the
     repo's CONTRIBUTING.md, but the reader doesn't need to parse it
     mid-session. Images are bundled in the repo (never hotlinked), so
     `file` is resolved relative to the site root, same as a deck's
     own JSON. */
  function imageHtml(card) {
    if (!card.image) return '';
    var img = card.image;
    var src = img.file || '';
    var alt = img.alt || '';
    return '<figure class="card-image">' +
      '<img src="../../' + App.utils.escapeHtml(src) + '" alt="' + App.utils.escapeHtml(alt) + '" loading="lazy">' +
      '</figure>';
  }

  /* Bolds the clue's closing question (format rule: `question` is always
     2-4 clue sentences ending in one short "¿...?" question — CLAUDE.md
     §B.8 step 3) so it stands out from the descriptive sentences before
     it, without editing the 300+ existing deck files. Anchored on the
     last "¿" rather than on sentence-ending punctuation: a card whose
     clue is a single sentence with no "." before the question has
     nothing else to split on, and a punctuation-based split ends up
     bolding the entire string instead of just the question. Spanish
     questions always open with "¿", so its last occurrence is exactly
     where the closing question starts. */
  function boldClosingQuestion(html) {
    var idx = html.lastIndexOf('¿');
    if (idx === -1) return html;
    return html.slice(0, idx) + '<b>' + html.slice(idx) + '</b>';
  }

  function questionHtml(card) {
    return imageHtml(card) +
      '<div class="card-content"><div class="face">' + boldClosingQuestion(card.question) + '</div></div>';
  }

  function answerHtml(card) {
    return imageHtml(card) +
      '<div class="card-content">' +
      '<div class="answer">' + card.answer + '</div>' +
      '<hr>' +
      '<div class="face">' + boldClosingQuestion(card.question) + '</div>' +
      '</div>';
  }

  /* Paints card `i`: its question, or its answer when `revealed`. The shared
     recall card (assets/js/recall-card.js) owns the state, the squash
     transition, the reveal button and the controls, and calls this after
     each change. "Prev" from a revealed answer goes back to the same card's
     question, so it stays enabled there; on card 1 it is disabled only
     while the question shows. */
  function paintCard(i, revealed) {
    var card = cards[i];
    cardEl.innerHTML = revealed ? answerHtml(card) : questionHtml(card);
    btnNext.classList.toggle('secondary', !revealed);
    btnNext.setAttribute('aria-label', (i === cards.length - 1)
      ? App.i18n.t('study.finish')
      : App.i18n.t('core.next'));
    btnPrev.disabled = !revealed && i === 0;
    updateProgress(i);
    /* Soft positive reinforcement on reveal — the only moment a card
       "responds". Tied to the existing sounds-on/off toggle (handled
       inside App.feedback). Skipped on the very last card so the bigger
       finish-time celebration stays the moment of the session. */
    if (revealed && i < cards.length - 1) {
      App.feedback.encourage();
    }
  }

  /* Reveal, next (the last card ends the pass through onEnd), prev and the
     arrow keys: all wired by the shared recall card. */
  var recall = App.utils.recallCard({
    card: cardEl,
    count: function () { return cards.length; },
    paint: paintCard,
    reveal: btnReveal,
    prev: btnPrev,
    next: btnNext,
    onEnd: showEndScreen,
    keys: true
  });

  /* The progress line of the achievement screen: "Ya tienes X estrellas · A por
     las Y estrellas", with X = the stars the person has now and Y = the next
     goal (the nearest multiple of 5). The sibling apps build it exactly this
     way (calculia's App.feedback.starsGoal, routime's starsGoal). The stars
     engine's line() would put only the last milestone (a multiple of 10) in
     the first half, so the line would lose it until the tenth star. mark() is
     still called: the achievement screen asks the engine takeNewStar() to know
     whether the total went up and a new star has to be congratulated. */
  function starsGoal(total) {
    var stars = window.ApptonomiaStars;
    if (!stars) return '';
    stars.mark(total);
    return App.i18n.t('study.starsReached').replace('{n}', total) + ' · ' +
      App.i18n.t('study.starsGoal').replace('{n}', stars.goalFor(total));
  }

  function showEndScreen() {
    App.storage.completeDeck(deckId);
    /* Unlock achievements and announce the new ones once, neutrally, in the
       end screen (apptonomia/doc/es/spec.md §2.6). */
    if (App.achievements) {
      App.achievements.syncWithManifest('../../decks/manifest.json', { finishedCards: cards.length })
        .then(function (ids) {
          App.achievements.notify(document.getElementById('achievement-notice'), ids);
        });
    }
    if (App.feedback && App.feedback.star) App.feedback.star();
    renderStars();
    areaEl.classList.add('hidden');
    /* The closing reward is the shared one: the stars and the transfer sentence. */
    App.feedback.paintReward(document.getElementById('end-reward'), App.storage.totalStars(),
      App.i18n.t('study.transferPhrase').replace('{theme}', deckTitle));
    endScreenEl.classList.remove('hidden');
    /* The achievement screen is the shared one (feedback.js, suite:celebrate): its
       congratulation is the generic finish message, which the new star replaces
       ("¡Has conseguido una nueva estrella!"). The static title stays in the end
       screen for accessibility and i18n parity.
       The shared block takes over <main> while it is on screen (the CSS hides
       everything that is not the celebration), so the end screen underneath only
       comes out when the learner dismisses the reward with "A por más" — that
       dismissal is the `after` hook of the shared block (doc/es/flujo-navegacion.md
       §3). Without it, "A por más" reloaded the activity and this end screen was
       never seen: the achievement notice stayed in a hidden element and "Repasar
       otra vez" — the way to review a deck again, the achievement "Otra vuelta" —
       was unreachable. */
    App.feedback.celebrate(
      App.i18n.t('core.roundComplete'),
      function () { endScreenEl.classList.remove('hidden'); },
      starsGoal(App.storage.totalStars()));
  }

  btnStudyAgain.addEventListener('click', startSession);

  /* Start (or restart) a pass through the deck from its first card, in
     the deck's own order. Shared by "Repasar otra vez" and by init()
     after the deck loads, so both paths reset the end screen, the card
     counter and the focus the same way. */
  function startSession() {
    endScreenEl.classList.add('hidden');
    areaEl.classList.remove('hidden');
    recall.start();
    btnReveal.focus();
  }

  async function init() {
    renderStars();
    if (!deckFile) {
      statusEl.textContent = App.i18n.t('study.error');
      return;
    }
    try {
      var deck = await App.decks.readUrl('../../decks/' + deckFile);
      cards = deck.cards;
      if (!cards || !cards.length) throw new Error('deckVacio');
      statusEl.classList.add('hidden');
      startSession();
    } catch (err) {
      statusEl.textContent = App.i18n.t('study.error');
    }
  }

  init();

  App.utils.registerServiceWorker('../../sw.js');
})();
