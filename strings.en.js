/* Memofun — home screen (deck grid) strings, in English. */
window.App = window.App || {};
if (window.App.i18n) {
  App.i18n.register({
    suiteBy: 'An app by',
    home: {
      greeting: 'Hi. What do you want to review today?',
      title: 'Memofun',
      emptyTitle: 'No decks yet',
      emptyBody: 'Ask the person who supports you to prepare a new deck.',
      deckInvite: 'Practise this deck',
      openDeck: 'Study',
      chooseCourse: 'Choose your course.',
      chooseSubject: 'Choose a subject.',
      chooseTopic: 'Choose a topic.',
      chooseSection: 'Choose a section.',
      chooseDeck: 'Choose a deck.',
      subjects: 'subjects',
      topics: 'topics',
      decks: 'decks',
      sections: 'sections',
      otherSections: 'Other sections',
      otherTopics: 'Other topics',
      quickAccess: 'Quick access',
      comingSoon: 'Coming soon',
      draft: 'Draft',
      continue: 'Continue →',
      pinButton: 'Pin as my course',
      pinnedButton: 'Course pinned',
      seoTitle: 'Flashcards to learn at your own pace',
      metaDescription: 'Memofun is a free, no-signup flashcard web app for studying at your own pace: decks organised by course and subject, with no distractions. Part of the Apptonomia suite.',
      enInviteTitle: 'Help us build the English version',
      enInviteBody: "All decks are in Spanish for now. If you'd like to help create decks in English, join the project.",
      enInviteCta: 'Join the project on GitHub',
      selfTest: 'Self-assessment',
      selfTestHelp: 'Check what you have learned in this topic.',
      enCurriculumHeading: 'English curriculum (call for decks)',
      enSubjectInvite: 'No deck yet — be the first to contribute',
      enSubjectInviteHelp: 'Pick this subject and ask the AI coding agent for the matching deck, or write one by hand following the guide.',
      enContributeGuide: 'See the contributor guide'
    },
    /* The /dev/ mirror: the same home, with every course open. Its title says in
       the header that the reader is not on the public home. */
    dev: {
      title: 'Development copy'
    },
    core: {
      chrome: { appName: 'Memofun' },
      back: 'Back',
      next: 'Next',
      understood: 'Got it',
      previous: 'Previous',
      skipToContent: 'Skip to content',
      settings: 'Settings',
      aboutApp: 'About the app',
      config: 'Settings',
      dataProtection: 'Data protection'
    },
    study: {
      loading: 'Loading deck…',
      showAnswer: '👀 Answer',
      doneTitle: 'You reviewed the whole deck!',
      studyAgain: 'Study again',
      backToHome: 'Back to home',
      progress: 'Card {n} of {total}',
      milestoneHalf: 'You\'re halfway!',
      milestoneThreeQuarters: 'Almost there!',
      finish: 'Finish',
      transferPhrase: 'You practised {tema}',
      finishPhrases: [
        'You reviewed everything!',
        'Great job!',
        'You made it to the end!'
      ],
      error: 'Could not load the deck.',
      photoBy: 'Photo by'
    }
  }, 'en');
}
