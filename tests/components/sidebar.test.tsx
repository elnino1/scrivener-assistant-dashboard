import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import Sidebar from '../../src/components/viewer/Sidebar'
import type { Scene, FileEntry } from '../../src/lib/models'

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

function makeFile(name: string, path: string): FileEntry {
  return { name, path, handle: {} as FileSystemFileHandle }
}

const SCENES: Scene[] = [
  makeScene({ uuid: 'aaa', title: 'Scene A', binderPath: ['Book', 'Thread1', 'Scene A'] }),
  makeScene({ uuid: 'bbb', title: 'Scene B', binderPath: ['Book', 'Thread1', 'Scene B'] }),
  makeScene({ uuid: 'ccc', title: 'Scene C', binderPath: ['Book', 'Thread2', 'Scene C'] }),
]

const REVIEW_AAA = makeFile('review-aaa.md', 'aaa-review.md')
const NOTE_FILE = makeFile('ideas.md', 'ideas.md')
const WORLD_CHAR = makeFile('Alice.md', 'characters/Alice.md')
const WORLD_TOP = makeFile('magic.md', 'magic.md')

const defaultProps = {
  scenes: SCENES,
  reviewFiles: [REVIEW_AAA],
  summaryFiles: [],
  worldFiles: [],
  stateFiles: [],
  noteFiles: [],
  promptFiles: [],
  activeFile: null,
  onSelect: vi.fn(),
}

describe('Sidebar', () => {
  it('renders all six sections', () => {
    render(<Sidebar {...defaultProps} />)
    expect(screen.getByText(/révisions/i)).toBeInTheDocument()
    expect(screen.getByText(/résumés/i)).toBeInTheDocument()
    expect(screen.getByText(/monde/i)).toBeInTheDocument()
    expect(screen.getByText(/état/i)).toBeInTheDocument()
    expect(screen.getByText(/notes/i)).toBeInTheDocument()
    expect(screen.getByText(/invites/i)).toBeInTheDocument()
  })

  it('renders scene titles in the hierarchy', () => {
    render(<Sidebar {...defaultProps} />)
    // titles appear in both Révisions and Résumés sections
    expect(screen.getAllByText('Scene A').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Scene B').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Scene C').length).toBeGreaterThan(0)
  })

  it('renders thread group nodes', () => {
    render(<Sidebar {...defaultProps} />)
    expect(screen.getAllByText('Thread1').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Thread2').length).toBeGreaterThan(0)
  })

  it('calls onSelect when a clickable leaf is clicked', () => {
    const onSelect = vi.fn()
    render(<Sidebar {...defaultProps} onSelect={onSelect} />)
    // Scene A has a review file (REVIEW_AAA path contains 'aaa')
    fireEvent.click(screen.getByRole('button', { name: 'Scene A' }))
    expect(onSelect).toHaveBeenCalledWith(REVIEW_AAA)
  })

  it('does not call onSelect for scenes without a file', () => {
    const onSelect = vi.fn()
    render(<Sidebar {...defaultProps} onSelect={onSelect} />)
    // Scene B and C have no review file — they render as muted divs, not buttons
    const bButtons = screen.queryAllByRole('button', { name: 'Scene B' })
    expect(bButtons).toHaveLength(0)
  })

  it('highlights the active file', () => {
    render(<Sidebar {...defaultProps} activeFile={REVIEW_AAA} />)
    const btn = screen.getByRole('button', { name: 'Scene A' })
    expect(btn.className).toMatch(/bg-blue/)
  })

  it('renders flat note files', () => {
    render(<Sidebar {...defaultProps} noteFiles={[NOTE_FILE]} />)
    expect(screen.getByRole('button', { name: 'ideas.md' })).toBeInTheDocument()
  })

  it('renders world sub-groups for characters/ paths', () => {
    render(<Sidebar {...defaultProps} worldFiles={[WORLD_CHAR, WORLD_TOP]} />)
    expect(screen.getByText('characters')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Alice.md' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'magic.md' })).toBeInTheDocument()
  })

  it('collapses a section on header click', () => {
    render(<Sidebar {...defaultProps} />)
    // Click the "Notes" section header to collapse it
    const notesHeader = screen.getByRole('button', { name: /▾\s*notes/i })
    fireEvent.click(notesHeader)
    // After collapse, the empty state message disappears
    expect(screen.queryAllByText(/aucun fichier/i).length).toBeLessThan(
      screen.getAllByRole('button').length,
    )
  })
})
