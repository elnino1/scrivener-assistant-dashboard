import { Link, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

interface TopBarProps {
  projectName: string
  onChangeLivre: () => void
}

export default function TopBar({ projectName, onChangeLivre }: TopBarProps) {
  const { pathname } = useLocation()
  const { t } = useTranslation()

  return (
    <header className="flex h-12 flex-shrink-0 items-center gap-6 border-b border-gray-200 bg-white px-6">
      <span className="font-semibold text-gray-900">{projectName}</span>
      <nav className="flex flex-1 gap-4">
        <Link
          to="/dashboard"
          className={
            pathname === '/dashboard'
              ? 'text-sm font-medium text-blue-600'
              : 'text-sm text-gray-500 hover:text-gray-700'
          }
        >
          {t('nav.dashboard')}
        </Link>
      </nav>
      <span className="text-xs text-gray-300">v{__APP_VERSION__}</span>
      <button
        onClick={onChangeLivre}
        className="text-sm text-gray-500 hover:text-gray-700"
      >
        {t('nav.changeBook')}
      </button>
    </header>
  )
}
