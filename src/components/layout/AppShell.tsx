import { useEffect } from 'react'
import { useNavigate, Outlet, Navigate } from 'react-router-dom'
import { usePersistedHandle } from '../../hooks/usePersistedHandle'
import { useAssistantData } from '../../hooks/useAssistantData'
import TopBar from './TopBar'
import Spinner from '../ui/Spinner'
import { useTranslation } from 'react-i18next'
import i18n, { persistLanguage } from '../../i18n'
import type { AssistantData } from '../../lib/models'

export interface AppShellContext {
  data: AssistantData
  clearHandle: () => Promise<void>
}

export default function AppShell() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { savedHandle, clearHandle, loading: handleLoading } = usePersistedHandle()
  const { data, loading: dataLoading, error } = useAssistantData(savedHandle)

  const lang = data?.config.language ?? 'en'
  useEffect(() => {
    persistLanguage(lang)
    i18n.changeLanguage(lang)
  }, [lang])

  if (handleLoading || dataLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    )
  }

  if (!savedHandle) return <Navigate to="/" replace />

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-sm text-red-600">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          {t('shell.retry')}
        </button>
      </div>
    )
  }

  if (!data) return null

  const handleChangeLivre = async () => {
    await clearHandle()
    navigate('/')
  }

  const context: AppShellContext = { data, clearHandle }

  return (
    <div className="flex h-screen flex-col">
      <TopBar projectName={data.projectName} onChangeLivre={handleChangeLivre} />
      <div className="flex flex-1 overflow-hidden">
        <Outlet context={context} />
      </div>
    </div>
  )
}
