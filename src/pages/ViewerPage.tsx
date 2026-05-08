import { useState, useEffect } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { usePersistedHandle } from '../hooks/usePersistedHandle'
import { useAssistantData } from '../hooks/useAssistantData'
import Sidebar from '../components/viewer/Sidebar'
import MarkdownViewer from '../components/viewer/MarkdownViewer'
import FileNav from '../components/viewer/FileNav'
import Spinner from '../components/ui/Spinner'
import type { AssistantData, FileEntry } from '../lib/models'

function getFileGroup(file: FileEntry, data: AssistantData): FileEntry[] {
  if (data.reviewFiles.includes(file)) return data.reviewFiles
  if (data.summaryFiles.includes(file)) return data.summaryFiles
  if (data.worldFiles.includes(file)) return data.worldFiles
  if (data.noteFiles.includes(file)) return data.noteFiles
  if (data.stateFiles.includes(file)) return data.stateFiles
  if (data.promptFiles.includes(file)) return data.promptFiles
  return []
}

function ViewerContent({ data }: { data: AssistantData }) {
  const [activeFile, setActiveFile] = useState<FileEntry | null>(null)
  const [searchParams] = useSearchParams()

  useEffect(() => {
    const uuid = searchParams.get('scene')
    if (!uuid || !data) return
    const file =
      data.reviewFiles.find(f => f.path.includes(uuid)) ??
      data.summaryFiles.find(f => f.path.includes(uuid))
    if (file) setActiveFile(file)
  }, [data, searchParams])

  const group = activeFile ? getFileGroup(activeFile, data) : []

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <div className="w-64 flex-shrink-0 overflow-hidden">
        <Sidebar
          scenes={data.scenes}
          reviewFiles={data.reviewFiles}
          summaryFiles={data.summaryFiles}
          worldFiles={data.worldFiles}
          stateFiles={data.stateFiles}
          noteFiles={data.noteFiles}
          promptFiles={data.promptFiles}
          activeFile={activeFile}
          onSelect={setActiveFile}
        />
      </div>

      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex items-center gap-4 border-b border-gray-200 bg-white px-6 py-3">
          <Link to="/dashboard" className="text-sm text-gray-500 hover:text-gray-700">
            ← Tableau de bord
          </Link>
          {activeFile && group.length > 0 && (
            <FileNav group={group} current={activeFile} onSelect={setActiveFile} />
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {activeFile ? (
            <>
              <h1 className="mb-4 text-xl font-bold text-gray-900">{activeFile.name}</h1>
              <MarkdownViewer file={activeFile} scenes={data.scenes} />
            </>
          ) : (
            <div className="flex h-full items-center justify-center">
              <p className="text-sm text-gray-400">
                Sélectionnez un fichier dans la barre latérale.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ViewerPage() {
  const { savedHandle, loading: handleLoading } = usePersistedHandle()
  const { data, loading: dataLoading, error } = useAssistantData(savedHandle)

  if (handleLoading || dataLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    )
  }

  if (!savedHandle) return <Navigate to="/" replace />

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-red-600">{error}</p>
      </div>
    )
  }

  if (!data) return null

  return <ViewerContent data={data} />
}
