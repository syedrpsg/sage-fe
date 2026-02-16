import { useState } from 'react'
import { GripVertical, Trash2, Eye, Edit3 } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useDragHandle } from '../BlockCanvas'
import type { InsightBlock } from '../../../types/insight'

interface TextBlockProps {
  block: InsightBlock
  onUpdate: (updates: Partial<InsightBlock>) => void
  onRemove: () => void
  readOnly?: boolean
}

export default function TextBlock({ block, onUpdate, onRemove, readOnly }: TextBlockProps) {
  const { listeners, setActivatorNodeRef } = useDragHandle()
  const [preview, setPreview] = useState(false)

  if (readOnly) {
    return (
      <div className="prose prose-sm max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{block.content}</ReactMarkdown>
      </div>
    )
  }

  return (
    <div className="group relative border border-gray-200 rounded-lg bg-white">
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-100 bg-gray-50/50 rounded-t-lg">
        <div ref={setActivatorNodeRef} {...listeners} className="opacity-0 group-hover:opacity-100 cursor-grab text-gray-300">
          <GripVertical className="w-4 h-4" />
        </div>
        <span className="text-xs font-medium text-gray-500">Text</span>
        <div className="flex-1" />
        <button
          onClick={() => setPreview(!preview)}
          className="p-1 rounded hover:bg-gray-200 text-gray-400"
          title={preview ? 'Edit' : 'Preview'}
        >
          {preview ? <Edit3 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
        </button>
        <button
          onClick={onRemove}
          className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-50 text-gray-300 hover:text-red-500"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Content */}
      <div className="p-3">
        {preview ? (
          <div className="prose prose-sm max-w-none min-h-[60px]">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{block.content || '*Empty text block*'}</ReactMarkdown>
          </div>
        ) : (
          <textarea
            value={block.content}
            onChange={(e) => onUpdate({ content: e.target.value })}
            placeholder="Write markdown text..."
            className="w-full min-h-[80px] resize-y text-sm border-0 outline-none bg-transparent"
            rows={4}
          />
        )}
      </div>
    </div>
  )
}
