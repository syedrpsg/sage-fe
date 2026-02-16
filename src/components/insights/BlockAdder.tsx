import { useState, useRef, useEffect } from 'react'
import { Plus, Type, Database, Calendar, Minus, Sparkles, BarChart3, Gauge } from 'lucide-react'
import type { BlockType } from '../../types/insight'

interface BlockAdderProps {
  onAdd: (type: BlockType) => void
  compact?: boolean
}

const BLOCK_OPTIONS: { type: BlockType; label: string; icon: typeof Type; color: string; phase?: number }[] = [
  { type: 'text', label: 'Text', icon: Type, color: 'text-gray-600' },
  { type: 'sql', label: 'SQL Query', icon: Database, color: 'text-blue-500' },
  { type: 'parameter', label: 'Parameter', icon: Calendar, color: 'text-amber-500' },
  { type: 'divider', label: 'Divider', icon: Minus, color: 'text-gray-400' },
  { type: 'prompt', label: 'AI Prompt', icon: Sparkles, color: 'text-purple-500' },
  { type: 'chart', label: 'Chart', icon: BarChart3, color: 'text-green-500' },
  { type: 'kpi', label: 'KPI Cards', icon: Gauge, color: 'text-orange-500' },
]

export default function BlockAdder({ onAdd, compact }: BlockAdderProps) {
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  const handleSelect = (type: BlockType) => {
    onAdd(type)
    setOpen(false)
  }

  if (compact) {
    return (
      <div className="relative flex justify-center py-1" ref={menuRef}>
        <button
          onClick={() => setOpen(!open)}
          className="w-6 h-6 rounded-full border border-dashed border-gray-300 flex items-center justify-center hover:border-sage-400 hover:bg-sage-50 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
        >
          <Plus className="w-3 h-3 text-gray-400" />
        </button>

        {open && (
          <div className="absolute top-8 z-20 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[160px]">
            {BLOCK_OPTIONS.map((opt) => {
              const Icon = opt.icon
              return (
                <button
                  key={opt.type}
                  onClick={() => handleSelect(opt.type)}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-gray-50 text-gray-700"
                >
                  <Icon className={`w-4 h-4 ${opt.color}`} />
                  {opt.label}
                </button>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-200 rounded-lg hover:border-sage-300 hover:bg-sage-50/50 transition-colors text-gray-400 hover:text-sage-600"
      >
        <Plus className="w-4 h-4" />
        <span className="text-sm font-medium">Add Block</span>
      </button>

      {open && (
        <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1 z-20 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[180px]">
          {BLOCK_OPTIONS.map((opt) => {
            const Icon = opt.icon
            return (
              <button
                key={opt.type}
                onClick={() => handleSelect(opt.type)}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-sm hover:bg-gray-50 text-gray-700"
              >
                <Icon className={`w-4 h-4 ${opt.color}`} />
                {opt.label}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
