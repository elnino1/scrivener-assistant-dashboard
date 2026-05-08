import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePersistedHandle } from '../hooks/usePersistedHandle'
import { isFileSystemAccessSupported, pickDirectory, validateAssistantFolder } from '../hooks/useFileSystem'
import Spinner from '../components/ui/Spinner'

export default function WelcomePage() {
  const navigate = useNavigate()
  const { savedHandle, saveHandle, loading } = usePersistedHandle()
  const [error, setError] = useState<string | null>(null)
  const [picking, setPicking] = useState(false)

  const fsaSupported = isFileSystemAccessSupported()

  async function openFolder(handle: FileSystemDirectoryHandle) {
    setError(null)
    // Re-request permission if it lapsed (e.g. after browser restart).
    // Must run inside a user-gesture handler.
    const perm = await handle.queryPermission({ mode: 'read' })
    if (perm !== 'granted') {
      const result = await handle.requestPermission({ mode: 'read' })
      if (result !== 'granted') {
        setError('Permission refusée. Choisissez à nouveau le dossier.')
        return
      }
    }
    const valid = await validateAssistantFolder(handle)
    if (!valid) {
      setError(
        'Dossier invalide : scene_registry.json introuvable. Choisissez un dossier .ai-assistant valide.',
      )
      return
    }
    await saveHandle(handle)
    navigate('/dashboard', { state: { handle } })
  }

  async function handlePick() {
    if (!fsaSupported) return
    setPicking(true)
    try {
      const handle = await pickDirectory()
      await openFolder(handle)
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setError(err.message)
      }
    } finally {
      setPicking(false)
    }
  }

  if (!fsaSupported) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 p-8">
        <div className="max-w-md rounded-xl border border-red-200 bg-white p-8 shadow-sm">
          <h1 className="mb-2 text-lg font-semibold text-red-700">Navigateur non supporté</h1>
          <p className="text-sm text-gray-600">
            Cette application requiert l'API File System Access, disponible dans{' '}
            <strong>Chrome</strong> ou <strong>Edge</strong>.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-8">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-2xl font-bold text-gray-900">Scrivener Dashboard</h1>
        <p className="mb-8 text-sm text-gray-500">
          Choisissez le dossier <code>.ai-assistant</code> de votre projet.
        </p>

        {loading ? (
          <Spinner />
        ) : (
          <div className="flex flex-col gap-3">
            <button
              onClick={handlePick}
              disabled={picking}
              className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {picking ? <Spinner /> : null}
              Choisir un dossier…
            </button>

            {savedHandle && (
              <button
                onClick={() => openFolder(savedHandle)}
                disabled={picking}
                className="rounded-lg border border-gray-200 px-4 py-3 text-left text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                <span className="block text-xs font-medium text-gray-400 uppercase tracking-wide mb-0.5">
                  Continuer avec
                </span>
                {savedHandle.name}
              </button>
            )}
          </div>
        )}

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        )}
      </div>
    </div>
  )
}
