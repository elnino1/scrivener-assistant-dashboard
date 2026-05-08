import type { ReviewStatus } from '../../lib/models'

const label: Record<ReviewStatus, string> = {
  todo: 'À faire',
  in_progress: 'En cours',
  rewritten: 'Réécrit',
}

const color: Record<ReviewStatus, string> = {
  todo: 'bg-gray-100 text-gray-600',
  in_progress: 'bg-yellow-100 text-yellow-700',
  rewritten: 'bg-green-100 text-green-700',
}

export default function ReviewBadge({ status }: { status: ReviewStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${color[status]}`}>
      {label[status]}
    </span>
  )
}
