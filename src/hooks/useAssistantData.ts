import { useState, useEffect } from 'react'
import { parseRegistry } from '../lib/registry'
import { readFile, listEntries } from '../lib/filesystem'
import { extractFrontmatter, inferReviewStatus } from '../lib/parser'
import type { AssistantData, DashboardConfig, FileEntry, Scene } from '../lib/models'

const DEFAULT_CONFIG: DashboardConfig = {
  metadata_columns: ['Score', 'Personnages présents'],
}

async function getFileHandle(
  dir: FileSystemDirectoryHandle,
  name: string,
): Promise<FileSystemFileHandle | null> {
  try {
    return await dir.getFileHandle(name)
  } catch {
    return null
  }
}

async function getSubDir(
  dir: FileSystemDirectoryHandle,
  name: string,
): Promise<FileSystemDirectoryHandle | null> {
  try {
    return await dir.getDirectoryHandle(name)
  } catch {
    return null
  }
}

async function readConfig(
  root: FileSystemDirectoryHandle,
): Promise<DashboardConfig> {
  const handle = await getFileHandle(root, 'dashboard.config.json')
  if (!handle) return DEFAULT_CONFIG
  try {
    const text = await readFile(handle)
    const parsed = JSON.parse(text) as Partial<DashboardConfig>
    return {
      metadata_columns: Array.isArray(parsed.metadata_columns)
        ? parsed.metadata_columns
        : DEFAULT_CONFIG.metadata_columns,
    }
  } catch {
    return DEFAULT_CONFIG
  }
}

async function buildScenes(
  registryText: string,
  reviewFiles: FileEntry[],
): Promise<Scene[]> {
  const { scenes: registryScenes } = parseRegistry(registryText)

  return Promise.all(
    registryScenes.map(async (rs) => {
      let frontmatterData: Record<string, unknown> | null = null

      if (rs.hasReview) {
        const match = reviewFiles.find(e => e.path.includes(rs.uuid))
        if (match) {
          const text = await readFile(match.handle)
          frontmatterData = extractFrontmatter(text).data as Record<string, unknown>
        }
      }

      return {
        ...rs,
        reviewStatus: inferReviewStatus(rs.hasReview, frontmatterData),
      } satisfies Scene
    }),
  )
}

interface UseAssistantDataResult {
  data: AssistantData | null
  loading: boolean
  error: string | null
}

export function useAssistantData(
  handle: FileSystemDirectoryHandle | null,
): UseAssistantDataResult {
  const [data, setData] = useState<AssistantData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!handle) {
      setData(null)
      setError(null)
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    async function load() {
      try {
        const registryHandle = await handle!.getFileHandle('scene_registry.json')
        const registryText = await readFile(registryHandle)
        const { project, generatedAt } = parseRegistry(registryText)

        const reviewFiles = await getSubDir(handle!, 'reviews').then(d =>
          d ? listEntries(d) : [],
        )

        const [scenes, config, summaryFiles, worldFiles, noteFiles, stateFiles, promptFiles] =
          await Promise.all([
            buildScenes(registryText, reviewFiles),
            readConfig(handle!),
            getSubDir(handle!, 'summaries').then(d => (d ? listEntries(d) : [])),
            getSubDir(handle!, 'world').then(d => (d ? listEntries(d) : [])),
            getSubDir(handle!, 'notes').then(d => (d ? listEntries(d) : [])),
            getSubDir(handle!, 'state').then(d => (d ? listEntries(d) : [])),
            getSubDir(handle!, 'prompts').then(d => (d ? listEntries(d) : [])),
          ])

        setData({
          rootHandle: handle!,
          projectName: project,
          generatedAt,
          scenes,
          config,
          reviewFiles,
          summaryFiles,
          worldFiles,
          noteFiles,
          stateFiles,
          promptFiles,
        })
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur de chargement')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [handle])

  return { data, loading, error }
}
