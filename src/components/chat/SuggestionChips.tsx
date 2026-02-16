interface SuggestionChipsProps {
  suggestions: string[]
  onSelect: (text: string) => void
}

export default function SuggestionChips({ suggestions, onSelect }: SuggestionChipsProps) {
  if (!suggestions?.length) return null

  return (
    <div className="flex flex-wrap gap-2 mt-3 mb-1">
      <span className="text-[11px] text-gray-400 self-center">Follow up:</span>
      {suggestions.map((s, i) => (
        <button
          key={i}
          onClick={() => onSelect(s)}
          className="text-xs border border-gray-200 rounded-full px-3 py-1.5 text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-colors"
        >
          {s}
        </button>
      ))}
    </div>
  )
}
