import '@testing-library/jest-dom'
import { vi } from 'vitest'
import en from '../i18n/locales/en'

function flattenTranslations(obj: Record<string, unknown>, prefix = ''): Record<string, string> {
  return Object.entries(obj).reduce(
    (acc, [key, val]) => {
      const fullKey = prefix ? `${prefix}.${key}` : key
      if (typeof val === 'object' && val !== null) {
        Object.assign(acc, flattenTranslations(val as Record<string, unknown>, fullKey))
      } else {
        acc[fullKey] = String(val)
      }
      return acc
    },
    {} as Record<string, string>,
  )
}

const translations = flattenTranslations(en as unknown as Record<string, unknown>)

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: Record<string, unknown>) => {
      let str = translations[key] ?? key
      if (opts) {
        str = Object.entries(opts).reduce(
          (s, [k, v]) => s.replace(`{{${k}}}`, String(v)),
          str,
        )
      }
      return str
    },
  }),
  initReactI18next: { type: '3rdParty' as const, init: () => {} },
  Trans: ({ i18nKey }: { i18nKey: string }) => translations[i18nKey] ?? i18nKey,
}))
