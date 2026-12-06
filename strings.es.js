/* Memofun — textos de la pantalla de inicio (rejilla de barajas), en español. */
window.App = window.App || {};
if (window.App.i18n) {
  App.i18n.register({
    suiteBy: 'Una app de',
    home: {
      greeting: 'Hola. ¿Qué quieres repasar hoy?',
      title: 'Memofun',
      emptyTitle: 'Todavía no hay barajas',
      emptyBody: 'Pídele a la persona que te ayuda que prepare una baraja nueva.',
      deckInvite: 'Practica esta baraja',
      openDeck: 'Estudiar',
      chooseCourse: 'Elige tu curso.',
      chooseSubject: 'Elige una asignatura.',
      chooseTopic: 'Elige un tema.',
      chooseSection: 'Elige un apartado.',
      chooseDeck: 'Elige una baraja.',
      subjects: 'asignaturas',
      topics: 'temas',
      decks: 'barajas',
      sections: 'secciones',
      otherSections: 'Otras secciones',
      otherTopics: 'Otros temas',
      quickAccess: 'Acceso rápido',
      comingSoon: 'Próximamente',
      draft: 'Borrador',
      continue: 'Continuar →',
      pinButton: 'Fijar como mi curso',
      pinnedButton: 'Curso fijado',
      seoTitle: 'Tarjetas de memoria para aprender a tu ritmo',
      metaDescription: 'Memofun es una aplicación web gratuita y sin registro de tarjetas de memoria (flashcards) para estudiar y repasar a tu ritmo: barajas por curso y asignatura, sin distracciones. Parte de la suite Apptonomia.',
      enInviteTitle: '¿Nos ayudas con la versión en inglés?',
      enInviteBody: 'Todas las barajas están en español por ahora. Si quieres ayudar a crear barajas en inglés, únete al proyecto.',
      enInviteCta: 'Unirme al proyecto en GitHub',
      selfTest: 'Autoevaluación',
      selfTestHelp: 'Comprueba lo que has aprendido en este tema.',
      enCurriculumHeading: 'Temario en inglés (buscamos barajas)',
      enSubjectInvite: 'Aún no hay baraja — sé el primero en aportar',
      enSubjectInviteHelp: 'Elige esta asignatura y pide al agente de IA la baraja, o escríbela a mano siguiendo la guía.',
      enContributeGuide: 'Ver la guía para colaboradores'
    },
    /* The /dev/ mirror: the same home, with every course open. Its title says in
       the header that the reader is not on the public home. */
    dev: {
      title: 'Copia de desarrollo'
    },
    core: {
      chrome: { appName: 'Memofun' },
      back: 'Volver',
      next: 'Siguiente',
      understood: 'Entendido',
      previous: 'Anterior',
      skipToContent: 'Ir al contenido',
      settings: 'Ajustes',
      aboutApp: 'Sobre la app',
      config: 'Configuración',
      dataProtection: 'Protección de datos'
    },
    study: {
      loading: 'Cargando la baraja…',
      showAnswer: '👀 Respuesta',
      doneTitle: '¡Has repasado toda la baraja!',
      studyAgain: 'Repasar otra vez',
      backToHome: 'Volver al inicio',
      progress: 'Tarjeta {n} de {total}',
      milestoneHalf: '¡Ya llevas la mitad!',
      milestoneThreeQuarters: '¡Casi lo tienes!',
      finish: 'Finalizar',
      transferPhrase: 'Has practicado con {tema}',
      finishPhrases: [
        '¡Lo has repasado todo!',
        '¡Gran trabajo!',
        '¡Has llegado al final!'
      ],
      error: 'No se ha podido cargar la baraja.',
      photoBy: 'Foto de'
    }
  }, 'es');
}
