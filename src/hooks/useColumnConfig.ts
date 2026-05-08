import { useState, useEffect, useRef } from 'react'
import { loadColumnConfig, saveColumnConfig } from '../lib/indexeddb'
import { DEFAULT_DASHBOARD_CONFIG } from '../lib/models'
import type { DashboardConfig } from '../lib/models'

interface UseColumnConfigResult {
  columnConfig: DashboardConfig
  saveColumnConfig: (config: DashboardConfig) => Promise<void>
  loading: boolean
}

export function useColumnConfig(seed?: DashboardConfig): UseColumnConfigResult {
  const seedRef = useRef(seed)
  const [columnConfig, setColumnConfig] = useState<DashboardConfig>(seed ?? DEFAULT_DASHBOARD_CONFIG)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadColumnConfig()
      .then(stored => {
        if (stored) {
          setColumnConfig(stored)
        } else if (seedRef.current) {
          setColumnConfig(seedRef.current)
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (config: DashboardConfig) => {
    await saveColumnConfig(config)
    setColumnConfig(config)
  }

  return { columnConfig, saveColumnConfig: handleSave, loading }
}
