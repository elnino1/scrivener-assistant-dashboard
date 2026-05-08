import { useState, useEffect, useRef } from 'react'
import { loadColumnConfig, saveColumnConfig } from '../lib/indexeddb'
import type { DashboardConfig } from '../lib/models'

const DEFAULT_CONFIG: DashboardConfig = {
  metadata_columns: ['Score', 'Personnages présents'],
}

interface UseColumnConfigResult {
  columnConfig: DashboardConfig
  saveColumnConfig: (config: DashboardConfig) => Promise<void>
  loading: boolean
}

export function useColumnConfig(seed?: DashboardConfig): UseColumnConfigResult {
  const seedRef = useRef(seed)
  const [columnConfig, setColumnConfig] = useState<DashboardConfig>(seed ?? DEFAULT_CONFIG)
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
