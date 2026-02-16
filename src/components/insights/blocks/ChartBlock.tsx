import { GripVertical, Trash2, BarChart3 } from 'lucide-react'
import ChatChartBlock from '../../chat/ChartBlock'
import { useDragHandle } from '../BlockCanvas'
import type { InsightBlock, BlockExecutionState, ChartBlockConfig } from '../../../types/insight'

interface ChartBlockProps {
  block: InsightBlock
  onUpdate: (updates: Partial<InsightBlock>) => void
  onRemove: () => void
  execState?: BlockExecutionState
  sqlBlocks: InsightBlock[]
  readOnly?: boolean
}

const CHART_TYPES = [
  { value: 'bar', label: 'Bar' },
  { value: 'horizontal_bar', label: 'H. Bar' },
  { value: 'line', label: 'Line' },
  { value: 'area', label: 'Area' },
  { value: 'pie', label: 'Pie' },
  { value: 'donut', label: 'Donut' },
  { value: 'stacked_bar', label: 'Stacked' },
  { value: 'grouped_bar', label: 'Grouped' },
]

export default function InsightChartBlock({ block, onUpdate, onRemove, execState, sqlBlocks, readOnly }: ChartBlockProps) {
  const { listeners, setActivatorNodeRef } = useDragHandle()
  const config = (block.config || {}) as ChartBlockConfig
  const hasOutput = execState?.status === 'completed' && execState.output?.data

  // In read-only view, render the chart if we have output
  if (readOnly && hasOutput) {
    return <ChatChartBlock config={execState!.output! as any} />
  }

  if (readOnly) return null

  return (
    <div className="group relative border border-gray-200 rounded-lg bg-white">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-100 bg-gray-50/50 rounded-t-lg">
        <div ref={setActivatorNodeRef} {...listeners} className="opacity-0 group-hover:opacity-100 cursor-grab text-gray-300">
          <GripVertical className="w-4 h-4" />
        </div>
        <BarChart3 className="w-3.5 h-3.5 text-green-500" />
        <span className="text-xs font-medium text-gray-500">Chart</span>
        <div className="flex-1" />
        <button
          onClick={onRemove}
          className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-50 text-gray-300 hover:text-red-500"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="p-3 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Source SQL Block</label>
            <select
              value={config.source_block_id || ''}
              onChange={(e) => onUpdate({ config: { ...config, source_block_id: e.target.value } })}
              className="w-full text-xs border border-gray-200 rounded-md px-2 py-1.5 outline-none"
            >
              <option value="">Select source...</option>
              {sqlBlocks.map((sb) => (
                <option key={sb.id} value={sb.id}>
                  {sb.query_name || `SQL Block #${sb.position + 1}`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Chart Title</label>
            <input
              type="text"
              value={config.title || ''}
              onChange={(e) => onUpdate({ config: { ...config, title: e.target.value } })}
              placeholder="Chart title"
              className="w-full text-xs border border-gray-200 rounded-md px-2 py-1.5 outline-none"
            />
          </div>
        </div>

        <div>
          <label className="text-xs text-gray-500 mb-1 block">Chart Type</label>
          <div className="flex flex-wrap gap-1">
            {CHART_TYPES.map((ct) => (
              <button
                key={ct.value}
                onClick={() => onUpdate({ config: { ...config, chart_type: ct.value } })}
                className={`px-2 py-1 rounded text-[10px] font-medium ${
                  config.chart_type === ct.value
                    ? 'bg-green-100 text-green-700 border border-green-300'
                    : 'bg-gray-50 text-gray-500 border border-gray-200 hover:bg-gray-100'
                }`}
              >
                {ct.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">X Axis Column</label>
            <input
              type="text"
              value={config.x_key || ''}
              onChange={(e) => onUpdate({ config: { ...config, x_key: e.target.value } })}
              placeholder="Auto-detect"
              className="w-full text-xs border border-gray-200 rounded-md px-2 py-1.5 outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Y Axis Columns (comma-separated)</label>
            <input
              type="text"
              value={(config.y_keys || []).join(', ')}
              onChange={(e) => onUpdate({ config: { ...config, y_keys: e.target.value.split(',').map(s => s.trim()).filter(Boolean) } })}
              placeholder="Auto-detect"
              className="w-full text-xs border border-gray-200 rounded-md px-2 py-1.5 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Preview */}
      {hasOutput && (
        <div className="px-3 pb-3">
          <ChatChartBlock config={execState!.output! as any} />
        </div>
      )}
    </div>
  )
}
