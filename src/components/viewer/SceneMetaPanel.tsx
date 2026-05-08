import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Scene } from '../../lib/models'
import { formatNumber } from '../../i18n'
import StatusBadge from '../ui/StatusBadge'

interface SceneMetaPanelProps {
  scene: Scene
}

export default function SceneMetaPanel({ scene }: SceneMetaPanelProps) {
  const { t } = useTranslation()
  const [synopsisExpanded, setSynopsisExpanded] = useState(false)

  return (
    <div className="mb-4 rounded-xl border border-blue-100 bg-blue-50 p-4">
      <div className="mb-2 flex flex-wrap items-start gap-3">
        <h2 className="flex-1 text-base font-semibold text-gray-900">{scene.title}</h2>
        <div className="flex items-center gap-2">
          <StatusBadge status={scene.status} />
          <span className="text-xs text-gray-500">
            {formatNumber(scene.wordCount)} {t('meta.words')}
          </span>
        </div>
      </div>
      {scene.synopsis && (
        <div>
          <p
            className={`text-sm text-gray-600 ${synopsisExpanded ? '' : 'line-clamp-3'}`}
          >
            {scene.synopsis}
          </p>
          <button
            onClick={() => setSynopsisExpanded(e => !e)}
            className="mt-1 text-xs text-blue-500 hover:underline"
          >
            {synopsisExpanded ? t('meta.collapse') : t('meta.expand')}
          </button>
        </div>
      )}
    </div>
  )
}
