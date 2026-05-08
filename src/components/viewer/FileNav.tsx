import { useTranslation } from 'react-i18next'
import type { FileEntry } from '../../lib/models'

interface FileNavProps {
  group: FileEntry[]
  current: FileEntry
  onSelect: (file: FileEntry) => void
}

export default function FileNav({ group, current, onSelect }: FileNavProps) {
  const { t } = useTranslation()
  const idx = group.findIndex(f => f === current)
  const hasPrev = idx > 0
  const hasNext = idx >= 0 && idx < group.length - 1

  return (
    <div className="flex items-center gap-2 text-sm text-gray-600">
      <button
        disabled={!hasPrev}
        onClick={() => onSelect(group[idx - 1])}
        className="rounded border border-gray-200 px-2 py-0.5 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {t('fileNav.previous')}
      </button>
      <span className="text-xs text-gray-400">
        {t('fileNav.counter', { current: idx + 1, total: group.length })}
      </span>
      <button
        disabled={!hasNext}
        onClick={() => onSelect(group[idx + 1])}
        className="rounded border border-gray-200 px-2 py-0.5 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {t('fileNav.next')}
      </button>
    </div>
  )
}
