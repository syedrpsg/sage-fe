import { GripVertical, Trash2, Play, Loader2, AlertCircle, Clock, Database } from 'lucide-react'
import DataTable from '../../chat/DataTable'
import { useDragHandle } from '../BlockCanvas'
import type { InsightBlock, BlockExecutionState } from '../../../types/insight'

interface SQLBlockProps {
  block: InsightBlock
  onUpdate: (updates: Partial<InsightBlock>) => void
  onRemove: () => void
  onRun: () => void
  execState?: BlockExecutionState
  readOnly?: boolean
}

export default function SQLBlock({ block, onUpdate, onRemove, onRun, execState, readOnly }: SQLBlockProps) {
  const { listeners, setActivatorNodeRef } = useDragHandle()
  const isRunning = execState?.status === 'running'
  const hasError = execState?.status === 'error'
  const hasOutput = execState?.status === 'completed' && execState.output

  // For read-only view, just show the output
  if (readOnly) {
    const output = execState?.output
    if (hasOutput && output?.columns && output?.rows) {
      return (
        <DataTable
          headers={output.columns}
          rows={output.rows}
          title={block.query_name || undefined}
        />
      )
    }
    return null
  }

  return (
    <div className="group relative border border-gray-200 rounded-lg bg-white">
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-100 bg-gray-50/50 rounded-t-lg">
        <div ref={setActivatorNodeRef} {...listeners} className="opacity-0 group-hover:opacity-100 cursor-grab text-gray-300">
          <GripVertical className="w-4 h-4" />
        </div>
        <Database className="w-3.5 h-3.5 text-blue-500" />
        <span className="text-xs font-medium text-gray-500">SQL</span>
        {block.query_name && (
          <span className="text-xs text-gray-400 ml-1">- {block.query_name}</span>
        )}
        <div className="flex-1" />

        {/* Duration */}
        {execState?.duration_ms != null && execState.status !== 'running' && (
          <span className="flex items-center gap-1 text-[10px] text-gray-400">
            <Clock className="w-3 h-3" />
            {execState.duration_ms < 1000 ? `${execState.duration_ms}ms` : `${(execState.duration_ms / 1000).toFixed(1)}s`}
          </span>
        )}

        {/* Run button */}
        <button
          onClick={onRun}
          disabled={isRunning || !block.content.trim()}
          className="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 disabled:opacity-40"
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

      {/* Query name input */}
      <div className="px-3 pt-2">
        <input
          type="text"
          value={block.query_name}
          onChange={(e) => onUpdate({ query_name: e.target.value })}
          placeholder="Query name (optional, e.g. revenue_by_category)"
          className="w-full text-xs text-gray-500 bg-transparent border-0 outline-none placeholder:text-gray-300"
        />
      </div>

      {/* SQL editor */}
      <div className="p-3">
        <textarea
          value={block.content}
          onChange={(e) => onUpdate({ content: e.target.value })}
          placeholder="SELECT ... FROM ..."
          className="w-full min-h-[100px] resize-y text-sm font-mono border border-gray-200 rounded-md p-3 outline-none focus:border-blue-300 bg-gray-50"
          rows={5}
          spellCheck={false}
        />
      </div>

      {/* Error */}
      {hasError && (
        <div className="mx-3 mb-3 flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
          <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-red-700 font-mono whitespace-pre-wrap">{execState.error}</p>
        </div>
      )}

      {/* Output table */}
      {hasOutput && execState!.output?.columns && execState!.output?.rows && (
        <div className="px-3 pb-3">
          <DataTable
            headers={execState!.output!.columns}
            rows={execState!.output!.rows}
            title={block.query_name || undefined}
          />
        </div>
      )}

      {/* Running indicator */}
      {isRunning && (
        <div className="px-3 pb-3 flex items-center gap-2 text-xs text-gray-500">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
          Executing query...
        </div>
      )}
    </div>
  )
}
