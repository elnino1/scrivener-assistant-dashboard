import type { FileEntry } from '../../lib/models'

interface FileNavProps {
  group: FileEntry[]
  current: FileEntry
  onSelect: (file: FileEntry) => void
}

export default function FileNav({ group, current, onSelect }: FileNavProps) {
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
        ← Précédent
      </button>
      <span className="text-xs text-gray-400">
        {idx + 1} / {group.length}
      </span>
      <button
        disabled={!hasNext}
        onClick={() => onSelect(group[idx + 1])}
        className="rounded border border-gray-200 px-2 py-0.5 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Suivant →
      </button>
    </div>
  )
}
