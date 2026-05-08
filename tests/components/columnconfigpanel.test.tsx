import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import ColumnConfigPanel from '../../src/components/overview/ColumnConfigPanel'
import type { DashboardConfig } from '../../src/lib/models'

const ALL_KEYS = ['Score', 'Personnages', 'Lieu']
const DEFAULT_CONFIG: DashboardConfig = { metadata_columns: ['Score'] }
const CURRENT_CONFIG: DashboardConfig = { metadata_columns: ['Score', 'Lieu'] }

describe('ColumnConfigPanel', () => {
  it('renders all keys as checkboxes', () => {
    render(
      <ColumnConfigPanel
        allKeys={ALL_KEYS}
        columnConfig={CURRENT_CONFIG}
        defaultConfig={DEFAULT_CONFIG}
        onSave={vi.fn()}
      />,
    )
    expect(screen.getByRole('checkbox', { name: 'Score' })).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Personnages' })).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Lieu' })).toBeInTheDocument()
  })

  it('checks boxes for keys in columnConfig', () => {
    render(
      <ColumnConfigPanel
        allKeys={ALL_KEYS}
        columnConfig={CURRENT_CONFIG}
        defaultConfig={DEFAULT_CONFIG}
        onSave={vi.fn()}
      />,
    )
    expect(screen.getByRole('checkbox', { name: 'Score' })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Lieu' })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Personnages' })).not.toBeChecked()
  })

  it('calls onSave with added key when unchecked box is toggled on', () => {
    const onSave = vi.fn()
    render(
      <ColumnConfigPanel
        allKeys={ALL_KEYS}
        columnConfig={CURRENT_CONFIG}
        defaultConfig={DEFAULT_CONFIG}
        onSave={onSave}
      />,
    )
    fireEvent.click(screen.getByRole('checkbox', { name: 'Personnages' }))
    expect(onSave).toHaveBeenCalledWith({
      metadata_columns: expect.arrayContaining(['Score', 'Lieu', 'Personnages']),
    })
  })

  it('calls onSave with removed key when checked box is toggled off', () => {
    const onSave = vi.fn()
    render(
      <ColumnConfigPanel
        allKeys={ALL_KEYS}
        columnConfig={CURRENT_CONFIG}
        defaultConfig={DEFAULT_CONFIG}
        onSave={onSave}
      />,
    )
    fireEvent.click(screen.getByRole('checkbox', { name: 'Score' }))
    const saved: DashboardConfig = onSave.mock.calls[0][0]
    expect(saved.metadata_columns).not.toContain('Score')
    expect(saved.metadata_columns).toContain('Lieu')
  })

  it('calls onSave with defaultConfig when Réinitialiser is clicked', () => {
    const onSave = vi.fn()
    render(
      <ColumnConfigPanel
        allKeys={ALL_KEYS}
        columnConfig={CURRENT_CONFIG}
        defaultConfig={DEFAULT_CONFIG}
        onSave={onSave}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: /réinitialiser/i }))
    expect(onSave).toHaveBeenCalledWith(DEFAULT_CONFIG)
  })

  it('renders empty state when no keys', () => {
    render(
      <ColumnConfigPanel
        allKeys={[]}
        columnConfig={{ metadata_columns: [] }}
        defaultConfig={{ metadata_columns: [] }}
        onSave={vi.fn()}
      />,
    )
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  })
})
