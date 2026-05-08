import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Scene, FileEntry } from '../../lib/models'

// ── hierarchy building ────────────────────────────────────────────────────────

interface HierarchyLeaf {
  kind: 'leaf'
  label: string
  scene: Scene
  fileEntry: FileEntry | null
}

interface HierarchyGroup {
  kind: 'group'
  label: string
  children: HierarchyItem[]
}

type HierarchyItem = HierarchyGroup | HierarchyLeaf

interface InternalGroup {
  label: string
  children: Map<string, InternalGroup>
  leaves: HierarchyLeaf[]
}

function buildFileMap(files: FileEntry[], scenes: Scene[]): Map<string, FileEntry> {
  const map = new Map<string, FileEntry>()
  for (const scene of scenes) {
    const match = files.find(f => f.path.includes(scene.uuid))
    if (match) map.set(scene.uuid, match)
  }
  return map
}

function buildHierarchy(scenes: Scene[], fileMap: Map<string, FileEntry>): HierarchyItem[] {
  const roots = new Map<string, InternalGroup>()

  for (const scene of scenes) {
    const path = scene.binderPath
    if (path.length === 0) continue

    let currentMap = roots
    for (let depth = 0; depth < path.length - 1; depth++) {
      const label = path[depth]
      if (!currentMap.has(label)) {
        currentMap.set(label, { label, children: new Map(), leaves: [] })
      }
      const node = currentMap.get(label)!
      if (depth === path.length - 2) {
        node.leaves.push({
          kind: 'leaf',
          label: scene.title,
          scene,
          fileEntry: fileMap.get(scene.uuid) ?? null,
        })
      }
      currentMap = node.children
    }
  }

  function toItem(node: InternalGroup): HierarchyGroup {
    return {
      kind: 'group',
      label: node.label,
      children: [
        ...Array.from(node.children.values()).map(toItem),
        ...node.leaves,
      ],
    }
  }

  return Array.from(roots.values()).map(toItem)
}

// ── shared node components ────────────────────────────────────────────────────

function FileItem({
  entry,
  label,
  active,
  muted,
  onSelect,
}: {
  entry: FileEntry | null
  label: string
  active: boolean
  muted: boolean
  onSelect: (f: FileEntry) => void
}) {
  if (!entry || muted) {
    return (
      <div className="truncate py-0.5 pl-3 text-xs text-gray-400">{label}</div>
    )
  }
  return (
    <button
      onClick={() => onSelect(entry)}
      className={`w-full truncate rounded py-0.5 pl-3 text-left text-xs ${
        active ? 'bg-blue-100 font-medium text-blue-700' : 'text-gray-700 hover:bg-gray-100'
      }`}
    >
      {label}
    </button>
  )
}

function GroupNode({
  item,
  activeFile,
  onSelect,
  forcedOpen,
}: {
  item: HierarchyGroup
  activeFile: FileEntry | null
  onSelect: (f: FileEntry) => void
  forcedOpen: boolean
}) {
  const [open, setOpen] = useState(true)
  const isOpen = open || forcedOpen

  return (
    <div>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex w-full items-center gap-1 py-0.5 text-left text-xs font-medium text-gray-600 hover:text-gray-900"
      >
        <span className="text-gray-400">{isOpen ? '▾' : '▸'}</span>
        <span>{item.label}</span>
      </button>
      {isOpen && (
        <div className="ml-3">
          {item.children.map((child, i) =>
            child.kind === 'group' ? (
              <GroupNode
                key={`${child.label}-${i}`}
                item={child}
                activeFile={activeFile}
                onSelect={onSelect}
                forcedOpen={forcedOpen}
              />
            ) : (
              <FileItem
                key={child.scene.uuid}
                entry={child.fileEntry}
                label={child.label}
                active={!!child.fileEntry && child.fileEntry === activeFile}
                muted={!child.fileEntry}
                onSelect={onSelect}
              />
            ),
          )}
        </div>
      )}
    </div>
  )
}

function Section({
  title,
  children,
  defaultOpen = true,
}: {
  title: string
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-gray-100 py-2">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex w-full items-center gap-1 px-3 py-1 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 hover:text-gray-800"
      >
        <span>{open ? '▾' : '▸'}</span>
        {title}
      </button>
      {open && <div className="mt-1 px-2">{children}</div>}
    </div>
  )
}

// ── hierarchy section (Reviews / Summaries) ───────────────────────────────────

