import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useAssistantData } from '../../src/hooks/useAssistantData'

// ── helpers ──────────────────────────────────────────────────────────────────

function makeFile(content: string): FileSystemFileHandle {
  return {
    kind: 'file',
    name: 'file.md',
    getFile: vi.fn().mockResolvedValue({ text: () => Promise.resolve(content) }),
  } as unknown as FileSystemFileHandle
}

function makeDir(
  children: Record<string, FileSystemFileHandle | Record<string, unknown>>,
  name = 'root',
): FileSystemDirectoryHandle {
  return {
    kind: 'directory',
    name,
    getFileHandle: vi.fn(async (fname: string) => {
      const entry = children[fname]
      if (!entry) throw new DOMException('Not found', 'NotFoundError')
      return entry
    }),
    getDirectoryHandle: vi.fn(async (dname: string) => {
      const entry = children[dname]
      if (!entry) throw new DOMException('Not found', 'NotFoundError')
      return entry
    }),
    entries: vi.fn(async function* () {
      for (const [key, val] of Object.entries(children)) {
        yield [key, val]
      }
    }),
  } as unknown as FileSystemDirectoryHandle
}

const TWO_SCENE_REGISTRY = JSON.stringify({
  project: 'TestBook',
  generated_at: '2026-05-08T00:00:00',
  scene_count: 2,
  scenes: [
    {
      uuid: 'AAA',
      title: 'Scene A',
      type: 'Text',
      binder_path: ['Book', 'Thread1', 'Scene A'],
      status: 'Draft - 1',
      word_count: 300,
      synopsis: 'Synopsis A',
      custom_metadata: { Score: '8/10' },
      summary: 'Summary A',
      has_review: true,
      review_updated_at: '2026-05-01T00:00:00',
    },
    {
      uuid: 'BBB',
      title: 'Scene B',
      type: 'Text',
      binder_path: ['Book', 'Thread2', 'Scene B'],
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

const DASHBOARD_CONFIG = JSON.stringify({ metadata_columns: ['Score'] })

// ── mocks ─────────────────────────────────────────────────────────────────────

vi.mock('../../src/lib/indexeddb', () => ({
  loadHandle: vi.fn().mockResolvedValue(null),
  saveHandle: vi.fn(),
  clearHandle: vi.fn(),
  loadColumnConfig: vi.fn().mockResolvedValue(null),
  saveColumnConfig: vi.fn(),
}))

function buildRootDir(opts: { hasConfig?: boolean; hasNotes?: boolean } = {}) {
  const children: Record<string, unknown> = {
    'scene_registry.json': makeFile(TWO_SCENE_REGISTRY),
  }
  if (opts.hasConfig) {
    children['dashboard.config.json'] = makeFile(DASHBOARD_CONFIG)
  }
  if (opts.hasNotes) {
    children['notes'] = makeDir({ 'note1.md': makeFile('# Note') }, 'notes')
  }
  return makeDir(children as Record<string, FileSystemFileHandle>)
}

beforeEach(() => {
  vi.clearAllMocks()
})

// ── tests ─────────────────────────────────────────────────────────────────────

describe('useAssistantData', () => {
  it('starts in loading state', () => {
    const handle = buildRootDir()
    const { result } = renderHook(() => useAssistantData(handle))
    expect(result.current.loading).toBe(true)
    expect(result.current.data).toBeNull()
  })

  it('returns null when handle is null', async () => {
    const { result } = renderHook(() => useAssistantData(null))
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data).toBeNull()
    expect(result.current.error).toBeNull()
  })

  it('parses scene_registry.json and returns scenes', async () => {
    const handle = buildRootDir()
    const { result } = renderHook(() => useAssistantData(handle))
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data?.scenes).toHaveLength(2)
    expect(result.current.data?.projectName).toBe('TestBook')
  })

  it('derives reviewStatus correctly per scene', async () => {
    const handle = buildRootDir()
    const { result } = renderHook(() => useAssistantData(handle))
    await waitFor(() => expect(result.current.loading).toBe(false))
    const scenes = result.current.data!.scenes
    expect(scenes[0].reviewStatus).toBe('in_progress') // has_review: true, no frontmatter
    expect(scenes[1].reviewStatus).toBe('todo')         // has_review: false
  })

  it('uses default config when dashboard.config.json absent', async () => {
    const handle = buildRootDir()
    const { result } = renderHook(() => useAssistantData(handle))
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data?.config.metadata_columns).toContain('Score')
  })

  it('reads dashboard.config.json when present', async () => {
    const handle = buildRootDir({ hasConfig: true })
    const { result } = renderHook(() => useAssistantData(handle))
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data?.config.metadata_columns).toEqual(['Score'])
  })

  it('populates noteFiles from notes/ directory', async () => {
    const handle = buildRootDir({ hasNotes: true })
    const { result } = renderHook(() => useAssistantData(handle))
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data?.noteFiles.length).toBeGreaterThan(0)
  })

  it('handles missing optional directories gracefully', async () => {
    const handle = buildRootDir()
    const { result } = renderHook(() => useAssistantData(handle))
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data?.noteFiles).toEqual([])
    expect(result.current.error).toBeNull()
  })
})
