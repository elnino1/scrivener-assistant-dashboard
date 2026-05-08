import { useState, useEffect } from 'react'
import { useOutletContext, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Sidebar from '../components/viewer/Sidebar'
import MarkdownViewer from '../components/viewer/MarkdownViewer'
import FileNav from '../components/viewer/FileNav'
import type { AppShellContext } from '../components/layout/AppShell'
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

export default function ViewerPage() {
  const { data } = useOutletContext<AppShellContext>()
  const { t } = useTranslation()
  const [activeFile, setActiveFile] = useState<FileEntry | null>(null)
  const [searchParams] = useSearchParams()

  useEffect(() => {
    const uuid = searchParams.get('scene')
    if (!uuid) return
    const file =
      data.reviewFiles.find(f => f.path.includes(uuid)) ??
      data.summaryFiles.find(f => f.path.includes(uuid))
    if (file) setActiveFile(file)
  }, [data, searchParams])

  const group = activeFile ? getFileGroup(activeFile, data) : []

  return (
    <div className="flex flex-1 overflow-hidden">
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
        {activeFile && group.length > 0 && (
          <div className="flex items-center border-b border-gray-200 bg-white px-6 py-2">
            <FileNav group={group} current={activeFile} onSelect={setActiveFile} />
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-6">
          {activeFile ? (
            <>
              <h1 className="mb-4 text-xl font-bold text-gray-900">{activeFile.name}</h1>
              <MarkdownViewer file={activeFile} scenes={data.scenes} />
            </>
          ) : (
            <div className="flex h-full items-center justify-center">
              <p className="text-sm text-gray-400">{t('viewer.noFile')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
