import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import WelcomePage from '../../src/pages/WelcomePage'

const future = { v7_startTransition: true, v7_relativeSplatPath: true }

vi.mock('../../src/lib/indexeddb', () => ({
  loadHandle: vi.fn().mockResolvedValue(null),
  saveHandle: vi.fn().mockResolvedValue(undefined),
  clearHandle: vi.fn().mockResolvedValue(undefined),
  loadColumnConfig: vi.fn().mockResolvedValue(null),
  saveColumnConfig: vi.fn().mockResolvedValue(undefined),
}))

const mockIsSupported = vi.fn().mockReturnValue(true)
const mockPickDirectory = vi.fn()
const mockValidate = vi.fn()

vi.mock('../../src/hooks/useFileSystem', () => ({
  isFileSystemAccessSupported: () => mockIsSupported(),
  pickDirectory: () => mockPickDirectory(),
  validateAssistantFolder: (h: FileSystemDirectoryHandle) => mockValidate(h),
}))

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>()
  return { ...actual, useNavigate: () => mockNavigate }
})

function makeDir(): FileSystemDirectoryHandle {
  return {
    kind: 'directory',
    name: 'test-assistant',
    queryPermission: vi.fn().mockResolvedValue('granted'),
    requestPermission: vi.fn().mockResolvedValue('granted'),
  } as unknown as FileSystemDirectoryHandle
}

beforeEach(() => {
  mockNavigate.mockClear()
  mockIsSupported.mockReturnValue(true)
  mockPickDirectory.mockResolvedValue(makeDir())
  mockValidate.mockResolvedValue(true)
})

describe('WelcomePage', () => {
  it('renders the choose folder button after loading', async () => {
    render(<MemoryRouter future={future}><WelcomePage /></MemoryRouter>)
    expect(await screen.findByRole('button', { name: /choose a folder/i })).toBeInTheDocument()
  })

  it('shows error when folder lacks scene_registry.json', async () => {
    mockValidate.mockResolvedValue(false)
    render(<MemoryRouter future={future}><WelcomePage /></MemoryRouter>)
    const btn = await screen.findByRole('button', { name: /choose a folder/i })
    fireEvent.click(btn)
    await waitFor(() => {
      expect(screen.getByText(/scene_registry\.json/i)).toBeInTheDocument()
    })
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it('navigates to /dashboard on valid folder', async () => {
    render(<MemoryRouter future={future}><WelcomePage /></MemoryRouter>)
    const btn = await screen.findByRole('button', { name: /choose a folder/i })
    fireEvent.click(btn)
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard', expect.anything())
    })
  })

  it('shows compat error when File System Access API is unavailable', async () => {
    mockIsSupported.mockReturnValue(false)
    render(<MemoryRouter future={future}><WelcomePage /></MemoryRouter>)
    expect(await screen.findByText(/chrome/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /choose a folder/i })).not.toBeInTheDocument()
  })
})
