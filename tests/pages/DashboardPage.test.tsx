import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import DashboardPage from '../../src/pages/DashboardPage'
import type { AssistantData, DashboardConfig } from '../../src/lib/models'

vi.mock('../../src/hooks/usePersistedHandle', () => ({
  usePersistedHandle: vi.fn(),
}))

vi.mock('../../src/hooks/useAssistantData', () => ({
  useAssistantData: vi.fn(),
}))

vi.mock('../../src/hooks/useColumnConfig', () => ({
  useColumnConfig: vi.fn(),
}))

import { usePersistedHandle } from '../../src/hooks/usePersistedHandle'
import { useAssistantData } from '../../src/hooks/useAssistantData'
import { useColumnConfig } from '../../src/hooks/useColumnConfig'

const mockHandle = {} as FileSystemDirectoryHandle
const mockConfig: DashboardConfig = { metadata_columns: ['Score'] }

const mockData: AssistantData = {
  rootHandle: mockHandle,
  projectName: 'Mon Livre',
  generatedAt: '2024-01-01T00:00:00Z',
  scenes: [
    {
      uuid: 'a',
      title: 'Scène 1',
      type: 'Text',
      binderPath: ['Livre', 'Thread', 'Scène 1'],
      status: 'Draft - 1',
      wordCount: 500,
      synopsis: null,
      customMetadata: {},
      summaryText: null,
      hasReview: false,
      reviewUpdatedAt: null,
      reviewStatus: 'todo',
    },
  ],
  config: mockConfig,
  reviewFiles: [],
  summaryFiles: [],
  worldFiles: [],
  noteFiles: [],
  stateFiles: [],
  promptFiles: [],
}

function wrap(ui: React.ReactElement) {
  return render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      {ui}
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.mocked(useColumnConfig).mockReturnValue({
    columnConfig: mockConfig,
    saveColumnConfig: vi.fn().mockResolvedValue(undefined),
    loading: false,
  })
})

describe('DashboardPage', () => {
  it('shows spinner while loading', () => {
    vi.mocked(usePersistedHandle).mockReturnValue({
      savedHandle: null,
      saveHandle: vi.fn(),
      clearHandle: vi.fn(),
      loading: true,
    })
    vi.mocked(useAssistantData).mockReturnValue({ data: null, loading: true, error: null })

    wrap(<DashboardPage />)
    expect(document.querySelector('.animate-spin')).toBeInTheDocument()
  })

  it('redirects to / when no handle after loading', () => {
    vi.mocked(usePersistedHandle).mockReturnValue({
      savedHandle: null,
      saveHandle: vi.fn(),
      clearHandle: vi.fn(),
      loading: false,
    })
    vi.mocked(useAssistantData).mockReturnValue({ data: null, loading: false, error: null })

    wrap(<DashboardPage />)
    expect(screen.queryByText('Dashboard')).not.toBeInTheDocument()
  })

  it('shows error message when hook returns error', () => {
    vi.mocked(usePersistedHandle).mockReturnValue({
      savedHandle: mockHandle,
      saveHandle: vi.fn(),
      clearHandle: vi.fn(),
      loading: false,
    })
    vi.mocked(useAssistantData).mockReturnValue({
      data: null,
      loading: false,
      error: 'Fichier introuvable',
    })

    wrap(<DashboardPage />)
    expect(screen.getByText('Fichier introuvable')).toBeInTheDocument()
  })

  it('renders project name and key sections when data is ready', () => {
    vi.mocked(usePersistedHandle).mockReturnValue({
      savedHandle: mockHandle,
      saveHandle: vi.fn(),
      clearHandle: vi.fn(),
      loading: false,
    })
    vi.mocked(useAssistantData).mockReturnValue({ data: mockData, loading: false, error: null })

    wrap(<DashboardPage />)
    expect(screen.getByText('Mon Livre')).toBeInTheDocument()
    expect(screen.getByText('Changer de livre')).toBeInTheDocument()
    expect(screen.getByText('Configurer les colonnes')).toBeInTheDocument()
    expect(screen.getByText('Scène 1')).toBeInTheDocument()
  })
})
