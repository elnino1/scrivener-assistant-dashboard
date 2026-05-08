const en = {
  welcome: {
    title: 'Scrivener Dashboard',
    subtitle: 'Choose the .ai-assistant folder of your project.',
    chooseFolder: 'Choose a folder…',
    continueWith: 'Continue with',
    unsupportedTitle: 'Browser not supported',
    unsupportedBody:
      'This app requires the File System Access API, available in Chrome or Edge.',
    permissionDenied: 'Permission denied. Please choose the folder again.',
    invalidFolder:
      'Invalid folder: scene_registry.json not found. Please choose a valid .ai-assistant folder.',
  },
  shell: {
    retry: 'Retry',
    error: 'Failed to load data.',
  },
  nav: {
    dashboard: 'Dashboard',
    changeBook: 'Change book',
  },
  stats: {
    scenes: 'Scenes',
    written: 'Written',
    words: 'Words',
    toReview: 'To review',
    inProgress: 'In progress',
    rewritten: 'Rewritten',
  },
  progression: {
    heading: 'Progression',
    words: 'words',
    writtenLabel: '{{written}} / {{total}} written',
    empty: 'No scenes.',
  },
  grid: {
    colScene: 'Scene',
    colThread: 'Narrative thread',
    colStatus: 'Status',
    colWords: 'Words',
    colReview: 'Review',
    filterAll: 'All threads',
  },
  columnPanel: {
    heading: 'Displayed columns',
    reset: 'Reset',
    empty: 'No metadata available.',
  },
  reviewBadge: {
    todo: 'To review',
    inProgress: 'In progress',
    rewritten: 'Rewritten',
  },
  sidebar: {
    reviews: 'Reviews',
    summaries: 'Summaries',
    world: 'World',
    state: 'State',
    notes: 'Notes',
    prompts: 'Prompts',
    noFiles: 'No files.',
  },
  meta: {
    words: 'words',
    expand: 'Show more',
    collapse: 'Show less',
  },
  fileNav: {
    previous: '← Previous',
    next: 'Next →',
    counter: '{{current}} / {{total}}',
  },
  viewer: {
    readError: 'Read error',
    retry: 'Retry',
    noFile: 'Select a file from the sidebar.',
  },
  time: {
    today: 'today',
    daysAgo_one: '{{count}} day ago',
    daysAgo_other: '{{count}} days ago',
    monthsAgo_one: '{{count}} month ago',
    monthsAgo_other: '{{count}} months ago',
  },
} as const

export default en

type DeepString<T> = { [K in keyof T]: T[K] extends object ? DeepString<T[K]> : string }
export type TranslationShape = DeepString<typeof en>
