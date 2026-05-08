import { describe, it, expect } from 'vitest'
import en from '../../src/i18n/locales/en'
import fr from '../../src/i18n/locales/fr'

function collectKeys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const fullKey = prefix ? `${prefix}.${key}` : key
    return typeof value === 'object' && value !== null
      ? collectKeys(value as object, fullKey)
      : [fullKey]
  })
}

describe('i18n locale parity', () => {
  const enKeys = collectKeys(en).sort()
  const frKeys = collectKeys(fr).sort()

  it('fr has the same keys as en', () => {
    expect(frKeys).toEqual(enKeys)
  })

  it('no key has an empty string value in en', () => {
    for (const key of enKeys) {
      const parts = key.split('.')
      let value: unknown = en
      for (const part of parts) value = (value as Record<string, unknown>)[part]
      expect(value, `en key "${key}" is empty`).not.toBe('')
    }
  })

  it('no key has an empty string value in fr', () => {
    for (const key of frKeys) {
      const parts = key.split('.')
      let value: unknown = fr
      for (const part of parts) value = (value as Record<string, unknown>)[part]
      expect(value, `fr key "${key}" is empty`).not.toBe('')
    }
  })
})
