import type { ReactionType } from '../../types/insight'

const REACTION_EMOJI: Record<ReactionType, string> = {
  upvote: '\u{1F44D}',
  fire: '\u{1F525}',
  eyes: '\u{1F440}',
  flag: '\u{1F6A9}',
}

interface Props {
  reactions: Record<ReactionType, { count: number; reacted: boolean }>
  onReact: (reaction: ReactionType) => void
}

export default function ReactionBar({ reactions, onReact }: Props) {
  return (
    <div className="flex items-center gap-1">
      {(Object.keys(REACTION_EMOJI) as ReactionType[]).map((type) => {
        const r = reactions?.[type] || { count: 0, reacted: false }
        return (
          <button
            key={type}
            onClick={() => onReact(type)}
            className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs transition-colors ${
              r.reacted
                ? 'bg-sage-100 text-sage-700 border border-sage-200'
                : 'bg-gray-50 text-gray-500 hover:bg-gray-100 border border-transparent'
            }`}
          >
            <span>{REACTION_EMOJI[type]}</span>
            {r.count > 0 && <span>{r.count}</span>}
          </button>
        )
      })}
    </div>
  )
}
