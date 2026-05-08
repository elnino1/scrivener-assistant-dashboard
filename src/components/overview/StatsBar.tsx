import type { Scene } from '../../lib/models'

function isWritten(status: string | null): boolean {
  return status !== null && status !== 'To Do'
}

interface StatProps {
  label: string
  value: string | number
}

function Stat({ label, value }: StatProps) {
  return (
    <div className="flex flex-col">
      <span className="text-2xl font-bold text-gray-900">{value}</span>
      <span className="text-xs text-gray-500 uppercase tracking-wide">{label}</span>
    </div>
  )
}

export default function StatsBar({ scenes }: { scenes: Scene[] }) {
  const total = scenes.length
  const written = scenes.filter(s => isWritten(s.status)).length
  const totalWords = scenes.reduce((sum, s) => sum + s.wordCount, 0)
  const todo = scenes.filter(s => s.reviewStatus === 'todo').length
  const inProgress = scenes.filter(s => s.reviewStatus === 'in_progress').length
  const rewritten = scenes.filter(s => s.reviewStatus === 'rewritten').length

  return (
    <div className="grid grid-cols-3 gap-6 rounded-xl border border-gray-200 bg-white p-6 sm:grid-cols-6">
      <Stat label="Scènes" value={total} />
      <Stat label="Rédigées" value={written} />
      <Stat label="Mots" value={totalWords.toLocaleString('fr-FR')} />
      <Stat label="À réviser" value={todo} />
      <Stat label="En cours" value={inProgress} />
      <Stat label="Réécrites" value={rewritten} />
    </div>
  )
}
