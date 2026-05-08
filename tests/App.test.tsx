import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import WelcomePage from '../src/pages/WelcomePage'
import DashboardPage from '../src/pages/DashboardPage'
import ViewerPage from '../src/pages/ViewerPage'

const future = { v7_startTransition: true, v7_relativeSplatPath: true }

describe('stub pages', () => {
  it('renders WelcomePage', () => {
    render(<MemoryRouter future={future}><WelcomePage /></MemoryRouter>)
    expect(screen.getByText(/choose a folder/i)).toBeInTheDocument()
  })

  it('renders DashboardPage', () => {
    render(<MemoryRouter future={future}><DashboardPage /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: /dashboard/i })).toBeInTheDocument()
  })

  it('renders ViewerPage', () => {
    render(<MemoryRouter future={future}><ViewerPage /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: /viewer/i })).toBeInTheDocument()
  })
})
