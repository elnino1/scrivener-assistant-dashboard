import { useState, useEffect } from 'react'
import { loadHandle, saveHandle, clearHandle } from '../lib/indexeddb'

interface UsePersistedHandleResult {
  savedHandle: FileSystemDirectoryHandle | null
  saveHandle: (handle: FileSystemDirectoryHandle) => Promise<void>
  clearHandle: () => Promise<void>
  loading: boolean
}

export function usePersistedHandle(): UsePersistedHandleResult {
  const [savedHandle, setSavedHandle] = useState<FileSystemDirectoryHandle | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadHandle()
      .then(handle => setSavedHandle(handle))
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (handle: FileSystemDirectoryHandle) => {
    await saveHandle(handle)
    setSavedHandle(handle)
  }

  const handleClear = async () => {
    await clearHandle()
    setSavedHandle(null)
  }

  return { savedHandle, saveHandle: handleSave, clearHandle: handleClear, loading }
}
