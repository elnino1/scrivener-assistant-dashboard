import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import type { Scene, DashboardConfig } from '../../lib/models'
import ReviewBadge from '../ui/ReviewBadge'
import StatusBadge from '../ui/StatusBadge'

function formatRelativeDate(dateStr: string | null): string {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const diffDays = Math.floor((Date.now() - date.getTime()) / 86_400_000)
  if (diffDays === 0) return "aujourd'hui"
  if (diffDays === 1) return 'il y a 1 j'
  if (diffDays < 30) return `il y a ${diffDays} j`
  const months = Math.floor(diffDays / 30)
  return months === 1 ? 'il y a 1 mois' : `il y a ${months} mois`
}

interface SceneRowProps {
  scene: Scene
  columnConfig: DashboardConfig
}

function SceneRow({ scene, columnConfig }: SceneRowProps) {
  const breadcrumb = scene.binderPath.slice(0, -1).join(' › ')
  const relDate = formatRelativeDate(scene.reviewUpdatedAt)

  return (
    <tr className="group relative border-b border-gray-100 hover:bg-gray-50">
      <td className="px-3 py-2">
        <div className="relative">
          <Link
            to={`/viewer?scene=${scene.uuid}`}
            className="font-medium text-blue-600 hover:underline"
          >
            {scene.title}
          </Link>
          {scene.synopsis && (
            <div className="pointer-events-none absolute left-0 top-full z-10 hidden w-64 rounded-lg border border-gray-200 bg-white p-3 text-xs text-gray-600 shadow-lg group-hover:block">
              {scene.synopsis}
            </div>
          )}
        </div>
      </td>
      <td className="px-3 py-2 text-sm text-gray-500">{breadcrumb}</td>
      <td className="px-3 py-2">
        <StatusBadge status={scene.status} />
      </td>
      <td className="px-3 py-2 text-right text-sm tabular-nums text-gray-700">
        {scene.wordCount.toLocaleString('fr-FR')}
      </td>
      <td className="px-3 py-2">
        <div className="flex items-center gap-2">
          <ReviewBadge status={scene.reviewStatus} />
          {relDate && <span className="text-xs text-gray-400">{relDate}</span>}
        </div>
      </td>
      {columnConfig.metadata_columns.map(col => (
        <td key={col} className="px-3 py-2 text-sm text-gray-700">
          {scene.customMetadata[col] ?? ''}
        </td>
      ))}
    </tr>
  )
}

interface SceneGridProps {
  scenes: Scene[]
  columnConfig: DashboardConfig
}

export default function SceneGrid({ scenes, columnConfig }: SceneGridProps) {
  const [filterThread, setFilterThread] = useState<string>('all')

  const threads = useMemo(() => {
    const set = new Set<string>()
    for (const s of scenes) {
      if (s.binderPath.length > 1) set.add(s.binderPath[1])
    }
    return Array.from(set)
  }, [scenes])

  const filtered =
    filterThread === 'all' ? scenes : scenes.filter(s => s.binderPath[1] === filterThread)

  return (
    <div>
      {threads.length > 1 && (
        <div className="mb-3">
          <select
            value={filterThread}
            onChange={e => setFilterThread(e.target.value)}
            className="rounded border border-gray-200 px-2 py-1 text-sm text-gray-700"
          >
            <option value="all">Tous les fils</option>
            {threads.map(t => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
              <th className="px-3 py-3 text-left">Scène</th>
              <th className="px-3 py-3 text-left">Fil narratif</th>
              <th className="px-3 py-3 text-left">Statut</th>
              <th className="px-3 py-3 text-right">Mots</th>
              <th className="px-3 py-3 text-left">Révision</th>
              {columnConfig.metadata_columns.map(col => (
                <th key={col} className="px-3 py-3 text-left">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(scene => (
              <SceneRow key={scene.uuid} scene={scene} columnConfig={columnConfig} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
