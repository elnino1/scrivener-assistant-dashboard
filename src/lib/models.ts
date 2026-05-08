export type ReviewStatus = 'todo' | 'in_progress' | 'rewritten'

export interface RegistryScene {
  uuid: string
  title: string
  type: string
  binderPath: string[]
  status: string | null
  wordCount: number
  synopsis: string | null
  customMetadata: Record<string, string>
  summaryText: string | null
  hasReview: boolean
  reviewUpdatedAt: string | null
}

export interface Scene extends RegistryScene {
  reviewStatus: ReviewStatus
}

export type AppLanguage = 'en' | 'fr'

export interface DashboardConfig {
  metadata_columns: string[]
  language?: AppLanguage
}

export const DEFAULT_DASHBOARD_CONFIG: DashboardConfig = {
  metadata_columns: ['Score', 'Personnages présents'],
}

export interface FileEntry {
  path: string
  handle: FileSystemFileHandle
  name: string
}

export interface AssistantData {
  rootHandle: FileSystemDirectoryHandle
  projectName: string
  generatedAt: string
  scenes: Scene[]
  config: DashboardConfig
  reviewFiles: FileEntry[]
  summaryFiles: FileEntry[]
  worldFiles: FileEntry[]
  noteFiles: FileEntry[]
  stateFiles: FileEntry[]
  promptFiles: FileEntry[]
}

export interface ParsedRegistry {
  project: string
  generatedAt: string
  scenes: RegistryScene[]
}
