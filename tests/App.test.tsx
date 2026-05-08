import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import WelcomePage from '../src/pages/WelcomePage'
import AppShell from '../src/components/layout/AppShell'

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

describe('routing', () => {
  it('renders WelcomePage', async () => {
    render(<MemoryRouter future={future}><WelcomePage /></MemoryRouter>)
    expect(await screen.findByRole('button', { name: /choose a folder/i })).toBeInTheDocument()
  })

  it('AppShell shows spinner while loading persisted handle', () => {
    render(<MemoryRouter future={future}><AppShell /></MemoryRouter>)
    // spinner visible during initial async IndexedDB load
    expect(document.querySelector('.animate-spin')).toBeInTheDocument()
  })
})
