import { useState, useMemo } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useColumnConfig } from '../hooks/useColumnConfig'
import StatsBar from '../components/overview/StatsBar'
import ProgressionTree from '../components/overview/ProgressionTree'
import SceneGrid from '../components/overview/SceneGrid'
import ColumnConfigPanel from '../components/overview/ColumnConfigPanel'
import EmptyState from '../components/ui/EmptyState'
import type { AppShellContext } from '../components/layout/AppShell'

export default function DashboardPage() {
  const { data } = useOutletContext<AppShellContext>()
  const { columnConfig, saveColumnConfig } = useColumnConfig(data.config)
  const [showConfig, setShowConfig] = useState(false)

  const allKeys = useMemo(() => {
    const set = new Set<string>()
    for (const s of data.scenes) {
      Object.keys(s.customMetadata).forEach(k => set.add(k))
    }
    return Array.from(set).sort()
  }, [data.scenes])

  if (data.scenes.length === 0) {
    return (
      <div className="flex-1">
        <EmptyState message="Aucune scène trouvée dans le registre." />
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50">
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
