import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { fireEvent } from '@testing-library/react'
import MarkdownViewer from '../../src/components/viewer/MarkdownViewer'
import type { FileEntry, Scene } from '../../src/lib/models'

vi.mock('../../src/lib/filesystem', () => ({
  readFile: vi.fn(),
}))

import { readFile } from '../../src/lib/filesystem'

function makeFile(path: string): FileEntry {
  return { name: path.split('/').pop() ?? path, path, handle: {} as FileSystemFileHandle }
}

function makeScene(overrides: Partial<Scene> = {}): Scene {
  return {
    uuid: 'aaa-uuid',
    title: 'Scene Alpha',
    type: 'Text',
    binderPath: ['Book', 'Thread', 'Scene Alpha'],
    status: 'Draft - 1',
    wordCount: 450,
    synopsis: 'A long synopsis text for this particular scene.',
    customMetadata: {},
    summaryText: null,
    hasReview: true,
    reviewUpdatedAt: null,
    reviewStatus: 'in_progress',
    ...overrides,
  }
}

const REVIEW_FILE = makeFile('aaa-uuid-review.md')
const WORLD_FILE = makeFile('world/magic.md')
const SCENES = [makeScene()]

describe('MarkdownViewer', () => {
  it('shows spinner while loading', () => {
    vi.mocked(readFile).mockReturnValue(new Promise(() => {}))
    render(<MarkdownViewer file={REVIEW_FILE} scenes={SCENES} />)
    expect(document.querySelector('.animate-spin')).toBeInTheDocument()
  })

  it('renders markdown content after loading', async () => {
    vi.mocked(readFile).mockResolvedValue('# Hello\n\nSome text here.')
    render(<MarkdownViewer file={REVIEW_FILE} scenes={SCENES} />)
    await waitFor(() => expect(screen.getByText('Hello')).toBeInTheDocument())
    expect(screen.getByText('Some text here.')).toBeInTheDocument()
  })

  it('strips YAML frontmatter before rendering', async () => {
    vi.mocked(readFile).mockResolvedValue(
      '---\nstatus: rewritten\n---\n# Content\n\nBody text.',
    )
    render(<MarkdownViewer file={REVIEW_FILE} scenes={SCENES} />)
    await waitFor(() => expect(screen.getByText('Content')).toBeInTheDocument())
    expect(screen.queryByText('status: rewritten')).not.toBeInTheDocument()
    expect(screen.queryByText('---')).not.toBeInTheDocument()
  })

  it('shows SceneMetaPanel when file path contains a scene UUID', async () => {
    vi.mocked(readFile).mockResolvedValue('# Review')
    render(<MarkdownViewer file={REVIEW_FILE} scenes={SCENES} />)
    await waitFor(() => expect(screen.getByText('Scene Alpha')).toBeInTheDocument())
    expect(screen.getByText('Draft - 1')).toBeInTheDocument()
    expect(screen.getByText(/450/)).toBeInTheDocument()
  })

  it('does not show SceneMetaPanel for non-scene files', async () => {
    vi.mocked(readFile).mockResolvedValue('# World info')
    render(<MarkdownViewer file={WORLD_FILE} scenes={SCENES} />)
    await waitFor(() => expect(screen.getByText('World info')).toBeInTheDocument())
    expect(screen.queryByText('Scene Alpha')).not.toBeInTheDocument()
  })

  it('shows error message when file cannot be read', async () => {
    vi.mocked(readFile).mockRejectedValue(new Error('Permission denied'))
    render(<MarkdownViewer file={REVIEW_FILE} scenes={SCENES} />)
    await waitFor(() => expect(screen.getByText('Permission denied')).toBeInTheDocument())
  })

  it('expands synopsis on "Show more" click', async () => {
    vi.mocked(readFile).mockResolvedValue('# Review')
    render(<MarkdownViewer file={REVIEW_FILE} scenes={SCENES} />)
    await waitFor(() => screen.getByText('Show more'))
    fireEvent.click(screen.getByText('Show more'))
    expect(screen.getByText('Show less')).toBeInTheDocument()
  })
})
