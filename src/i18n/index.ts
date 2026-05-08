import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en'
import fr from './locales/fr'
import type { AppLanguage } from '../lib/models'

const LANG_KEY = 'dashboard-lang'
export const VALID_LANGUAGES: AppLanguage[] = ['en', 'fr']

export function persistLanguage(lang: AppLanguage): void {
  try {
    localStorage.setItem(LANG_KEY, lang)
  } catch {
    // ignore in environments without localStorage (tests, SSR)
  }
}

function getPersistedLanguage(): AppLanguage {
  try {
    const stored = localStorage.getItem(LANG_KEY)
    return VALID_LANGUAGES.includes(stored as AppLanguage) ? (stored as AppLanguage) : 'en'
  } catch {
    return 'en'
  }
}

i18n.use(initReactI18next).init({
  lng: getPersistedLanguage(),
  fallbackLng: 'en',
  resources: {
    en: { translation: en },
    fr: { translation: fr },
  },
  interpolation: { escapeValue: false },
})

export function formatNumber(n: number): string {
  const locale = i18n.language === 'fr' ? 'fr-FR' : 'en-US'
  return n.toLocaleString(locale)
}

export default i18n
