import { Calendar } from 'lucide-react'
import type { InsightBlock, ParameterConfig, DatePreset } from '../../../types/insight'

interface ParameterBarProps {
  parameterBlocks: InsightBlock[]
  values: Record<string, string>
  onChange: (params: Record<string, string>) => void
}

const PRESETS: { value: DatePreset; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'last_7_days', label: '7 Days' },
  { value: 'last_30_days', label: '30 Days' },
  { value: 'this_month', label: 'This Month' },
  { value: 'last_month', label: 'Last Month' },
]

export default function ParameterBar({ parameterBlocks, values, onChange }: ParameterBarProps) {
  if (parameterBlocks.length === 0) return null

  return (
    <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-6 py-3">
      <div className="max-w-3xl mx-auto flex items-center gap-4 flex-wrap">
        {parameterBlocks.map((block) => {
          const config = (block.config || {}) as ParameterConfig
          return (
            <div key={block.id} className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-600">{config.label || config.param_name || 'Date'}:</span>
              <div className="flex items-center gap-1">
                {PRESETS.map((p) => (
                  <button
                    key={p.value}
                    onClick={() => {
                      // Update config preset
                      const updated = { ...values }
                      updated[`${config.param_name}_preset`] = p.value
                      onChange(updated)
                    }}
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      (values[`${config.param_name}_preset`] || config.preset || 'last_7_days') === p.value
                        ? 'bg-sage-100 text-sage-700'
                        : 'text-gray-500 hover:bg-gray-100'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
