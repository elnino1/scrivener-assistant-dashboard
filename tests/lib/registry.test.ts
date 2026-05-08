import { describe, it, expect } from 'vitest'
import { parseRegistry } from '../../src/lib/registry'

const VALID_REGISTRY = JSON.stringify({
  project: 'Mere',
  generated_at: '2026-05-08T12:07:26',
  scene_count: 2,
  scenes: [
    {
      uuid: 'AAA',
      title: 'Scene One',
      type: 'Text',
      binder_path: ['Mère', 'Célestia', 'Arc 1', 'Scene One'],
      status: 'Draft - 1',
      word_count: 500,
      synopsis: 'A short synopsis',
      custom_metadata: { Score: '7/10' },
      summary: 'Summary text',
      has_review: true,
      review_updated_at: '2026-05-05T22:23:41',
    },
    {
      uuid: 'BBB',
      title: 'Scene Two',
      type: 'Text',
      binder_path: ['Mère', 'Hope', 'Scene Two'],
      status: null,
      word_count: 0,
      synopsis: null,
      custom_metadata: {},
      summary: null,
      has_review: false,
      review_updated_at: null,
    },
  ],
})

describe('parseRegistry', () => {
  it('parses a valid registry JSON', () => {
    const result = parseRegistry(VALID_REGISTRY)
    expect(result.project).toBe('Mere')
    expect(result.generatedAt).toBe('2026-05-08T12:07:26')
    expect(result.scenes).toHaveLength(2)
  })

  it('maps scene fields correctly', () => {
    const { scenes } = parseRegistry(VALID_REGISTRY)
    const s = scenes[0]
    expect(s.uuid).toBe('AAA')
    expect(s.title).toBe('Scene One')
    expect(s.binderPath).toEqual(['Mère', 'Célestia', 'Arc 1', 'Scene One'])
    expect(s.status).toBe('Draft - 1')
    expect(s.wordCount).toBe(500)
    expect(s.synopsis).toBe('A short synopsis')
    expect(s.customMetadata).toEqual({ Score: '7/10' })
    expect(s.summaryText).toBe('Summary text')
    expect(s.hasReview).toBe(true)
    expect(s.reviewUpdatedAt).toBe('2026-05-05T22:23:41')
  })

  it('handles null optional fields without throwing', () => {
    const { scenes } = parseRegistry(VALID_REGISTRY)
    const s = scenes[1]
    expect(s.status).toBeNull()
    expect(s.synopsis).toBeNull()
    expect(s.summaryText).toBeNull()
    expect(s.reviewUpdatedAt).toBeNull()
    expect(s.customMetadata).toEqual({})
  })

  it('throws on invalid JSON', () => {
    expect(() => parseRegistry('not json')).toThrow()
  })

  it('handles missing optional top-level fields gracefully', () => {
    const minimal = JSON.stringify({ project: 'X', generated_at: '', scene_count: 0, scenes: [] })
    const result = parseRegistry(minimal)
    expect(result.scenes).toHaveLength(0)
  })
})
