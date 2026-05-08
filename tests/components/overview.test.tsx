import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import StatsBar from '../../src/components/overview/StatsBar'
import ProgressionTree from '../../src/components/overview/ProgressionTree'
import type { Scene } from '../../src/lib/models'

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

const SCENES: Scene[] = [
  makeScene({ uuid: 'a', binderPath: ['B', 'Thread1', 'S1'], status: 'Draft - 1', wordCount: 500, reviewStatus: 'in_progress' }),
  makeScene({ uuid: 'b', binderPath: ['B', 'Thread1', 'S2'], status: 'To Do', wordCount: 0, reviewStatus: 'todo' }),
  makeScene({ uuid: 'c', binderPath: ['B', 'Thread2', 'S3'], status: null, wordCount: 200, reviewStatus: 'rewritten' }),
]

describe('StatsBar', () => {
  it('renders total scene count', () => {
    render(<StatsBar scenes={SCENES} />)
    expect(screen.getByText('3')).toBeInTheDocument()
  })

  it('counts written scenes (status not null and not To Do)', () => {
    render(<StatsBar scenes={SCENES} />)
    // written=1, todo=1, in_progress=1, rewritten=1 → four stats show "1"
    expect(screen.getAllByText('1')).toHaveLength(4)
  })

  it('shows total word count', () => {
    render(<StatsBar scenes={SCENES} />)
    expect(screen.getByText('700')).toBeInTheDocument()
  })

  it('renders without crash on empty scenes', () => {
    render(<StatsBar scenes={[]} />)
    // all 6 stats show 0 for empty input
    expect(screen.getAllByText('0')).toHaveLength(6)
  })
})

describe('ProgressionTree', () => {
  it('renders top-level nodes from binder_path[0]', () => {
    render(<ProgressionTree scenes={SCENES} />)
    expect(screen.getByText('B')).toBeInTheDocument()
  })

  it('renders second-level nodes (threads)', () => {
    render(<ProgressionTree scenes={SCENES} />)
    expect(screen.getByText('Thread1')).toBeInTheDocument()
    expect(screen.getByText('Thread2')).toBeInTheDocument()
  })

  it('toggles collapse on click', () => {
    render(<ProgressionTree scenes={SCENES} />)
    const node = screen.getByText('B')
    fireEvent.click(node)
    // after collapse Thread1 should be hidden
    expect(screen.queryByText('Thread1')).not.toBeInTheDocument()
  })

  it('renders without crash on empty scenes', () => {
    render(<ProgressionTree scenes={[]} />)
  })
})
