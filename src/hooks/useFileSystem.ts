export function isFileSystemAccessSupported(): boolean {
  return typeof window !== 'undefined' && 'showDirectoryPicker' in window
}

export async function pickDirectory(): Promise<FileSystemDirectoryHandle> {
  return window.showDirectoryPicker({ mode: 'read' })
}

export async function validateAssistantFolder(
  handle: FileSystemDirectoryHandle,
): Promise<boolean> {
  try {
    await handle.getFileHandle('scene_registry.json')
    return true
  } catch {
    return false
  }
}
