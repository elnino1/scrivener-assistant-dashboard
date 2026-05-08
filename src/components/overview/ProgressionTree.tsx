import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Scene } from '../../lib/models'
import { formatNumber } from '../../i18n'
import ProgressBar from '../ui/ProgressBar'

interface TreeNode {
  label: string
  wordCount: number
  writtenCount: number
  totalCount: number
  children: TreeNode[]
}

interface InternalNode {
  label: string
  wordCount: number
  writtenCount: number
  totalCount: number
  children: Map<string, InternalNode>
}

function isWritten(status: string | null): boolean {
  return status !== null && status !== 'To Do'
}

function buildTree(scenes: Scene[]): TreeNode[] {
  const roots = new Map<string, InternalNode>()

  for (const scene of scenes) {
    const path = scene.binderPath
    if (path.length === 0) continue

    let currentMap = roots
    for (let depth = 0; depth < path.length - 1; depth++) {
      const label = path[depth]
      if (!currentMap.has(label)) {
        currentMap.set(label, { label, wordCount: 0, writtenCount: 0, totalCount: 0, children: new Map() })
      }
      const node = currentMap.get(label)!
      node.wordCount += scene.wordCount
      node.totalCount += 1
      if (isWritten(scene.status)) node.writtenCount += 1
      currentMap = node.children
    }
  }

  function toTreeNode(node: InternalNode): TreeNode {
    return { ...node, children: Array.from(node.children.values()).map(toTreeNode) }
  }

  return Array.from(roots.values()).map(toTreeNode)
}

function TreeNodeView({ node }: { node: TreeNode }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(true)

  return (
    <div className="ml-2">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex w-full items-center gap-2 rounded px-2 py-1 text-left text-sm font-medium text-gray-700 hover:bg-gray-50"
      >
        <span className="text-gray-400">{open ? '▾' : '▸'}</span>
        <span className="flex-1">{node.label}</span>
        <span className="text-xs text-gray-400">
          {formatNumber(node.wordCount)} {t('progression.words')}
        </span>
      </button>
      {open && (
        <div className="ml-4 mt-1">
          <ProgressBar
            value={node.writtenCount}
            max={node.totalCount}
            label={t('progression.writtenLabel', { written: node.writtenCount, total: node.totalCount })}
          />
          {node.children.map((child, i) => (
            <TreeNodeView key={`${child.label}-${i}`} node={child} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function ProgressionTree({ scenes }: { scenes: Scene[] }) {
  const { t } = useTranslation()
  const roots = buildTree(scenes)

  if (roots.length === 0) {
    return <p className="text-sm text-gray-400">{t('progression.empty')}</p>
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
        {t('progression.heading')}
      </h2>
      {roots.map(node => (
        <TreeNodeView key={node.label} node={node} />
      ))}
    </div>
  )
}
