import { useState, useMemo } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { usePersistedHandle } from '../hooks/usePersistedHandle'
import { useAssistantData } from '../hooks/useAssistantData'
import { useColumnConfig } from '../hooks/useColumnConfig'
import StatsBar from '../components/overview/StatsBar'
import ProgressionTree from '../components/overview/ProgressionTree'
import SceneGrid from '../components/overview/SceneGrid'
import ColumnConfigPanel from '../components/overview/ColumnConfigPanel'
import Spinner from '../components/ui/Spinner'
import type { AssistantData } from '../lib/models'

function DashboardContent({ data }: { data: AssistantData }) {
  const { columnConfig, saveColumnConfig } = useColumnConfig(data.config)
  const [showConfig, setShowConfig] = useState(false)

  const allKeys = useMemo(() => {
    const set = new Set<string>()
    for (const s of data.scenes) {
      Object.keys(s.customMetadata).forEach(k => set.add(k))
    }
    return Array.from(set).sort()
  }, [data.scenes])

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-900">{data.projectName}</h1>
          <Link to="/" className="text-sm text-gray-500 hover:text-gray-700">
            Changer de livre
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 p-6">
        <StatsBar scenes={data.scenes} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <ProgressionTree scenes={data.scenes} />
          </div>
          <div className="space-y-4 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                Scènes
              </h2>
              <button
                onClick={() => setShowConfig(o => !o)}
                className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50"
              >
                Configurer les colonnes
              </button>
            </div>
            {showConfig && (
              <ColumnConfigPanel
                allKeys={allKeys}
                columnConfig={columnConfig}
                defaultConfig={data.config}
                onSave={saveColumnConfig}
              />
            )}
            <SceneGrid scenes={data.scenes} columnConfig={columnConfig} />
          </div>
        </div>
      </main>
    </div>
  )
}

export default function DashboardPage() {
  const { savedHandle, loading: handleLoading } = usePersistedHandle()
  const { data, loading: dataLoading, error } = useAssistantData(savedHandle)

  if (handleLoading || dataLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    )
  }

  if (!savedHandle) {
    return <Navigate to="/" replace />
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-sm text-red-600">{error}</p>
          <Link to="/" className="text-sm text-blue-600 hover:underline">
            Changer de livre
          </Link>
        </div>
      </div>
    )
  }

  if (!data) return null

  return <DashboardContent data={data} />
}
