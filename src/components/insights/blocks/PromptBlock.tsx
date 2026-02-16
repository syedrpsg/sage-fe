import { GripVertical, Trash2, Play, Loader2, AlertCircle, Clock, Sparkles } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useDragHandle } from '../BlockCanvas'
import type { InsightBlock, BlockExecutionState, PromptBlockConfig } from '../../../types/insight'

interface PromptBlockProps {
  block: InsightBlock
  onUpdate: (updates: Partial<InsightBlock>) => void
  onRemove: () => void
  onRun: () => void
  execState?: BlockExecutionState
  sqlBlocks: InsightBlock[]
  readOnly?: boolean
}

export default function PromptBlock({ block, onUpdate, onRemove, onRun, execState, sqlBlocks, readOnly }: PromptBlockProps) {
  const { listeners, setActivatorNodeRef } = useDragHandle()
  const isRunning = execState?.status === 'running'
  const hasError = execState?.status === 'error'
  const hasOutput = execState?.status === 'completed' && execState.output?.text
  const config = (block.config || {}) as PromptBlockConfig

  if (readOnly) {
    if (hasOutput) {
      return (
        <div className="prose prose-sm max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{execState!.output!.text}</ReactMarkdown>
        </div>
      )
    }
    return null
  }

  return (
    <div className="group relative border border-gray-200 rounded-lg bg-white">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-100 bg-gray-50/50 rounded-t-lg">
        <div ref={setActivatorNodeRef} {...listeners} className="opacity-0 group-hover:opacity-100 cursor-grab text-gray-300">
          <GripVertical className="w-4 h-4" />
        </div>
        <Sparkles className="w-3.5 h-3.5 text-purple-500" />
        <span className="text-xs font-medium text-gray-500">AI Prompt</span>
        <div className="flex-1" />

        {execState?.duration_ms != null && execState.status !== 'running' && (
          <span className="flex items-center gap-1 text-[10px] text-gray-400">
            <Clock className="w-3 h-3" />
            {execState.duration_ms < 1000 ? `${execState.duration_ms}ms` : `${(execState.duration_ms / 1000).toFixed(1)}s`}
          </span>
        )}

        <button
          onClick={onRun}
          disabled={isRunning || !block.content.trim()}
          className="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-purple-50 text-purple-600 hover:bg-purple-100 disabled:opacity-40"
        >
          {isRunning ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
          Run
        </button>

        <button
          onClick={onRemove}
          className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-50 text-gray-300 hover:text-red-500"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="p-3 space-y-3">
        {/* Source block selector */}
        {sqlBlocks.length > 0 && (
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Context from (optional)</label>
            <select
              value={config.source_block_id || ''}
              onChange={(e) => onUpdate({ config: { ...config, source_block_id: e.target.value } })}
              className="text-xs border border-gray-200 rounded-md px-2 py-1.5 outline-none"
            >
              <option value="">None</option>
              {sqlBlocks.map((sb) => (
                <option key={sb.id} value={sb.id}>
                  {sb.query_name || `SQL Block #${sb.position + 1}`}
                </option>
              ))}
            </select>
          </div>
        )}

        <textarea
          value={block.content}
          onChange={(e) => onUpdate({ content: e.target.value })}
          placeholder="Describe the analysis you want AI to perform..."
          className="w-full min-h-[80px] resize-y text-sm border border-gray-200 rounded-md p-3 outline-none focus:border-purple-300"
          rows={3}
        />
      </div>

      {hasError && (
        <div className="mx-3 mb-3 flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
          <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-red-700">{execState!.error}</p>
        </div>
      )}

      {hasOutput && (
        <div className="mx-3 mb-3 p-3 bg-purple-50/50 border border-purple-100 rounded-md prose prose-sm max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{execState!.output!.text}</ReactMarkdown>
        </div>
      )}

      {isRunning && (
        <div className="px-3 pb-3 flex items-center gap-2 text-xs text-gray-500">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-500" />
          AI is analyzing...
        </div>
      )}
    </div>
  )
}
