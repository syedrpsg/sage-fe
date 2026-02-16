import { GripVertical, Trash2 } from 'lucide-react'
import { useDragHandle } from '../BlockCanvas'
import type { InsightBlock } from '../../../types/insight'

interface DividerBlockProps {
  block: InsightBlock
  onUpdate: (updates: Partial<InsightBlock>) => void
  onRemove: () => void
  readOnly?: boolean
}

export default function DividerBlock({ block, onUpdate, onRemove, readOnly }: DividerBlockProps) {
  const { listeners, setActivatorNodeRef } = useDragHandle()
  if (readOnly) {
    return block.content ? (
      <div className="flex items-center gap-3 py-4">
        <div className="flex-1 border-t border-gray-200" />
        <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">{block.content}</span>
        <div className="flex-1 border-t border-gray-200" />
      </div>
    ) : (
      <hr className="border-gray-200 my-4" />
    )
  }

  return (
    <div className="group relative flex items-center gap-2 py-2">
      <div ref={setActivatorNodeRef} {...listeners} className="opacity-0 group-hover:opacity-100 cursor-grab text-gray-300">
        <GripVertical className="w-4 h-4" />
      </div>
      <div className="flex-1 flex items-center gap-3">
        <div className="flex-1 border-t border-gray-300" />
        <input
          type="text"
          value={block.content}
          onChange={(e) => onUpdate({ content: e.target.value })}
          placeholder="Section label (optional)"
          className="text-xs font-medium text-gray-400 uppercase tracking-wider bg-transparent text-center outline-none w-40 placeholder:normal-case placeholder:tracking-normal"
        />
        <div className="flex-1 border-t border-gray-300" />
      </div>
      <button
        onClick={onRemove}
        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-50 text-gray-300 hover:text-red-500"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}
