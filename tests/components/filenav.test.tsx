import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import FileNav from '../../src/components/viewer/FileNav'
import type { FileEntry } from '../../src/lib/models'

function makeFile(name: string): FileEntry {
  return { name, path: name, handle: {} as FileSystemFileHandle }
}

const FILES = [makeFile('a.md'), makeFile('b.md'), makeFile('c.md')]

describe('FileNav', () => {
  it('renders prev and next buttons', () => {
    render(<FileNav group={FILES} current={FILES[1]} onSelect={vi.fn()} />)
    expect(screen.getByRole('button', { name: /previous/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /next/i })).toBeInTheDocument()
  })

  it('disables prev at first item', () => {
    render(<FileNav group={FILES} current={FILES[0]} onSelect={vi.fn()} />)
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /next/i })).not.toBeDisabled()
  })

  it('disables next at last item', () => {
    render(<FileNav group={FILES} current={FILES[2]} onSelect={vi.fn()} />)
    expect(screen.getByRole('button', { name: /next/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /previous/i })).not.toBeDisabled()
  })

  it('calls onSelect with previous file on prev click', () => {
    const onSelect = vi.fn()
    render(<FileNav group={FILES} current={FILES[1]} onSelect={onSelect} />)
    fireEvent.click(screen.getByRole('button', { name: /previous/i }))
    expect(onSelect).toHaveBeenCalledWith(FILES[0])
  })

  it('calls onSelect with next file on next click', () => {
    const onSelect = vi.fn()
    render(<FileNav group={FILES} current={FILES[1]} onSelect={onSelect} />)
    fireEvent.click(screen.getByRole('button', { name: /next/i }))
    expect(onSelect).toHaveBeenCalledWith(FILES[2])
  })

  it('shows position counter', () => {
    render(<FileNav group={FILES} current={FILES[1]} onSelect={vi.fn()} />)
    expect(screen.getByText('2 / 3')).toBeInTheDocument()
  })
})
