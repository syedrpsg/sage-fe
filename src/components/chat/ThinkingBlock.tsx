import { useState, useEffect } from 'react'
import { Brain, ChevronDown, ChevronRight } from 'lucide-react'

interface ThinkingBlockProps {
  content: string
  isStreaming?: boolean
  defaultCollapsed?: boolean
}

export default function ThinkingBlock({ content, isStreaming, defaultCollapsed = false }: ThinkingBlockProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed)

  // Auto-collapse when streaming ends
  useEffect(() => {
    if (!isStreaming && content) {
      const timer = setTimeout(() => setCollapsed(true), 500)
      return () => clearTimeout(timer)
    }
  }, [isStreaming, content])

  const displayContent = content || (isStreaming ? 'Analyzing your question...' : '')
  if (!displayContent) return null

  return (
    <div className="mb-2 bg-gradient-to-br from-[#f0f4ff] to-[#e8f0fe] border-l-[3px] border-indigo-400 rounded-r-lg px-3 py-2">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center gap-2 w-full text-left"
      >
        <Brain className={`w-3.5 h-3.5 text-indigo-500 flex-shrink-0 ${isStreaming ? 'animate-pulse' : ''}`} />
        <span className="text-xs font-medium text-indigo-600">
          {isStreaming ? 'Reasoning...' : 'Reasoning'}
        </span>
        {collapsed ? (
          <ChevronRight className="w-3 h-3 text-indigo-400 ml-auto" />
        ) : (
          <ChevronDown className="w-3 h-3 text-indigo-400 ml-auto" />
        )}
      </button>
      {!collapsed && (
        <p className="mt-1.5 text-[13px] text-gray-500 italic leading-relaxed max-h-32 overflow-y-auto">
          {displayContent}
        </p>
      )}
    </div>
  )
}
