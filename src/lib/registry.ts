import type { ParsedRegistry, RegistryScene } from './models'

interface RawScene {
  uuid: string
  title: string
  type: string
  binder_path: string[]
  status: string | null
  word_count: number
  synopsis: string | null
  custom_metadata: Record<string, string>
  summary: string | null
  has_review: boolean
  review_updated_at: string | null
}

function mapScene(raw: RawScene): RegistryScene {
  return {
    uuid: raw.uuid ?? '',
    title: raw.title ?? '',
    type: raw.type ?? 'Text',
    binderPath: Array.isArray(raw.binder_path) ? raw.binder_path : [],
    status: raw.status ?? null,
    wordCount: raw.word_count ?? 0,
    synopsis: raw.synopsis ?? null,
    customMetadata: raw.custom_metadata ?? {},
    summaryText: raw.summary ?? null,
    hasReview: raw.has_review ?? false,
    reviewUpdatedAt: raw.review_updated_at ?? null,
  }
}

export function parseRegistry(json: string): ParsedRegistry {
  const raw = JSON.parse(json) as {
    project: string
    generated_at: string
    scene_count: number
    scenes: RawScene[]
  }
  return {
    project: raw.project ?? '',
    generatedAt: raw.generated_at ?? '',
    scenes: (raw.scenes ?? []).map(mapScene),
  }
}
