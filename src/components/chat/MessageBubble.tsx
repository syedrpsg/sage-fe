import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Message, TokenBreakdown } from '../../types/chat'
import ToolPipeline from './ToolPipeline'
import MessageActions from './MessageActions'
import ChartBlock from './ChartBlock'
import KPICards from './KPICards'
import InlineArtifacts from './InlineArtifacts'
import { markdownComponents } from './markdownRenderers'

interface MessageBubbleProps {
  message: Message
  onRegenerate?: () => void
  onShareToFeed?: () => void
  isLast?: boolean
}

function formatModelName(id?: string): string {
  if (!id) return 'Claude'
  if (id.includes('sonnet')) return 'Claude Sonnet'
  if (id.includes('haiku')) return 'Claude Haiku'
  if (id.includes('opus')) return 'Claude Opus'
  return 'Claude'
}

function formatTokens(n?: number): string {
  if (!n) return '0'
  return n > 1000 ? `${(n / 1000).toFixed(1)}K` : `${n}`
}

function TokenBreakdownTooltip({ breakdown, total }: { breakdown: TokenBreakdown; total?: number }) {
  const items = [
    { label: 'System Prompt', value: breakdown.system_prompt, color: 'bg-blue-400' },
    { label: 'KB Context', value: breakdown.kb_context, color: 'bg-amber-400' },
    { label: 'Ref. Context', value: breakdown.local_references || 0, color: 'bg-orange-400' },
    { label: 'Tools', value: breakdown.tools, color: 'bg-purple-400' },
    { label: 'Conversation', value: breakdown.conversation, color: 'bg-green-400' },
  ]
  const est = breakdown.estimated_total || 1
  const actual = total || est

  return (
    <div className="absolute bottom-full left-0 mb-1 p-2 bg-gray-900 text-white rounded-lg shadow-xl text-[10px] w-52 z-50">
      <p className="font-medium mb-1.5">Input Token Breakdown</p>
      {items.filter(item => item.value > 0).map(item => (
        <div key={item.label} className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${item.color}`} />
            <span>{item.label}</span>
          </div>
          <span className="font-mono">{formatTokens(item.value)} ({Math.round((item.value / est) * 100)}%)</span>
        </div>
      ))}
      <div className="border-t border-gray-700 mt-1 pt-1 flex justify-between">
        <span>Estimated</span>
        <span className="font-mono">{formatTokens(est)}</span>
      </div>
      {actual !== est && (
        <div className="flex justify-between">
          <span>Actual</span>
          <span className="font-mono">{formatTokens(actual)}</span>
        </div>
      )}
    </div>
  )
}

function TokenInfoLine({ metadata }: { metadata: NonNullable<Message['metadata']> }) {
  const [showBreakdown, setShowBreakdown] = useState(false)
  const hasBreakdown = !!metadata.token_breakdown

  return (
    <div className="relative inline-block">
      <p
        className={`text-[10px] text-gray-400 mt-0.5 ${hasBreakdown ? 'cursor-pointer hover:text-gray-600 border-b border-dashed border-gray-300' : ''}`}
        onMouseEnter={() => hasBreakdown && setShowBreakdown(true)}
        onMouseLeave={() => setShowBreakdown(false)}
      >
        {formatModelName(metadata.model)} · {formatTokens(metadata.tokens_input)} in / {formatTokens(metadata.tokens_output)} out
      </p>
      {showBreakdown && metadata.token_breakdown && (
        <TokenBreakdownTooltip breakdown={metadata.token_breakdown} total={metadata.tokens_input} />
      )}
    </div>
  )
}

export default function MessageBubble({ message, onRegenerate, onShareToFeed, isLast }: MessageBubbleProps) {
  const isUser = message.role === 'user'

  // User message: subtle right-aligned pill
  if (isUser) {
    return (
      <div className="flex justify-end group">
        <div className="max-w-[75%] md:max-w-[60%] bg-gray-100 text-gray-800 px-4 py-2.5 rounded-2xl rounded-br-md">
          <p className="whitespace-pre-wrap text-[15px]">{message.content}</p>
          <p className="text-[10px] mt-1 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
            {new Date(message.created_at).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
      </div>
    )
  }

  // Assistant message: full-width document style
  return (
    <div className="group">
      {/* Tool pipeline */}
      {message.tool_blocks && message.tool_blocks.length > 0 && (
        <ToolPipeline blocks={message.tool_blocks} />
      )}

      {/* Charts */}
      {message.charts && message.charts.map((chart, i) => (
        chart.chart_type === 'kpi_cards' ? (
          <KPICards key={i} data={chart.data as any} title={chart.title} />
        ) : (
          <ChartBlock key={i} config={chart} />
        )
      ))}

      {/* Content */}
      <div className="prose max-w-none">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={markdownComponents}
        >
          {message.content}
        </ReactMarkdown>
      </div>

      {/* Inline file artifacts */}
      {message.tool_blocks && message.tool_blocks.length > 0 && (
        <InlineArtifacts toolBlocks={message.tool_blocks} />
      )}

      {/* Timestamp + model badge */}
      <div className="mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <p className="text-[10px] text-gray-400">
          {new Date(message.created_at).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
        {message.metadata && (
          <TokenInfoLine metadata={message.metadata} />
        )}
      </div>

      {/* Message actions */}
      <MessageActions
        content={message.content}
        messageId={message.id}
        onRegenerate={isLast ? onRegenerate : undefined}
        onShareToFeed={onShareToFeed}
      />
    </div>
  )
}
