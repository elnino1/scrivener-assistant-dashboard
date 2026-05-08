import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import WelcomePage from '../src/pages/WelcomePage'
import DashboardPage from '../src/pages/DashboardPage'
import ViewerPage from '../src/pages/ViewerPage'

const future = { v7_startTransition: true, v7_relativeSplatPath: true }

vi.mock('../src/lib/indexeddb', () => ({
  loadHandle: vi.fn().mockResolvedValue(null),
  saveHandle: vi.fn().mockResolvedValue(undefined),
  clearHandle: vi.fn().mockResolvedValue(undefined),
  loadColumnConfig: vi.fn().mockResolvedValue(null),
  saveColumnConfig: vi.fn().mockResolvedValue(undefined),
}))

vi.mock('../src/hooks/useFileSystem', () => ({
  isFileSystemAccessSupported: vi.fn().mockReturnValue(true),
  pickDirectory: vi.fn(),
  validateAssistantFolder: vi.fn(),
}))

describe('stub pages', () => {
  it('renders WelcomePage', async () => {
    render(<MemoryRouter future={future}><WelcomePage /></MemoryRouter>)
    expect(await screen.findByRole('button', { name: /choisir/i })).toBeInTheDocument()
  })

  it('renders DashboardPage loading state', () => {
    render(<MemoryRouter future={future}><DashboardPage /></MemoryRouter>)
    // shows spinner while usePersistedHandle loads from IndexedDB
    expect(document.querySelector('.animate-spin')).toBeInTheDocument()
  })

  it('renders ViewerPage loading state', () => {
    render(<MemoryRouter future={future}><ViewerPage /></MemoryRouter>)
    expect(document.querySelector('.animate-spin')).toBeInTheDocument()
  })
})
