import { describe, it, expect, beforeEach, vi } from 'vitest'
import { saveHandle, loadHandle, clearHandle, saveColumnConfig, loadColumnConfig } from '../../src/lib/indexeddb'
import type { DashboardConfig } from '../../src/lib/models'

// jsdom doesn't ship IndexedDB — use a minimal fake
const store: Record<string, unknown> = {}
const fakeIDB = {
  get: vi.fn((key: string) => Promise.resolve(store[key])),
  set: vi.fn((key: string, val: unknown) => { store[key] = val; return Promise.resolve() }),
  del: vi.fn((key: string) => { delete store[key]; return Promise.resolve() }),
}
vi.mock('idb-keyval', () => ({
  get: (k: string) => fakeIDB.get(k),
  set: (k: string, v: unknown) => fakeIDB.set(k, v),
  del: (k: string) => fakeIDB.del(k),
}))

beforeEach(() => {
  Object.keys(store).forEach(k => delete store[k])
  vi.clearAllMocks()
})

describe('handle persistence', () => {
  it('saves and loads a handle', async () => {
    const handle = { kind: 'directory', name: 'test' } as unknown as FileSystemDirectoryHandle
    await saveHandle(handle)
    const loaded = await loadHandle()
    expect(loaded).toBe(handle)
  })

  it('returns null when no handle stored', async () => {
    const loaded = await loadHandle()
    expect(loaded).toBeNull()
  })

  it('clears a saved handle', async () => {
    const handle = { kind: 'directory', name: 'test' } as unknown as FileSystemDirectoryHandle
    await saveHandle(handle)
    await clearHandle()
    const loaded = await loadHandle()
    expect(loaded).toBeNull()
  })
})

describe('column config persistence', () => {
  it('saves and loads column config', async () => {
    const config: DashboardConfig = { metadata_columns: ['Score', 'Philosophie'] }
    await saveColumnConfig(config)
    const loaded = await loadColumnConfig()
    expect(loaded).toEqual(config)
  })

  it('returns null when no config stored', async () => {
    const loaded = await loadColumnConfig()
    expect(loaded).toBeNull()
  })
})
