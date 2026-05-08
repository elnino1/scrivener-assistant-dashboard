import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ReviewBadge from '../../src/components/ui/ReviewBadge'
import StatusBadge from '../../src/components/ui/StatusBadge'
import ProgressBar from '../../src/components/ui/ProgressBar'
import EmptyState from '../../src/components/ui/EmptyState'

describe('ReviewBadge', () => {
  it('renders "To review" for todo', () => {
    render(<ReviewBadge status="todo" />)
    expect(screen.getByText('To review')).toBeInTheDocument()
  })
  it('renders "In progress" for in_progress', () => {
    render(<ReviewBadge status="in_progress" />)
    expect(screen.getByText('In progress')).toBeInTheDocument()
  })
  it('renders "Rewritten" for rewritten', () => {
    render(<ReviewBadge status="rewritten" />)
    expect(screen.getByText('Rewritten')).toBeInTheDocument()
  })
})

describe('StatusBadge', () => {
  it('renders the raw status string', () => {
    render(<StatusBadge status="Draft - 1" />)
    expect(screen.getByText('Draft - 1')).toBeInTheDocument()
  })
  it('renders "—" for null status', () => {
    render(<StatusBadge status={null} />)
    expect(screen.getByText('—')).toBeInTheDocument()
  })
  it('renders "To Do" status', () => {
    render(<StatusBadge status="To Do" />)
    expect(screen.getByText('To Do')).toBeInTheDocument()
  })
})

describe('ProgressBar', () => {
  it('renders the label', () => {
    render(<ProgressBar value={3} max={10} label="3 / 10" />)
    expect(screen.getByText('3 / 10')).toBeInTheDocument()
  })
  it('renders without crashing when max is 0', () => {
    render(<ProgressBar value={0} max={0} label="empty" />)
    expect(screen.getByText('empty')).toBeInTheDocument()
  })
})

describe('EmptyState', () => {
  it('renders the message', () => {
    render(<EmptyState message="Aucun résultat" />)
    expect(screen.getByText('Aucun résultat')).toBeInTheDocument()
  })
})
