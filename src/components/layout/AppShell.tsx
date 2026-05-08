import { useNavigate, Outlet, Navigate } from 'react-router-dom'
import { usePersistedHandle } from '../../hooks/usePersistedHandle'
import { useAssistantData } from '../../hooks/useAssistantData'
import TopBar from './TopBar'
import Spinner from '../ui/Spinner'
import type { AssistantData } from '../../lib/models'

export interface AppShellContext {
  data: AssistantData
  clearHandle: () => Promise<void>
}

export default function AppShell() {
  const navigate = useNavigate()
  const { savedHandle, clearHandle, loading: handleLoading } = usePersistedHandle()
  const { data, loading: dataLoading, error } = useAssistantData(savedHandle)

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
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-red-600">{error}</p>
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
