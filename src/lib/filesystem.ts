import type { FileEntry } from './models'

export async function readFile(handle: FileSystemFileHandle): Promise<string> {
  const file = await handle.getFile()
  return file.text()
}

export async function listEntries(
  dirHandle: FileSystemDirectoryHandle,
  basePath = '',
  depth = 0,
): Promise<FileEntry[]> {
  if (depth > 8) return []
  const entries: FileEntry[] = []
  for await (const [name, handle] of dirHandle.entries()) {
    const path = basePath ? `${basePath}/${name}` : name
    if (handle.kind === 'file' && name.endsWith('.md')) {
      entries.push({ path, handle: handle as FileSystemFileHandle, name })
    } else if (handle.kind === 'directory') {
      const nested = await listEntries(handle as FileSystemDirectoryHandle, path, depth + 1)
      entries.push(...nested)
    }
  }
  return entries
}
