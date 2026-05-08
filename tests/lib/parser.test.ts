import { describe, it, expect } from 'vitest'
import { inferReviewStatus, extractFrontmatter } from '../../src/lib/parser'

describe('extractFrontmatter', () => {
  it('returns body and empty data when no frontmatter', () => {
    const result = extractFrontmatter('## Hello\nworld')
    expect(result.body).toBe('## Hello\nworld')
    expect(result.data).toEqual({})
  })

  it('parses YAML frontmatter and strips it from body', () => {
    const input = '---\nstatus: rewritten\n---\n\n## Content'
    const result = extractFrontmatter(input)
    expect(result.data).toEqual({ status: 'rewritten' })
    expect(result.body).toBe('\n## Content')
  })

  it('handles malformed YAML gracefully', () => {
    const input = '---\n: broken: yaml:\n---\n## Content'
    const result = extractFrontmatter(input)
    expect(result.body).toBe('## Content')
  })

  it('ignores a lone --- not forming a block', () => {
    const input = '## Title\n---\nsome text'
    const result = extractFrontmatter(input)
    expect(result.data).toEqual({})
    expect(result.body).toBe('## Title\n---\nsome text')
  })
})

describe('inferReviewStatus', () => {
  it('returns todo when hasReview is false', () => {
    expect(inferReviewStatus(false, null)).toBe('todo')
  })

  it('returns in_progress when hasReview true and no rewritten flag', () => {
    expect(inferReviewStatus(true, {})).toBe('in_progress')
    expect(inferReviewStatus(true, { status: 'other' })).toBe('in_progress')
  })

  it('returns rewritten when frontmatter has status: rewritten', () => {
    expect(inferReviewStatus(true, { status: 'rewritten' })).toBe('rewritten')
  })

  it('returns in_progress when hasReview true but frontmatterData is null', () => {
    expect(inferReviewStatus(true, null)).toBe('in_progress')
  })
})
