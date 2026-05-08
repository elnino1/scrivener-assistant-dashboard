import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import DashboardPage from '../../src/pages/DashboardPage'
import type { AssistantData, DashboardConfig } from '../../src/lib/models'

vi.mock('react-router-dom', async importOriginal => {
  const actual = await importOriginal<typeof import('react-router-dom')>()
  return { ...actual, useOutletContext: vi.fn() }
})

vi.mock('../../src/hooks/useColumnConfig', () => ({
  useColumnConfig: vi.fn(),
}))

import { useOutletContext } from 'react-router-dom'
import { useColumnConfig } from '../../src/hooks/useColumnConfig'

const mockConfig: DashboardConfig = { metadata_columns: ['Score'] }

const mockData: AssistantData = {
  rootHandle: {} as FileSystemDirectoryHandle,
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
    <MemoryRouter
      initialEntries={['/dashboard']}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      {ui}
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.mocked(useOutletContext).mockReturnValue({ data: mockData, clearHandle: vi.fn() })
  vi.mocked(useColumnConfig).mockReturnValue({
    columnConfig: mockConfig,
    saveColumnConfig: vi.fn().mockResolvedValue(undefined),
    loading: false,
  })
})

describe('DashboardPage', () => {
  it('renders StatsBar and scene grid', () => {
    wrap(<DashboardPage />)
    expect(screen.getByText('Scène 1')).toBeInTheDocument()
  })

  it('shows Configurer les colonnes button', () => {
    wrap(<DashboardPage />)
    expect(screen.getByRole('button', { name: /configurer les colonnes/i })).toBeInTheDocument()
  })

  it('renders progression tree section', () => {
    wrap(<DashboardPage />)
    expect(screen.getByText('Progression')).toBeInTheDocument()
  })
})
