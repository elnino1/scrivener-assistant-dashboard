import type { ReviewStatus } from './models'

interface FrontmatterResult {
  data: Record<string, unknown>
  body: string
}

export function extractFrontmatter(content: string): FrontmatterResult {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!match) {
    return { data: {}, body: content }
  }
  const yamlStr = match[1]
  const body = match[2]
  try {
    const data = parseSimpleYaml(yamlStr)
    return { data, body }
  } catch {
    return { data: {}, body }
  }
}

function parseSimpleYaml(yaml: string): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const line of yaml.split('\n')) {
    const colonIdx = line.indexOf(':')
    if (colonIdx === -1) continue
    const key = line.slice(0, colonIdx).trim()
    let value = line.slice(colonIdx + 1).trim()
    // Strip surrounding single or double quotes
    if ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    if (key) result[key] = value
  }
  return result
}

export function inferReviewStatus(
  hasReview: boolean,
  frontmatterData: Record<string, unknown> | null,
): ReviewStatus {
  if (!hasReview) return 'todo'
  if (frontmatterData?.status === 'rewritten') return 'rewritten'
  return 'in_progress'
}
