import { GripVertical, Trash2, Calendar } from 'lucide-react'
import { useDragHandle } from '../BlockCanvas'
import type { InsightBlock, ParameterConfig, DatePreset } from '../../../types/insight'

interface ParameterBlockProps {
  block: InsightBlock
  onUpdate: (updates: Partial<InsightBlock>) => void
  onRemove: () => void
  readOnly?: boolean
}

const DATE_PRESETS: { value: DatePreset; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'last_7_days', label: 'Last 7 Days' },
  { value: 'last_30_days', label: 'Last 30 Days' },
  { value: 'this_month', label: 'This Month' },
  { value: 'last_month', label: 'Last Month' },
  { value: 'custom', label: 'Custom' },
]

function getResolvedDates(preset: DatePreset): { start: string; end: string } {
  const today = new Date()
  const fmt = (d: Date) => d.toISOString().split('T')[0]

  switch (preset) {
    case 'today':
      return { start: fmt(today), end: fmt(today) }
    case 'yesterday': {
      const y = new Date(today)
      y.setDate(y.getDate() - 1)
      return { start: fmt(y), end: fmt(y) }
    }
    case 'last_7_days': {
      const d = new Date(today)
      d.setDate(d.getDate() - 7)
      return { start: fmt(d), end: fmt(today) }
    }
    case 'last_30_days': {
      const d = new Date(today)
      d.setDate(d.getDate() - 30)
      return { start: fmt(d), end: fmt(today) }
    }
    case 'this_month':
      return { start: fmt(new Date(today.getFullYear(), today.getMonth(), 1)), end: fmt(today) }
    case 'last_month': {
      const first = new Date(today.getFullYear(), today.getMonth() - 1, 1)
      const last = new Date(today.getFullYear(), today.getMonth(), 0)
      return { start: fmt(first), end: fmt(last) }
    }
    default:
      return { start: '', end: '' }
  }
}

export default function ParameterBlock({ block, onUpdate, onRemove, readOnly }: ParameterBlockProps) {
  const { listeners, setActivatorNodeRef } = useDragHandle()
  const config = (block.config || {}) as ParameterConfig
  const preset = config.preset || 'last_7_days'
  const paramName = config.param_name || ''
  const resolved = getResolvedDates(preset as DatePreset)

  const updateConfig = (updates: Partial<ParameterConfig>) => {
    onUpdate({ config: { ...config, ...updates } })
  }

  if (readOnly) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg border border-gray-200">
        <Calendar className="w-4 h-4 text-gray-400" />
        <span className="text-sm text-gray-600">{config.label || paramName || 'Date Range'}:</span>
        <span className="text-sm font-medium text-gray-800">{resolved.start} to {resolved.end}</span>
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
        <Calendar className="w-3.5 h-3.5 text-amber-500" />
        <span className="text-xs font-medium text-gray-500">Parameter</span>
        <div className="flex-1" />
        <button
          onClick={onRemove}
          className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-50 text-gray-300 hover:text-red-500"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Config */}
      <div className="p-3 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Parameter Name</label>
            <input
              type="text"
              value={paramName}
              onChange={(e) => updateConfig({ param_name: e.target.value })}
              placeholder="e.g. date_start"
              className="w-full text-sm border border-gray-200 rounded-md px-2.5 py-1.5 outline-none focus:border-amber-300"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Label</label>
            <input
              type="text"
              value={config.label || ''}
              onChange={(e) => updateConfig({ label: e.target.value })}
              placeholder="Display label"
              className="w-full text-sm border border-gray-200 rounded-md px-2.5 py-1.5 outline-none focus:border-amber-300"
            />
          </div>
        </div>

        <div>
          <label className="text-xs text-gray-500 mb-1 block">Date Preset</label>
          <div className="flex flex-wrap gap-1.5">
            {DATE_PRESETS.map((p) => (
              <button
                key={p.value}
                onClick={() => updateConfig({ preset: p.value })}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  preset === p.value
                    ? 'bg-amber-100 text-amber-700 border border-amber-300'
                    : 'bg-gray-50 text-gray-500 border border-gray-200 hover:bg-gray-100'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Resolved value preview */}
        {paramName && (
          <div className="bg-gray-50 rounded-md p-2 text-xs font-mono text-gray-500">
            <span className="text-amber-600">{'{{' + paramName + '}}'}</span> = {resolved.start}
            {paramName.endsWith('_start') && (
              <>
                {' | '}
                <span className="text-amber-600">{'{{' + paramName.replace('_start', '_end') + '}}'}</span> = {resolved.end}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
