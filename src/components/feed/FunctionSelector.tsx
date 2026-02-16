import type { Function as FnType } from '../../types/insight'

interface Props {
  functions: FnType[]
  selected: string | null
  onSelect: (id: string | null) => void
}

export default function FunctionSelector({ functions, selected, onSelect }: Props) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto">
      <button
        onClick={() => onSelect(null)}
        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
          selected === null ? 'bg-sage-100 text-sage-700' : 'text-gray-500 hover:bg-gray-100'
        }`}
      >
        All
      </button>
      {functions.map((fn) => (
        <button
          key={fn.id}
          onClick={() => onSelect(fn.id)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
            selected === fn.id ? 'bg-sage-100 text-sage-700' : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          {fn.short_name}
        </button>
      ))}
    </div>
  )
}
