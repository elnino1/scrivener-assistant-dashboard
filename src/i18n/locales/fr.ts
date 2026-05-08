import type { TranslationShape } from './en'

const fr: TranslationShape = {
  welcome: {
    title: 'Scrivener Dashboard',
    subtitle: 'Choisissez le dossier .ai-assistant de votre projet.',
    chooseFolder: 'Choisir un dossier…',
    continueWith: 'Continuer avec',
    unsupportedTitle: 'Navigateur non supporté',
    unsupportedBody:
      "Cette application requiert l'API File System Access, disponible dans Chrome ou Edge.",
    permissionDenied: 'Permission refusée. Choisissez à nouveau le dossier.',
    invalidFolder:
      'Dossier invalide : scene_registry.json introuvable. Choisissez un dossier .ai-assistant valide.',
  },
  shell: {
    retry: 'Réessayer',
    error: 'Impossible de charger les données.',
  },
  nav: {
    dashboard: 'Tableau de bord',
    changeBook: 'Changer de livre',
  },
  stats: {
    scenes: 'Scènes',
    written: 'Rédigées',
    words: 'Mots',
    toReview: 'À réviser',
    inProgress: 'En cours',
    rewritten: 'Réécrites',
  },
  progression: {
    heading: 'Progression',
    words: 'mots',
    writtenLabel: '{{written}} / {{total}} rédigées',
    empty: 'Aucune scène.',
  },
  grid: {
    colScene: 'Scène',
    colThread: 'Fil narratif',
    colStatus: 'Statut',
    colWords: 'Mots',
    colReview: 'Révision',
    filterAll: 'Tous les fils',
  },
  columnPanel: {
    heading: 'Colonnes affichées',
    reset: 'Réinitialiser',
    empty: 'Aucune métadonnée disponible.',
  },
  reviewBadge: {
    todo: 'À faire',
    inProgress: 'En cours',
    rewritten: 'Réécrit',
  },
  sidebar: {
    reviews: 'Révisions',
    summaries: 'Résumés',
    world: 'Monde',
    state: 'État',
    notes: 'Notes',
    prompts: 'Invites',
    noFiles: 'Aucun fichier.',
  },
  meta: {
    words: 'mots',
    expand: 'Voir plus',
    collapse: 'Réduire',
  },
  fileNav: {
    previous: '← Précédent',
    next: 'Suivant →',
    counter: '{{current}} / {{total}}',
  },
  viewer: {
    readError: 'Erreur de lecture',
    retry: 'Réessayer',
    noFile: 'Sélectionnez un fichier dans la barre latérale.',
  },
  time: {
    today: "aujourd'hui",
    daysAgo_one: 'il y a {{count}} jour',
    daysAgo_other: 'il y a {{count}} jours',
    monthsAgo_one: 'il y a {{count}} mois',
    monthsAgo_other: 'il y a {{count}} mois',
  },
}

export default fr