function SceneHierarchySection({
  title,
  scenes,
  files,
  activeFile,
  onSelect,
}: {
  title: string
  scenes: Scene[]
  files: FileEntry[]
  activeFile: FileEntry | null
  onSelect: (f: FileEntry) => void
}) {
  const { t } = useTranslation()
  const fileMap = buildFileMap(files, scenes)
  const tree = buildHierarchy(scenes, fileMap)

  if (tree.length === 0) {
    return (
      <Section title={title}>
        <p className="py-1 text-xs text-gray-400">{t('sidebar.noFiles')}</p>
      </Section>
    )
  }

  const forcedOpen = activeFile != null && files.some(f => f === activeFile)

  return (
    <Section title={title}>
      {tree.map((item, i) =>
        item.kind === 'group' ? (
          <GroupNode
            key={`${item.label}-${i}`}
            item={item}
            activeFile={activeFile}
            onSelect={onSelect}
            forcedOpen={forcedOpen}
          />
        ) : (
          <FileItem
            key={item.scene.uuid}
            entry={item.fileEntry}
            label={item.label}
            active={!!item.fileEntry && item.fileEntry === activeFile}
            muted={!item.fileEntry}
            onSelect={onSelect}
          />
        ),
      )}
    </Section>
  )
}

// ── world section ─────────────────────────────────────────────────────────────

function WorldSection({
  files,
  activeFile,
  onSelect,
}: {
  files: FileEntry[]
  activeFile: FileEntry | null
  onSelect: (f: FileEntry) => void
}) {
  const { t } = useTranslation()
  const groups = new Map<string | null, FileEntry[]>()
  for (const f of files) {
    const slash = f.path.indexOf('/')
    const group = slash >= 0 ? f.path.slice(0, slash) : null
    if (!groups.has(group)) groups.set(group, [])
    groups.get(group)!.push(f)
  }

  const topLevel = groups.get(null) ?? []
  const subGroups = Array.from(groups.entries()).filter(([k]) => k !== null) as [string, FileEntry[]][]

  return (
    <Section title={t('sidebar.world')}>
      {topLevel.map(f => (
        <FileItem
          key={f.path}
          entry={f}
          label={f.name}
          active={f === activeFile}
          muted={false}
          onSelect={onSelect}
        />
      ))}
      {subGroups.map(([groupName, groupFiles]) => (
        <FlatGroup key={groupName} label={groupName} files={groupFiles} activeFile={activeFile} onSelect={onSelect} />
      ))}
    </Section>
  )
}

function FlatGroup({
  label,
  files,
  activeFile,
  onSelect,
}: {
  label: string
  files: FileEntry[]
  activeFile: FileEntry | null
  onSelect: (f: FileEntry) => void
}) {
  const [open, setOpen] = useState(true)
  return (
    <div>
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-1 py-0.5 text-xs font-medium text-gray-600 hover:text-gray-900"
      >
        <span className="text-gray-400">{open ? '▾' : '▸'}</span>
        {label}
      </button>
      {open && (
        <div className="ml-3">
          {files.map(f => (
            <FileItem
              key={f.path}
              entry={f}
              label={f.name}
              active={f === activeFile}
              muted={false}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ── flat section (State / Notes / Prompts) ────────────────────────────────────

function FlatSection({
  title,
  files,
  activeFile,
  onSelect,
}: {
  title: string
  files: FileEntry[]
  activeFile: FileEntry | null
  onSelect: (f: FileEntry) => void
}) {
  const { t } = useTranslation()
  return (
    <Section title={title}>
      {files.length === 0 ? (
        <p className="py-1 text-xs text-gray-400">{t('sidebar.noFiles')}</p>
      ) : (
        files.map(f => (
          <FileItem
            key={f.path}
            entry={f}
            label={f.name}
            active={f === activeFile}
            muted={false}
            onSelect={onSelect}
          />
        ))
      )}
    </Section>
  )
}

// ── main Sidebar ──────────────────────────────────────────────────────────────

export interface SidebarProps {
  scenes: Scene[]
  reviewFiles: FileEntry[]
  summaryFiles: FileEntry[]
  worldFiles: FileEntry[]
  stateFiles: FileEntry[]
  noteFiles: FileEntry[]
  promptFiles: FileEntry[]
  activeFile: FileEntry | null
  onSelect: (file: FileEntry) => void
}

export default function Sidebar({
  scenes,
  reviewFiles,
  summaryFiles,
  worldFiles,
  stateFiles,
  noteFiles,
  promptFiles,
  activeFile,
  onSelect,
}: SidebarProps) {
  const { t } = useTranslation()
  return (
    <nav className="h-full overflow-y-auto border-r border-gray-200 bg-white text-sm">
      <SceneHierarchySection
        title={t('sidebar.reviews')}
        scenes={scenes}
        files={reviewFiles}
        activeFile={activeFile}
        onSelect={onSelect}
      />
      <SceneHierarchySection
        title={t('sidebar.summaries')}
        scenes={scenes}
        files={summaryFiles}
        activeFile={activeFile}
        onSelect={onSelect}
      />
      <WorldSection files={worldFiles} activeFile={activeFile} onSelect={onSelect} />
      <FlatSection title={t('sidebar.state')} files={stateFiles} activeFile={activeFile} onSelect={onSelect} />
      <FlatSection title={t('sidebar.notes')} files={noteFiles} activeFile={activeFile} onSelect={onSelect} />
      <FlatSection title={t('sidebar.prompts')} files={promptFiles} activeFile={activeFile} onSelect={onSelect} />
    </nav>
  )
}
