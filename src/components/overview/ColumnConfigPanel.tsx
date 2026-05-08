import { useTranslation } from 'react-i18next'
import type { DashboardConfig } from '../../lib/models'

interface ColumnConfigPanelProps {
  allKeys: string[]
  columnConfig: DashboardConfig
  defaultConfig: DashboardConfig
  onSave: (config: DashboardConfig) => void
}

export default function ColumnConfigPanel({
  allKeys,
  columnConfig,
  defaultConfig,
  onSave,
}: ColumnConfigPanelProps) {
  const { t } = useTranslation()
  const selected = new Set(columnConfig.metadata_columns)

  function handleToggle(key: string, checked: boolean) {
    const next = checked
      ? [...columnConfig.metadata_columns, key]
      : columnConfig.metadata_columns.filter(k => k !== key)
    onSave({ metadata_columns: next })
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
          {t('columnPanel.heading')}
        </h2>
        <button
          onClick={() => onSave(defaultConfig)}
          className="text-xs text-gray-400 hover:text-gray-600"
        >
          {t('columnPanel.reset')}
        </button>
      </div>
      {allKeys.length === 0 ? (
        <p className="text-sm text-gray-400">{t('columnPanel.empty')}</p>
      ) : (
        <div className="flex flex-wrap gap-3">
          {allKeys.map(key => (
            <label key={key} className="flex cursor-pointer items-center gap-1.5 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={selected.has(key)}
                onChange={e => handleToggle(key, e.target.checked)}
                className="rounded border-gray-300"
              />
              {key}
            </label>
          ))}
        </div>
      )}
    </div>
  )
}
