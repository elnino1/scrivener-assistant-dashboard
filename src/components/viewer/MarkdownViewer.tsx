import { useState, useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeSanitize from 'rehype-sanitize'
import { useTranslation } from 'react-i18next'
import type { FileEntry, Scene } from '../../lib/models'
import { readFile } from '../../lib/filesystem'
import { extractFrontmatter } from '../../lib/parser'
import Spinner from '../ui/Spinner'
import SceneMetaPanel from './SceneMetaPanel'

function findSceneForFile(file: FileEntry, scenes: Scene[]): Scene | null {
  for (const scene of scenes) {
    if (file.path.includes(scene.uuid)) return scene
  }
  return null
}

interface MarkdownViewerProps {
  file: FileEntry
  scenes: Scene[]
}

export default function MarkdownViewer({ file, scenes }: MarkdownViewerProps) {
  const { t } = useTranslation()
  const tRef = useRef(t)
  tRef.current = t
  const [body, setBody] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    setLoading(true)
    setError(null)
    setBody(null)
    readFile(file.handle)
      .then(text => {
        const { body: content } = extractFrontmatter(text)
        setBody(content)
      })
      .catch(err => setError(err instanceof Error ? err.message : tRef.current('viewer.readError')))
      .finally(() => setLoading(false))
  }, [file, retryKey])

  const scene = findSceneForFile(file, scenes)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-center">
        <p className="text-sm text-red-500">{error}</p>
        <button
          onClick={() => setRetryKey(k => k + 1)}
          className="rounded border border-gray-200 px-3 py-1 text-sm text-gray-600 hover:bg-gray-50"
        >
          {t('viewer.retry')}
        </button>
      </div>
    )
  }

  return (
    <div>
      {scene && <SceneMetaPanel scene={scene} />}
      <div className="prose prose-sm max-w-none [&_blockquote]:border-l-4 [&_blockquote]:border-gray-300 [&_blockquote]:pl-4 [&_blockquote]:text-gray-600 [&_code]:rounded [&_code]:bg-gray-100 [&_code]:px-1 [&_pre]:rounded-lg [&_pre]:bg-gray-100 [&_pre]:p-4 [&_table]:border-collapse [&_td]:border [&_td]:border-gray-300 [&_td]:px-3 [&_td]:py-1 [&_th]:border [&_th]:border-gray-300 [&_th]:bg-gray-50 [&_th]:px-3 [&_th]:py-1">
        <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeSanitize]}>{body ?? ''}</ReactMarkdown>
      </div>
    </div>
  )
}
