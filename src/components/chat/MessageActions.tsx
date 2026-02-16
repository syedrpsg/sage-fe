import { useState } from 'react'
import { Copy, Check, ThumbsUp, ThumbsDown, RefreshCw, Share2 } from 'lucide-react'

interface MessageActionsProps {
  content: string
  messageId: string
  onRegenerate?: () => void
  onShareToFeed?: () => void
}

export default function MessageActions({ content, onRegenerate, onShareToFeed }: MessageActionsProps) {
  const [copied, setCopied] = useState(false)
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleFeedback = (type: 'up' | 'down') => {
    setFeedback(feedback === type ? null : type)
  }

  return (
    <div className="flex items-center gap-1 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
      <button
        onClick={handleCopy}
        className="p-1 rounded hover:bg-gray-100 transition-colors"
        title="Copy message"
      >
        {copied ? (
          <Check className="w-3.5 h-3.5 text-green-500" />
        ) : (
          <Copy className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600" />
        )}
      </button>

      <button
        onClick={() => handleFeedback('up')}
        className="p-1 rounded hover:bg-gray-100 transition-colors"
        title="Good response"
      >
        <ThumbsUp
          className={`w-3.5 h-3.5 ${
            feedback === 'up' ? 'text-green-500 fill-green-500' : 'text-gray-400 hover:text-gray-600'
          }`}
        />
      </button>

      <button
        onClick={() => handleFeedback('down')}
        className="p-1 rounded hover:bg-gray-100 transition-colors"
        title="Poor response"
      >
        <ThumbsDown
          className={`w-3.5 h-3.5 ${
            feedback === 'down' ? 'text-red-500 fill-red-500' : 'text-gray-400 hover:text-gray-600'
          }`}
        />
      </button>

      {onShareToFeed && (
        <button
          onClick={onShareToFeed}
          className="p-1 rounded hover:bg-gray-100 transition-colors"
          title="Share to feed"
        >
          <Share2 className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600" />
        </button>
      )}

      {onRegenerate && (
        <button
          onClick={onRegenerate}
          className="p-1 rounded hover:bg-gray-100 transition-colors"
          title="Regenerate response"
        >
          <RefreshCw className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600" />
        </button>
      )}
    </div>
  )
}
