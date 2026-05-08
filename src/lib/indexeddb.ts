import { get, set, del } from 'idb-keyval'
import type { DashboardConfig } from './models'

const KEY_HANDLE = 'assistant_dir_handle'
const KEY_COLUMN_CONFIG = 'assistant_column_config'

export async function saveHandle(handle: FileSystemDirectoryHandle): Promise<void> {
  await set(KEY_HANDLE, handle)
}

export async function loadHandle(): Promise<FileSystemDirectoryHandle | null> {
  const handle = await get<FileSystemDirectoryHandle>(KEY_HANDLE)
  return handle ?? null
}

export async function clearHandle(): Promise<void> {
  await del(KEY_HANDLE)
}

export async function saveColumnConfig(config: DashboardConfig): Promise<void> {
  await set(KEY_COLUMN_CONFIG, config)
}

export async function loadColumnConfig(): Promise<DashboardConfig | null> {
  const config = await get<DashboardConfig>(KEY_COLUMN_CONFIG)
  return config ?? null
}
