import { useTranslation } from 'react-i18next'
import type { ReviewStatus } from '../../lib/models'

const color: Record<ReviewStatus, string> = {
  todo: 'bg-gray-100 text-gray-600',
  in_progress: 'bg-yellow-100 text-yellow-700',
  rewritten: 'bg-green-100 text-green-700',
}

export default function ReviewBadge({ status }: { status: ReviewStatus }) {
  const { t } = useTranslation()
  const labelKey: Record<ReviewStatus, string> = {
    todo: t('reviewBadge.todo'),
    in_progress: t('reviewBadge.inProgress'),
    rewritten: t('reviewBadge.rewritten'),
  }
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${color[status]}`}>
      {labelKey[status]}
    </span>
  )
}
