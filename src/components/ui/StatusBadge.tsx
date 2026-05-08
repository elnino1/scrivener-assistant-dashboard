function deriveColor(status: string | null): string {
  if (!status || status === 'To Do') return 'bg-gray-100 text-gray-500'
  if (status.toLowerCase().includes('draft')) return 'bg-blue-100 text-blue-700'
  return 'bg-purple-100 text-purple-700'
}

export default function StatusBadge({ status }: { status: string | null }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${deriveColor(status)}`}>
      {status ?? '—'}
    </span>
  )
}
