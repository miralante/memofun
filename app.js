/* Memofun — home screen: renders the deck grid from decks/manifest.json.
   No file upload, no settings here — this is the person-using-the-app
   flow, kept to a single decision: "which deck do I want to study?"

   Decks that carry an optional `course`/`subject` pair (see
   doc/en/technical.md §4) are browsed in two levels — courses, then
   subjects within a course — driven by ?course=&subject= query
   params so back/forward and bookmarking work with no router. A subject
   whose decks carry an optional `topicGroup` (see §4) gets a third
   level: the subject lists its topics, and a topic lists the sections that
   make it up, so a section title is just the section's name instead of
   "Tema 1 · <section>". Decks without course/subject (one-off "modo
   simple" decks) stay a flat grid, exactly like before. A pinned course
   (localStorage prefs.cursoFijado, set from the subject screen)
   surfaces as a quick-access shortcut on the course screen.

   Courses that aren't launched yet keep their card on the home but locked
   (no href, "Próximamente") — see OPEN_COURSES below. The /dev/ mirror
   sets data-access="full" and opens every one of them. */
(function () {
  'use strict';

  /* ----- What the page is allowed to show, and where it lives -----
     Two facts come from the HTML, not from JS, so the same app.js can
     serve the public home and the /dev/ mirror without a second build:

     BASE — every internal URL this file builds (the manifest fetch, the
     course/subject/topic links, the study-tool link) is prefixed with it.
     Empty on index.html, so the public URLs stay byte-identical to what
     they were; '../' on dev/index.html, which lives one level down.
     Without it the /dev/ page would fetch /dev/decks/manifest.json (404)
     and link every deck to /dev/tools/study/.

     FULL_ACCESS — the /dev/ mirror sets data-access="full" and opens
     every course. See OPEN_COURSES below for the public rule. */
  var BASE = document.body.dataset.appBase || '';
  var FULL_ACCESS = document.body.dataset.access === 'full';

  /* Courses open to the public. Every other course still shows its card
     on the home, but locked: a <div role="listitem"> with a "Próximamente"
     badge instead of an anchor, exactly the pattern the Apptonomia portal
     uses for its not-yet-shipped siblings (css .suite-card--soon) — the
     card keeps its place in the grid but advertises no destination, so a
     course that isn't ready can't be entered from the home by mistake.

     Only the card is locked, not the route: this follows Apptonomia, where
     the card is not a link but the path behind ?course= still resolves.
     The lock is about what the home offers, not an access control.

     To launch another course, add its name here. Names are the manifest's
     `course` values (exact strings, accents included). */
  var OPEN_COURSES = [
    '1º de FP Básica Servicios Administrativos',
    'Mapa Mundi'
  ];

  /* Subjects that are open within a course. The structure mirrors OPEN_COURSES:
     course → [open subjects]. Any subject not listed (or a course not in this
     map) is fully open. 1º de FP Básica declara seis asignaturas (ver
     COURSE_SUBJECTS más abajo); solo dos tienen contenido publicado (Itinerario
     Personal para la Empleabilidad y Técnicas Administrativas Básicas). Las
     demás tienen barajas en el manifest pero no se han publicado — el dev page
     (/dev/index.html) es la referencia completa.

     Adding a subject here makes it clickable from the public index.
     Removing it makes it show a "Próximamente" badge. */
  var OPEN_SUBJECTS = {
    '1º de FP Básica Servicios Administrativos': [
      'Itinerario Personal para la Empleabilidad',
      'Técnicas Administrativas Básicas'
    ]
  };

  /* The full subject list of a course, in display order.

     The manifest only knows the subjects that already have decks, so a
     course would show an incomplete programme: the user would not even
     see that Lengua Castellana, Ciencias Sociales or Ciencias Naturales
     are part of it. Declaring the list here closes that gap — a subject
     with no deck yet still gets a card, locked with "Próximamente"
     (there is nothing to open behind it), and the grid follows the
     curriculum order instead of the accidental order of the manifest.

     A subject the manifest brings but this list doesn't mention is still
     rendered, at the end and in manifest order: adding a deck must never
     make a subject disappear from its course. */
  var COURSE_SUBJECTS = {
    '1º de FP Básica Servicios Administrativos': [
      'Itinerario Personal para la Empleabilidad',
      'Técnicas Administrativas Básicas',
      'Tratamiento Informático de Datos',
      'Lengua Castellana',
      'Ciencias Sociales',
      'Ciencias Naturales'
    ],
    '2º de FP Básica Servicios Administrativos': [
      'Atención al Cliente',
      'Archivo y Comunicación',
      'Aplicaciones Básicas de Ofimática',
      'Preparación de Pedidos y Venta de Productos',
      'Lengua Castellana',
      'Ciencias Sociales',
      'Ciencias Naturales'
    ]
  };

  function isCourseOpen(course) {
    return FULL_ACCESS || OPEN_COURSES.indexOf(course) !== -1;
  }

  function isSubjectOpen(course, subject) {
    if (FULL_ACCESS) return true;
    var open = OPEN_SUBJECTS[course];
    if (!open) return true; // course not in map → all subjects open
    return open.indexOf(subject) !== -1;
  }

  var ICONS = ['🧠', '📚', '🔧', '🌍', '💡', '🧩', '🔬', '🎨'];

  function iconFor(index) {
    return ICONS[index % ICONS.length];
  }

  /* Per-stage icons for the course grid: the home used to show the same
     🎓 for every course, which read as decorative noise. The mapping
     below gives each stage a distinct, meaningful icon so the home
     screen is easier to scan and to remember (still emoji, no extra
     assets, fully offline). Order matches how the manifest is grouped. */
  var COURSE_ICONS = {
    '1º de Primaria': '🌱',
    '2º de Primaria': '🌿',
    '3º de Primaria': '📗',
    '4º de Primaria': '📘',
    '5º de Primaria': '📙',
    '6º de Primaria': '📕',
    '1º de ESO': '🔭',
    '2º de ESO': '🧪',
    '3º de ESO': '📐',
    '4º de ESO': '🧭',
    '1º de FP GM Gestión Administrativa': '💼',
    '2º de FP GM Gestión Administrativa': '💼',
    '1º de FP Básica Servicios Administrativos': '🗂️',
    '2º de FP Básica Servicios Administrativos': '🗂️',
    'Mapa Mundi': '🗺️',
    'Key Stage 1': '🌱',
    'Key Stage 2': '📗',
    'Key Stage 3': '🔭',
    'Key Stage 4': '🧭',
    'Entry Level Business': '💼',
    'BTEC Business L2': '💼'
  };

  /* English curriculum mirror — when the UI locale is 'en' the home
     screen reads from this hardcoded structure instead of the manifest
     (the manifest only carries Spanish decks). Each stage lists its
     subjects; each subject renders an "invite to contribute" card
     instead of a deck link, because no English decks exist yet —
     the goal is to make the temario visible and inviting, not to
     fabricate cards that don't ship. Mirrors doc/curriculum/en/ and
     stays in sync with it as a workshop artefact (CLAUDE.md §1.3). */
  var EN_CURRICULUM = [
    {
      course: 'Key Stage 1',
      subjects: [
        'English Literature',
        'Science',
        'History',
        'Geography'
      ]
    },
    {
      course: 'Key Stage 2',
      subjects: [
        'English Literature',
        'Science',
        'History',
        'Geography'
      ]
    },
    {
      course: 'Key Stage 3',
      subjects: [
        'English Literature',
        'Science',
        'History',
        'Geography'
      ]
    },
    {
      course: 'Key Stage 4',
      subjects: [
        'English Literature',
        'Combined Science',
        'Biology',
        'Chemistry',
        'Physics',
        'History',
        'Geography'
      ]
    },
    {
      course: 'Entry Level Business',
      subjects: [
        'Business Basics',
        'Customer Service'
      ]
    },
    {
      course: 'BTEC Business L2',
      subjects: [
        'Business Administration',
        'Business Communication',
        'Business Finance',
        'Business Operations'
      ]
    }
  ];

  /* Icons for the topic level (inside a subject) — the grouping card that
     opens the sections of one topic. Same convention as the two maps
     above: a meaning per known topic, 📂 as the neutral fallback for a
     folder-of-sections that isn't listed yet.
     The keys are DATA — the `topicGroup` values from decks/manifest.json —
     not identifiers, so they stay in the language the manifest uses. Keep
     them in sync: a key that stops matching just silently falls back to
     📂 instead of showing the real icon.

     All eight topics of the IPE subject, not just the first: with only
     Tema 1 mapped, the other seven section cards in "Itinerario Personal
     para la Empleabilidad" all rendered the same 📂 folder, which is
     exactly the repeat the map exists to avoid. The icons are the ones
     the manifest already gives those decks. */
  var TOPIC_ICONS = {
    'Tema 1 · Seguridad y salud en el trabajo': '🛡️',
    'Tema 2 · Técnicas de prevención y protección': '🦺',
    'Tema 3 · Técnicas básicas de primeros auxilios': '🚑',
    'Tema 4 · Autoconocimiento y habilidades personales': '🔍',
    'Tema 5 · Habilidades personales': '🤝',
    'Tema 6 · Itinerarios académicos y profesionales': '🎓',
    'Tema 7 · La búsqueda de empleo': '📋',
    'Tema 8 · Toma de decisiones e itinerario personal': '⚖️',
    /* Técnicas Administrativas Básicas — six topics, all of them were
       falling back to 📂 because the original map only covered IPE.
       The two "Tema 5" entries differ in topic (IPE = social skills, TA
       = material de oficina) so the key stays scoped to topicGroup. */
    'Tema 1 · La empresa': '🏢',
    'Tema 2 · Áreas funcionales': '🏛️',
    'Tema 3 · Comunicación': '🗣️',
    'Tema 4 · Correos y mensajería': '✉️',
    'Tema 5 · Material de oficina': '📎',
    'Tema 6 · Operaciones de cobro y pago': '💳'
  };

  /* Per-subject icons for the subject grid (inside a course). Each
     subject gets a single, recognisable mark; if a subject isn't listed
     here it falls back to a generic book. Same reasoning as COURSE_ICONS:
     fewer generic 📘 repeats, easier to scan, still emoji. */
  var SUBJECT_ICONS = {
    'Lengua Castellana': '✍️',
    'Lengua y Literatura': '📖',
    'Literatura': '📖',
    'Biología y Geología': '🌿',
    'Física y Química': '⚗️',
    'Geografía e Historia': '🗺️',
    'Ciencias Aplicadas': '🔬',
    'Ciencias Naturales': '🔬',
    'Ciencias Sociales': '🌍',
    'Matemáticas': '📐',
    'Inglés': '🗣️',
    'Comunicación Empresarial y Atención al Cliente': '🗣️',
    'Atención al Cliente': '🤝',
    'Empresa y Administración': '🏢',
    'Empresa en el Aula': '🏢',
    'Operaciones Administrativas de Compraventa': '🛒',
    'Operaciones Auxiliares de Gestión de Tesorería': '💰',
    'Operaciones Administrativas de Recursos Humanos': '👥',
    'Técnica Contable': '🧾',
    'Tratamiento de la Documentación Contable': '🧾',
    'Tratamiento Informático de la Información': '💻',
    'Tratamiento Informático de Datos': '💻',
    'Aplicaciones Básicas de Ofimática': '💻',
    'Técnicas Administrativas Básicas': '🗂️',
    'Archivo y Comunicación': '🗂️',
    'Itinerario Personal para la Empleabilidad I': '🧭',
    'Itinerario Personal para la Empleabilidad II': '🧭',
    'Itinerario Personal para la Empleabilidad': '🧭',
    'Digitalización Aplicada a los Sectores Productivos': '🌐',
    'Sostenibilidad Aplicada al Sistema Productivo': '♻️',
    'Preparación de Pedidos y Venta de Productos': '📦',
    'Continentes y Océanos': '🌍',
    'Banderas del Mundo': '🚩',
    'Capitales del Mundo': '🏛️',
    'Ciudades Importantes': '🏙️',
    'Geografía Física': '🏔️',
    'Récords y Curiosidades': '🏆',
    'English Literature': '📖',
    'Science': '🔬',
    'Combined Science': '🔬',
    'Biology': '🧬',
    'Chemistry': '⚗️',
    'Physics': '🧲',
    'History': '🏺',
    'Geography': '🗺️',
    'Business Basics': '🏢',
    'Customer Service': '🤝',
    'Business Administration': '🏢',
    'Business Communication': '🗣️',
    'Business Finance': '💰',
    'Business Operations': '🛠️'
  };

  function courseIcon(course) {
    return COURSE_ICONS[course] || '🎓';
  }

  function subjectIcon(subject) {
    return SUBJECT_ICONS[subject] || '📘';
  }

  function topicIcon(topicGroup) {
    return TOPIC_ICONS[topicGroup] || '📂';
  }

  var BADGE_CLASSES = ['', 'badge-b', 'badge-c', 'badge-d'];

  function badgeClassFor(index) {
    var cls = BADGE_CLASSES[index % BADGE_CLASSES.length];
    return cls ? ' ' + cls : '';
  }

  function buildUrl(course, subject, topicGroup) {
    var qs = new URLSearchParams();
    if (course) qs.set('course', course);
    if (subject) qs.set('subject', subject);
    if (topicGroup) qs.set('topicGroup', topicGroup);
    var s = qs.toString();
    return BASE + 'index.html' + (s ? '?' + s : '');
  }

  /* Translate an app.js URL (relative to BASE) into the form the study
     tool at /tools/study/ should use as its `back` href. Both the home
     page and the /dev/ mirror share the same target — root's
     index.html — so the result is always "../../…" regardless of where
     app.js was loaded: stripping the BASE prefix gives the root-relative
     path, then the two dots bring us back up from /tools/study/. */
  function studyBackFrom(appRelativeUrl) {
    var baseRe = new RegExp('^' + BASE.replace(/[.]/g, '\\.'));
    var fromRoot = appRelativeUrl.replace(baseRe, '');
    return '../../' + fromRoot;
  }

  function studyUrl(deck, opts) {
    opts = opts || {};
    var url = BASE + 'tools/study/index.html?deck=' + encodeURIComponent(deck.file) +
      '&id=' + encodeURIComponent(deck.id) +
      '&title=' + encodeURIComponent(deck.topic);
    /* The pictograms the card shows, so the study header carries the same
       ones (suite rule, guia-de-cumplimiento §6.4): the deck's own icon for
       the subtitle, and the topic's icon for the title when there is a topic. */
    if (deck.icon) url += '&icono=' + encodeURIComponent(deck.icon);
    /* Carries the course/subject/topic the deck was opened from so the
       study screen's "Volver" can return to that same level instead of
       always resetting to the top-level home (see buildUrl /
       renderSubjectLevel / renderSectionLevel above — same
       query-param-driven levels). */
    if (deck.course) {
      url += '&course=' + encodeURIComponent(deck.course);
      if (deck.subject) url += '&subject=' + encodeURIComponent(deck.subject);
      if (deck.topicGroup) {
        url += '&topicGroup=' + encodeURIComponent(deck.topicGroup);
        url += '&iconoTema=' + encodeURIComponent(topicIcon(deck.topicGroup));
      }
    }
    /* Optional explicit back target for shortcut entries (single-deck
       topic, single-topic subject, single-deck flat subject): the
       caller skipped the intermediate listing, so the study tool's
       usual "infer from query params" logic would route "Volver" to a
       page the user never visited. The explicit `back` is what
       shortcut entries pass. Other callers omit it; the study tool
       falls back to the inferred href. `opts.back` is already relative
       to /tools/study/ (see studyBackFrom). */
    if (opts.back) url += '&back=' + encodeURIComponent(opts.back);
    return url;
  }

  /** One deck in the grid: icon, the deck's own name, and an invitation
      to practise it.

      The card does NOT show how many cards the deck holds. A count is a
      measurement, and the person who studies doesn't need it to decide
      whether to start — it only turns a deck into a number to judge.
      What the card answers instead is "what can I do here?": the
      invitation (product.md §7, tecnico.md §4.1). The deck's own length
      is still known to the person who prepares it: `amount` stays in
      decks/manifest.json as the content contract (8–15 cards per
      session, `doc/es/contenidos.md`) — it is simply not put in front
      of the person who studies.

      Same rule as the topic and subject cards above: one number per
      level is enough, and a deck has no number at all. */
  function deckCardHtml(deck, i, progress) {
    var done = progress.completed && progress.completed[deck.id];
    return (
      '<a class="deck-card' + badgeClassFor(i) + '" role="listitem" href="' + studyUrl(deck) + '">' +
      '<span class="deck-icon" aria-hidden="true">' + (deck.icon || iconFor(i)) + '</span>' +
      '<h3>' + App.utils.escapeHtml(deck.topic) + '</h3>' +
      '<span class="deck-cta">' + App.utils.escapeHtml(App.i18n.t('home.deckInvite')) + '</span>' +
      (done ? '<span class="deck-stamp" aria-hidden="true"></span>' : '') +
      '</a>'
    );
  }

  /** Shown only above the top-level home screen when the UI locale is
      English: today every deck is Spanish content (deck content isn't
      covered by the i18n parity rule, see CLAUDE.md), so an English
      visitor gets an invite to help build that part instead of silent
      Spanish-only decks. */
  function localeInviteHtml() {
    if (App.i18n.locale() !== 'en') return '';
    return '<div class="locale-invite">' +
      '<p class="locale-invite-title">' + App.i18n.t('home.enInviteTitle') + '</p>' +
      '<p>' + App.i18n.t('home.enInviteBody') + '</p>' +
      '<a class="btn secondary" href="https://github.com/miralante/memofun" target="_blank" rel="noopener">' +
      App.i18n.t('home.enInviteCta') + '</a>' +
      '</div>';
  }

  /* The screen's instruction line: always the first thing in the body, above
     the level's "back" button and name. */
  function instructionHtml(key) {
    return '<p class="suite-chrome-instruction">' + App.i18n.t('home.' + key) + '</p>';
  }

  function emptyStateHtml() {
    return '<div class="empty-state">' +
      '<p><strong>' + App.i18n.t('home.emptyTitle') + '</strong></p>' +
      '<p>' + App.i18n.t('home.emptyBody') + '</p>' +
      '</div>';
  }

  function backLinkHtml(href) {
    return '<a class="btn secondary icon" href="' + href + '" aria-label="' +
      App.utils.escapeHtml(App.i18n.t('core.back')) + '">←</a>';
  }

  /** A "Tema N · …" group card: opens the topic level, where its sections
      are listed on their own. Falls back to the deck itself when a topic
      only ever has one section — the same shortcut
      renderSubjectLevel applies to a subject with a single deck, so a
      one-deck group never costs an extra click.

      No meta line on purpose: the count of topics inside the parent
      subject is already on the subject card above. Re-stating how many
      sections/cards a topic holds here was the noisy sibling of that
      number — same metric, different angle, contradicted at the deck
      level the moment anyone wanted exact truth.

      A topic in draft ("draft": true in decks/manifest.json) opens like any
      other topic — a draft is meant to be reviewed — but says so: the very
      same badge shape as the coming-soon one, only reading "Borrador"
      instead of "Próximamente". */
  function topicCardHtml(topicGroup, i, groupDecks) {
    var single = groupDecks.length === 1;
    /* For a topic with just one deck, clicking takes the user straight
       into the study tool — the topic-level listing never appears.
       The "Volver" inside the study tool must therefore land on the
       SUBJECT page (the level the user was on a step ago), not on the
       never-visited topic listing. */
    var href = single
      ? studyUrl(groupDecks[0], { back: studyBackFrom(buildUrl(groupDecks[0].course, groupDecks[0].subject)) })
      : buildUrl(groupDecks[0].course, groupDecks[0].subject, topicGroup);
    var body =
      '<span class="deck-icon" aria-hidden="true">' + (single ? (groupDecks[0].icon || topicIcon(topicGroup)) : topicIcon(topicGroup)) + '</span>' +
      '<h3>' + App.utils.escapeHtml(topicGroup) + '</h3>';
    if (isTopicDraft(groupDecks)) {
      /* A draft keeps its link: the badge is the message, and the topic has
         to stay reachable so it can be reviewed. What changes is that the
         card says which state it is in. */
      return '<a class="deck-card deck-card--draft' + badgeClassFor(i) + '" role="listitem" href="' + href + '">' +
        body +
        '<span class="deck-soon-badge">' + App.i18n.t('home.draft') + '</span>' +
        '</a>';
    }
    return '<a class="deck-card' + badgeClassFor(i) + '" role="listitem" href="' + href + '">' +
      body +
      '</a>';
  }

  /* Is this topic still a draft? A topic is a draft when its deck entries
     declare "draft": true in decks/manifest.json — the teacher hasn't
     signed the topic off yet, so it is not published.

     The draft does NOT lock anything: its card opens the topic like any
     other, because a draft exists to be reviewed. Only the badge and the
     dimmed icon say "not finished yet". The /dev/ mirror
     (data-access="full") shows the same badge, so the two screens never
     disagree about what is a draft. */
  function isTopicDraft(groupDecks) {
    return groupDecks.some(function (d) { return d.draft === true; });
  }

  /** One course on the home grid.

      Open course → the usual anchor. A course that isn't launched yet →
      a plain div carrying the same icon, name and meta, with a
      "Próximamente" badge and no href at all, so the grid keeps its
      rhythm and the card cannot be entered by clicking it.

      Both keep role="listitem" on purpose: the grid is a role="list", and
      a list whose items stop being listitems is no longer a list. The
      invite card (deck-card--invite, English locale) is the same shape for
      the same reason. */
  function courseCardHtml(course, i, meta) {
    var body =
      '<span class="deck-icon" aria-hidden="true">' + courseIcon(course) + '</span>' +
      '<h3>' + App.utils.escapeHtml(course) + '</h3>' +
      '<span class="deck-meta">' + meta + '</span>';
    if (!isCourseOpen(course)) {
      return '<div class="deck-card deck-card--soon' + badgeClassFor(i) + '" role="listitem">' +
        body +
        '<span class="deck-soon-badge">' + App.i18n.t('home.comingSoon') + '</span>' +
        '</div>';
    }
    return '<a class="deck-card' + badgeClassFor(i) + '" role="listitem" href="' + buildUrl(course) + '">' +
      body +
      '</a>';
  }

  /** Groups decks by a key, preserving first-seen order (manifest order). */
  function groupBy(decks, keyFn) {
    var map = {};
    var order = [];
    decks.forEach(function (d) {
      var key = keyFn(d);
      if (!key) return;
      if (!map[key]) { map[key] = []; order.push(key); }
      map[key].push(d);
    });
    return { map: map, order: order };
  }

  function renderCourseLevel(decks, grid, progress) {
    var withCourse = decks.filter(function (d) { return d.course; });
    var withoutCourse = decks.filter(function (d) { return !d.course; });
    var byCourse = groupBy(withCourse, function (d) { return d.course; });

    if (!byCourse.order.length) {
      grid.innerHTML = (withoutCourse.length ? instructionHtml('chooseDeck') : '') + localeInviteHtml() + (withoutCourse.length
        ? '<div class="deck-grid" role="list">' +
          withoutCourse.map(function (d, i) { return deckCardHtml(d, i, progress); }).join('') +
          '</div>'
        : emptyStateHtml());
      return;
    }

    var html = instructionHtml('chooseCourse') + localeInviteHtml();
    var prefs = App.storage.get('prefs');
    var pinned = prefs.cursoFijado;
    /* The pinned shortcut obeys the same rule as the grid below. Someone
       who pinned this course before it was locked would otherwise keep a
       working link to it on the home, which is exactly what the lock is
       there to prevent. */
    if (pinned && byCourse.map[pinned] && isCourseOpen(pinned)) {
      html += '<section class="quick-access">' +
        '<p class="quick-access-label">📌 ' + App.i18n.t('home.quickAccess') + '</p>' +
        '<div class="deck-grid" role="list">' +
        '<a class="deck-card" role="listitem" href="' + buildUrl(pinned) + '">' +
        '<span class="deck-icon" aria-hidden="true">' + courseIcon(pinned) + '</span>' +
        '<h3>' + App.utils.escapeHtml(pinned) + '</h3>' +
        '<span class="deck-meta">' + App.i18n.t('home.continue') + '</span>' +
        '</a></div></section>';
    }

    html += '<div class="deck-grid" role="list">' + byCourse.order.map(function (course, i) {
      var courseDecks = byCourse.map[course];
      var subjectCount = groupBy(courseDecks, function (d) { return d.subject || ''; }).order.length;
      /* The course card says how many subjects it has — and nothing else.
         It used to add how many of its decks were already finished
         ("5 asignaturas · 11/89 completadas"): a number nobody asked for
         on the grid, and one that answered a question the course card
         doesn't raise. How far along someone is lives where it belongs,
         on the decks themselves (the ⭐ stamp) and in the progress of
         the subject, not in the list of courses to choose from. */
      var meta = subjectCount + ' ' + App.i18n.t('home.subjects');
      return courseCardHtml(course, i, meta);
    }).join('') + '</div>';

    if (withoutCourse.length) {
      html += '<h2 class="section-heading">' + App.i18n.t('home.otherTopics') + '</h2>';
      html += '<div class="deck-grid" role="list">' +
        withoutCourse.map(function (d, i) { return deckCardHtml(d, i, progress); }).join('') +
        '</div>';
    }

    grid.innerHTML = html;
  }

  function togglePinnedCourse(course) {
    var prefs = App.storage.get('prefs');
    prefs.cursoFijado = (prefs.cursoFijado === course) ? null : course;
    App.storage.set('prefs', prefs);
  }

  function renderSubjectLevel(decks, grid, progress, course) {
    var inCourse = decks.filter(function (d) { return d.course === course; });
    if (!inCourse.length) {
      history.replaceState(null, '', buildUrl());
      renderCourseLevel(decks, grid, progress);
      return;
    }
    var bySubject = groupBy(inCourse, function (d) { return d.subject || ''; });
    var pinned = App.storage.get('prefs').cursoFijado === course;

    /* The subject list of this course: the declared one first (curriculum
       order), then any subject the manifest brings that the declaration
       doesn't mention — at the end, in manifest order, so a new deck can
       never make a subject vanish from its course. */
    var subjects = (COURSE_SUBJECTS[course] || []).slice();
    bySubject.order.forEach(function (s) {
      if (subjects.indexOf(s) === -1) subjects.push(s);
    });

    var html = instructionHtml('chooseSubject') + '<div class="section-header">' +
      '<div class="heading-with-back">' + backLinkHtml(buildUrl()) +
      '<h2 class="section-heading">' + App.utils.escapeHtml(course) + '</h2></div>' +
      '<button type="button" class="btn secondary" id="btn-pin-course" aria-pressed="' + pinned + '">' +
      (pinned ? '📌 ' + App.i18n.t('home.pinnedButton') : '📌 ' + App.i18n.t('home.pinButton')) +
      '</button></div>';

    html += '<div class="deck-grid" role="list">' + subjects.map(function (subject, i) {
      /* A declared subject may have no deck yet (see COURSE_SUBJECTS): it
         still gets a card, so the course shows its whole programme. */
      var subjectDecks = bySubject.map[subject] || [];
      /* A subject can hold two shapes, in this order of precedence:
         - decks grouped into topics (`topicGroup`) → one card per topic, so
           the sections inside a topic are never flattened into this
           level with a repeated "Tema N · " prefix on every title;
         - otherwise a single deck → link straight to it; several decks
           → a flat grid, exactly as before this level existed. */
      var byTopic = groupBy(subjectDecks, function (d) { return d.topicGroup || ''; });
      var topics = byTopic.order.filter(function (t) { return !!t; });
      var href, meta, icon, body;
      if (topics.length) {
        var onlyDeck = topics.length === 1 && byTopic.map[topics[0]].length === 1;
        /* Subject-level shortcut (one topic with one deck): "Volver"
           inside the study tool must land on the COURSE page, the level
           the user was on before drilling into this card. */
        href = onlyDeck
          ? studyUrl(byTopic.map[topics[0]][0], { back: studyBackFrom(buildUrl(course)) })
          : buildUrl(course, subject);
        icon = onlyDeck ? (byTopic.map[topics[0]][0].icon || topicIcon(topics[0])) : topicIcon(topics[0]);
        /* Per the deck-grid policy (home.topics), one number is enough:
           how many topics the subject holds. Section and card counts
           used to live here too, but they don't change the answer to
           "how much is there to study" anyway — and the topic page
           already answers that for anyone who drills in. */
        meta = topics.length + ' ' + App.i18n.t('home.topics');
      } else {
        var single = subjectDecks.length === 1;
        /* Flat-deck subject, single-deck shortcut: "Volver" back to the
           COURSE page, skipping the never-visited subject listing. */
        href = single
          ? studyUrl(subjectDecks[0], { back: studyBackFrom(buildUrl(course)) })
          : buildUrl(course, subject);
        icon = single ? (subjectDecks[0].icon || subjectIcon(subject)) : subjectIcon(subject);
        /* Flat-deck subject — no topics by definition, so a topic count
           would be a fake number; we drop the meta line entirely and let
           the deck grid on the next page speak for itself (each deck
           card invites to practise it, no card counts anywhere). */
        meta = '';
      }
      body =
        '<span class="deck-icon" aria-hidden="true">' + icon + '</span>' +
        '<h3>' + App.utils.escapeHtml(subject) + '</h3>' +
        (meta ? '<span class="deck-meta">' + meta + '</span>' : '');
      /* A subject with no deck yet has nothing behind it: it is the locked
         card even in the /dev/ mirror — "Próximamente" is the truth there
         too, because there is no content to open. */
      if (!subjectDecks.length || !isSubjectOpen(course, subject)) {
        return '<div class="deck-card deck-card--soon' + badgeClassFor(i) + '" role="listitem">' +
          body +
          '<span class="deck-soon-badge">' + App.i18n.t('home.comingSoon') + '</span>' +
          '</div>';
      }
      return '<a class="deck-card' + badgeClassFor(i) + '" role="listitem" href="' + href + '">' +
        body +
        '</a>';
    }).join('') + '</div>';

    grid.innerHTML = html;

    document.getElementById('btn-pin-course').addEventListener('click', function () {
      togglePinnedCourse(course);
      renderSubjectLevel(decks, grid, progress, course);
    });
  }

  /** Asignatura level (`?course=&subject=`): what's inside one subject.
      Two shapes, decided by whether the subject uses `topicGroup`:
      - with topics → one card per topic (the level the subject card
        links to when the subject is split into sections);
      - without topics → the flat deck grid, unchanged from before.
      A subject that mixes both keeps its ungrouped decks in a second
      grid under a heading, so nothing is ever hidden. */
  function renderTopicLevel(decks, grid, progress, course, subject) {
    var inSubject = decks.filter(function (d) {
      return d.course === course && (d.subject || '') === subject;
    });
    if (!inSubject.length) {
      history.replaceState(null, '', buildUrl(course));
      renderSubjectLevel(decks, grid, progress, course);
      return;
    }
    var byTopic = groupBy(inSubject, function (d) { return d.topicGroup || ''; });
    var topics = byTopic.order.filter(function (t) { return !!t; });
    var ungrouped = byTopic.map[''] || [];

    var html = instructionHtml(topics.length ? 'chooseTopic' : 'chooseDeck') +
      '<div class="heading-with-back">' + backLinkHtml(buildUrl(course)) +
      '<h2 class="section-heading">' +
      App.utils.escapeHtml(subject) +
      ' <span class="section-heading-meta">' + App.utils.escapeHtml(course) + '</span>' +
      '</h2></div>';

    if (topics.length) {
      html += '<div class="deck-grid" role="list">' + topics.map(function (t, i) {
        return topicCardHtml(t, i, byTopic.map[t]);
      }).join('') + '</div>';
      if (ungrouped.length) {
        html += '<h2 class="section-heading">' + App.i18n.t('home.otherSections') + '</h2>';
        html += '<div class="deck-grid" role="list">' +
          ungrouped.map(function (d, i) { return deckCardHtml(d, i + topics.length, progress); }).join('') +
          '</div>';
      }
    } else {
      html += '<div class="deck-grid" role="list">' +
        inSubject.map(function (d, i) { return deckCardHtml(d, i, progress); }).join('') +
        '</div>';
    }
    grid.innerHTML = html;
  }

  /** Topic level: the sections that make up one topic, listed with their
      own names. This is the level that replaces flattening "Tema 1 · …"
      into every section's title at the subject level. */
  function renderSectionLevel(decks, grid, progress, course, subject, topicGroup) {
    var filtered = decks.filter(function (d) {
      return d.course === course &&
        (d.subject || '') === subject &&
        (d.topicGroup || '') === topicGroup;
    });
    if (!filtered.length) {
      /* A hand-edited or stale ?topicGroup= must not dead-end: drop back
         to the subject level (one step up, not two — the course's
         subject list would be a level the URL never asked for). */
      history.replaceState(null, '', buildUrl(course, subject));
      renderTopicLevel(decks, grid, progress, course, subject);
      return;
    }
    var html = instructionHtml('chooseSection') + '<div class="heading-with-back">' + backLinkHtml(buildUrl(course, subject)) +
      '<h2 class="section-heading">' +
      App.utils.escapeHtml(topicGroup) +
      ' <span class="section-heading-meta">' + App.utils.escapeHtml(subject) + '</span>' +
      '</h2></div>';
    var cards = filtered.map(function (d, i) { return deckCardHtml(d, i, progress); });
    if (filtered[0].file && filtered[0].file.indexOf('/') !== -1 && hasSelfTest(filtered)) {
      cards.push(selfTestCardHtml(filtered[0], filtered.length));
    }
    html += '<div class="deck-grid" role="list">' + cards.join('') + '</div>';
    grid.innerHTML = html;
  }

  /** The self-assessment that closes a topic (product.md §1.4): one card after
      the topic's decks, pointing at the test screen for the topic's folder
      (decks/<folder>/autoevaluacion.json, technical.md §4.3).

      The self-test is opt-in: a topic only offers it when one of its deck
      entries declares "selfTest": true in decks/manifest.json. Without that
      flag there is no autoevaluacion.json for the topic and no card. */
  function hasSelfTest(decks) {
    return decks.some(function (d) { return d.selfTest === true; });
  }

  function selfTestCardHtml(deck, i) {
    var folder = deck.file.slice(0, deck.file.lastIndexOf('/'));
    var back = studyBackFrom(buildUrl(deck.course, deck.subject, deck.topicGroup));
    var href = BASE + 'tools/autoevaluacion/index.html?deck=' + encodeURIComponent(folder) +
      '&topicGroup=' + encodeURIComponent(deck.topicGroup) +
      '&back=' + encodeURIComponent(back);
    return '<a class="deck-card' + badgeClassFor(i) + '" role="listitem" href="' + href + '">' +
      '<span class="deck-icon" aria-hidden="true">📝</span>' +
      '<h3>' + App.utils.escapeHtml(App.i18n.t('home.selfTest')) + '</h3>' +
      '<span class="deck-meta">' + App.utils.escapeHtml(App.i18n.t('home.selfTestHelp')) + '</span>' +
      '</a>';
  }

  /* ----- English curriculum (en locale, invite-only, no real decks) ----- */

  function englishCourseByName(course) {
    for (var i = 0; i < EN_CURRICULUM.length; i++) {
      if (EN_CURRICULUM[i].course === course) return EN_CURRICULUM[i];
    }
    return null;
  }

  /** Build the URL for an EN curriculum screen. Uses a distinct query
      key (`en=1`) so the Spanish flow can't accidentally land here
      and the EN flow can't accidentally trigger Spanish rendering if
      someone hand-edits the URL. */
  function englishUrl(course, subject) {
    var qs = new URLSearchParams();
    qs.set('en', '1');
    if (course) qs.set('course', course);
    if (subject) qs.set('subject', subject);
    return BASE + 'index.html?' + qs.toString();
  }

  /** A non-clickable card used for EN subjects: shows the subject, the
      "no deck yet" message, and a CTA that links to the contributor
      guide. It still uses the .deck-card shell so the grid layout and
      a11y pattern match the rest of the page — only the href is
      replaced by a CTA inside the card body. */
  function englishSubjectCardHtml(subject, i) {
    return (
      '<div class="deck-card deck-card-invite' + badgeClassFor(i) + '" role="listitem">' +
      '<span class="deck-icon" aria-hidden="true">' + subjectIcon(subject) + '</span>' +
      '<h3>' + App.utils.escapeHtml(subject) + '</h3>' +
      '<span class="deck-meta">' + App.i18n.t('home.enSubjectInvite') + '</span>' +
      '<span class="deck-invite-cta">' +
      '<a class="btn secondary" href="https://github.com/miralante/memofun/blob/main/doc/en/internal-creating-decks-guide.md" target="_blank" rel="noopener">' +
      App.i18n.t('home.enContributeGuide') + '</a>' +
      '</span>' +
      '</div>'
    );
  }

  function renderEnglishCurriculumLevel(grid) {
    var html = instructionHtml('chooseCourse') + localeInviteHtml();
    html += '<h2 class="section-heading">' + App.i18n.t('home.enCurriculumHeading') + '</h2>';
    html += '<div class="deck-grid" role="list">' + EN_CURRICULUM.map(function (entry, i) {
      var subjectCount = entry.subjects.length;
      var meta = subjectCount + ' ' + App.i18n.t('home.subjects');
      return '<a class="deck-card' + badgeClassFor(i) + '" role="listitem" href="' + englishUrl(entry.course) + '">' +
        '<span class="deck-icon" aria-hidden="true">' + courseIcon(entry.course) + '</span>' +
        '<h3>' + App.utils.escapeHtml(entry.course) + '</h3>' +
        '<span class="deck-meta">' + meta + '</span>' +
        '</a>';
    }).join('') + '</div>';
    grid.innerHTML = html;
  }

  function renderEnglishSubjectLevel(grid, course) {
    var entry = englishCourseByName(course);
    if (!entry) {
      history.replaceState(null, '', englishUrl());
      renderEnglishCurriculumLevel(grid);
      return;
    }
    var html = instructionHtml('chooseSubject') + '<div class="section-header">' +
      '<div class="heading-with-back">' + backLinkHtml(englishUrl()) +
      '<h2 class="section-heading">' + App.utils.escapeHtml(course) + '</h2></div>' +
      '</div>';
    html += '<p class="en-curriculum-help">' + App.i18n.t('home.enSubjectInviteHelp') + '</p>';
    html += '<div class="deck-grid" role="list">' + entry.subjects.map(function (subject, i) {
      return englishSubjectCardHtml(subject, i);
    }).join('') + '</div>';
    grid.innerHTML = html;
  }

  /** EN locale render entry. No manifest fetch, no real decks — just
      a course → subject drill-down with invite cards. Mirrors the
      Spanish navigation shape so back/forward, bookmarks and the
      "back" button all work the same way. */
  function renderEnglishHome(grid) {
    var params = new URLSearchParams(location.search);
    var course = params.get('course');
    var subject = params.get('subject');
    if (course) renderEnglishSubjectLevel(grid, course);
    else renderEnglishCurriculumLevel(grid);
  }

  async function loadDecks() {
    var grid = document.getElementById('deck-grid');
    var progress = App.storage.get('progress');

    /* English locale: bypass the manifest entirely (every deck is
       Spanish content) and render the EN curriculum with invite-only
       placeholder cards. Same DOM element, same i18n keys, same
       back-link semantics — just a different data source. */
    if (App.i18n.locale() === 'en') {
      if (App.achievements) App.achievements.announce(App.achievements.sync());
      renderEnglishHome(grid);
      return;
    }

    try {
      var res = await fetch(BASE + 'decks/manifest.json', { cache: 'no-store' });
      var decks = res.ok ? await res.json() : [];
      /* Re-check achievements (about/) against the saved progress, so
         decks finished before achievements existed also count. */
      if (App.achievements) App.achievements.announce(App.achievements.sync(decks));

      if (!decks.length) {
        grid.innerHTML = emptyStateHtml();
        return;
      }

      var params = new URLSearchParams(location.search);
      var course = params.get('course');
      var subject = params.get('subject');
      var topicGroup = params.get('topicGroup');

      if (course && subject && topicGroup) renderSectionLevel(decks, grid, progress, course, subject, topicGroup);
      else if (course && subject) renderTopicLevel(decks, grid, progress, course, subject);
      else if (course) renderSubjectLevel(decks, grid, progress, course);
      else renderCourseLevel(decks, grid, progress);
    } catch (err) {
      grid.innerHTML = '<div class="empty-state">' + App.i18n.t('home.emptyBody') + '</div>';
    }
  }


  var starsTotalEl = document.getElementById('stars-total');
  var starsTotal = App.storage.totalStars();
  App.chrome.paintStars(starsTotal, starsTotalEl);

  /* Language change without a reload: the picker has saved the new language.
     Repaint the static text and rebuild the deck grid for the same URL. */
  document.addEventListener('DOMContentLoaded', function () {
    if (!window.LocalePicker || typeof window.LocalePicker.repaint !== 'function') return;
    window.LocalePicker.repaint(function () { loadDecks(); });
  });

  loadDecks();

  /* BASE-aware so the /dev/ mirror registers the same sw.js as the public
     home instead of asking for a /dev/sw.js that doesn't exist. Empty on
     index.html, so the public URL is unchanged. (sw-register.js resolves
     the same file from its own location; both registrations are
     idempotent.) */
  App.utils.registerServiceWorker(BASE + 'sw.js');
})();
