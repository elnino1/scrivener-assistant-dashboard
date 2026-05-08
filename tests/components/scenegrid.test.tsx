import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import SceneGrid from '../../src/components/overview/SceneGrid'
import type { Scene, DashboardConfig } from '../../src/lib/models'

function makeScene(overrides: Partial<Scene> = {}): Scene {
  return {
    uuid: 'x',
    title: 'Scene',
    type: 'Text',
    binderPath: ['Book', 'Thread', 'Scene'],
    status: 'Draft - 1',
    wordCount: 100,
    synopsis: null,
    customMetadata: {},
    summaryText: null,
    hasReview: false,
    reviewUpdatedAt: null,
    reviewStatus: 'todo',
    ...overrides,
  }
}

const CONFIG: DashboardConfig = { metadata_columns: ['Score'] }

const SCENES: Scene[] = [
  makeScene({ uuid: 'a', title: 'Scene A', binderPath: ['B', 'Thread1', 'S1'], status: 'Draft - 1' }),
  makeScene({ uuid: 'b', title: 'Scene B', binderPath: ['B', 'Thread1', 'S2'], status: 'To Do' }),
  makeScene({ uuid: 'c', title: 'Scene C', binderPath: ['B', 'Thread2', 'S3'], status: null }),
]

function wrap(ui: React.ReactElement) {
  return render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>{ui}</MemoryRouter>)
}

describe('SceneGrid', () => {
  it('renders one row per scene plus header', () => {
    wrap(<SceneGrid scenes={SCENES} columnConfig={CONFIG} />)
    expect(screen.getAllByRole('row')).toHaveLength(SCENES.length + 1)
  })

  it('renders breadcrumb from binderPath (all but last)', () => {
    wrap(<SceneGrid scenes={SCENES} columnConfig={CONFIG} />)
    expect(screen.getAllByText('B › Thread1')).toHaveLength(2)
    expect(screen.getByText('B › Thread2')).toBeInTheDocument()
  })

  it('title cell is a link', () => {
    wrap(<SceneGrid scenes={[makeScene({ uuid: 'a', title: 'My Scene' })]} columnConfig={CONFIG} />)
    expect(screen.getByRole('link', { name: 'My Scene' })).toBeInTheDocument()
  })

  it('shows empty cell for missing custom metadata key', () => {
    const scene = makeScene({ customMetadata: { Score: '8' } })
    const cfg: DashboardConfig = { metadata_columns: ['Score', 'Missing'] }
    wrap(<SceneGrid scenes={[scene]} columnConfig={cfg} />)
    expect(screen.getByText('8')).toBeInTheDocument()
  })

  it('filters rows by thread when dropdown changed', () => {
    wrap(<SceneGrid scenes={SCENES} columnConfig={CONFIG} />)
    const select = screen.getByRole('combobox')
    fireEvent.change(select, { target: { value: 'Thread2' } })
    expect(screen.getAllByRole('row')).toHaveLength(2)
  })

  it('hides thread filter when only one thread present', () => {
    const oneThread = [
      makeScene({ uuid: 'a', binderPath: ['B', 'T1', 'S1'] }),
      makeScene({ uuid: 'b', binderPath: ['B', 'T1', 'S2'] }),
    ]
    wrap(<SceneGrid scenes={oneThread} columnConfig={CONFIG} />)
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
  })

  it('renders without crash on empty scenes', () => {
    wrap(<SceneGrid scenes={[]} columnConfig={CONFIG} />)
    expect(screen.getAllByRole('row')).toHaveLength(1)
  })
})
