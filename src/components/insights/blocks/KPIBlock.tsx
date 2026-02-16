import { GripVertical, Trash2, Gauge } from 'lucide-react'
import KPICards from '../../chat/KPICards'
import { useDragHandle } from '../BlockCanvas'
import type { InsightBlock, BlockExecutionState, KPIBlockConfig } from '../../../types/insight'

interface KPIBlockProps {
  block: InsightBlock
  onUpdate: (updates: Partial<InsightBlock>) => void
  onRemove: () => void
  execState?: BlockExecutionState
  sqlBlocks: InsightBlock[]
  readOnly?: boolean
}

export default function InsightKPIBlock({ block, onUpdate, onRemove, execState, sqlBlocks, readOnly }: KPIBlockProps) {
  const { listeners, setActivatorNodeRef } = useDragHandle()
  const config = (block.config || {}) as KPIBlockConfig
  const hasOutput = execState?.status === 'completed' && execState.output?.kpi_data

  if (readOnly && hasOutput) {
    return <KPICards data={execState!.output!.kpi_data} />
  }

  if (readOnly) return null

  return (
    <div className="group relative border border-gray-200 rounded-lg bg-white">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-100 bg-gray-50/50 rounded-t-lg">
        <div ref={setActivatorNodeRef} {...listeners} className="opacity-0 group-hover:opacity-100 cursor-grab text-gray-300">
          <GripVertical className="w-4 h-4" />
        </div>
        <Gauge className="w-3.5 h-3.5 text-orange-500" />
        <span className="text-xs font-medium text-gray-500">KPI Cards</span>
        <div className="flex-1" />
        <button
          onClick={onRemove}
          className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-50 text-gray-300 hover:text-red-500"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="p-3 space-y-3">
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

        <p className="text-xs text-gray-400">
          KPI cards will auto-generate from the first row of the source query. Each column becomes a KPI card.
        </p>
      </div>

      {hasOutput && (
        <div className="px-3 pb-3">
          <KPICards data={execState!.output!.kpi_data} />
        </div>
      )}
    </div>
  )
}
