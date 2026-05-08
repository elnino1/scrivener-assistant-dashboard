import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import WelcomePage from '../src/pages/WelcomePage'
import DashboardPage from '../src/pages/DashboardPage'
import ViewerPage from '../src/pages/ViewerPage'

describe('stub pages', () => {
  it('renders WelcomePage', () => {
    render(<WelcomePage />, { wrapper: MemoryRouter })
    expect(screen.getByText(/choose a folder/i)).toBeInTheDocument()
  })

  it('renders DashboardPage', () => {
    render(<DashboardPage />, { wrapper: MemoryRouter })
    expect(screen.getByRole('heading', { name: /dashboard/i })).toBeInTheDocument()
  })

  it('renders ViewerPage', () => {
    render(<ViewerPage />, { wrapper: MemoryRouter })
    expect(screen.getByRole('heading', { name: /viewer/i })).toBeInTheDocument()
  })
})
