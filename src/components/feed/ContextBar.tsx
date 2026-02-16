import type { ContextScope } from '../../types/insight'

const SCOPES: { value: ContextScope; label: string }[] = [
  { value: 'BOTH', label: 'Both' },
  { value: 'JIFFY', label: 'Jiffy' },
  { value: 'NB', label: "Nature's Basket" },
]

interface Props {
  scope: ContextScope
  onScopeChange: (scope: ContextScope) => void
}

export default function ContextBar({ scope, onScopeChange }: Props) {
  return (
    <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
      {SCOPES.map((s) => (
        <button
          key={s.value}
          onClick={() => onScopeChange(s.value)}
          className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
            scope === s.value
              ? 'bg-white text-sage-700 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {s.label}
        </button>
      ))}
    </div>
  )
}
