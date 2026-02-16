import { useState } from 'react'
import { ChevronDown, ChevronRight, Terminal, Database, FileText, Brain } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import type { ToolBlock } from '../../types/chat'

interface ToolActivityProps {
  blocks: ToolBlock[]
}

const TOOL_ICONS: Record<string, typeof Terminal> = {
  execute_bash: Terminal,
  read_file: FileText,
  write_file: FileText,
  query_clickhouse: Database,
  list_schema: Database,
  describe_table: Database,
}

const TOOL_LABELS: Record<string, string> = {
  execute_bash: 'Bash',
  read_file: 'Read File',
  write_file: 'Write File',
  query_clickhouse: 'Query',
  list_schema: 'Schema',
  describe_table: 'Describe',
}

export default function ToolActivity({ blocks }: ToolActivityProps) {
  const [expanded, setExpanded] = useState(false)

  if (!blocks || blocks.length === 0) return null

  const toolCallCount = blocks.filter(b => b.type === 'tool_call').length

  return (
    <div className="mb-2">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors"
      >
        {expanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
        <span>
          {toolCallCount} tool {toolCallCount === 1 ? 'call' : 'calls'}
        </span>
      </button>

      {expanded && (
        <div className="mt-2 space-y-2 pl-2 border-l-2 border-gray-200">
          {blocks.map((block, i) => (
            <ToolBlockItem key={i} block={block} />
          ))}
        </div>
      )}
    </div>
  )
}

function ToolBlockItem({ block }: { block: ToolBlock }) {
  const [detailOpen, setDetailOpen] = useState(false)

  if (block.type === 'thinking') {
    return (
      <div className="flex items-start gap-2 text-xs">
        <Brain className="w-3.5 h-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
        <p className="text-gray-500 italic">{block.content}</p>
      </div>
    )
  }

  if (block.type === 'tool_call') {
    const Icon = TOOL_ICONS[block.tool || ''] || Terminal
    const label = TOOL_LABELS[block.tool || ''] || block.tool

    return (
      <div className="text-xs">
        <button
          onClick={() => setDetailOpen(!detailOpen)}
          className="flex items-center gap-1.5 text-gray-600 hover:text-gray-800 transition-colors"
        >
          <Icon className="w-3.5 h-3.5 text-sage-600 flex-shrink-0" />
          <span className="font-medium bg-sage-50 text-sage-700 px-1.5 py-0.5 rounded">
            {label}
          </span>
          {block.input?.command && (
            <code className="text-gray-500 truncate max-w-[200px]">{block.input.command}</code>
          )}
          {block.input?.query && (
            <code className="text-gray-500 truncate max-w-[200px]">{block.input.query}</code>
          )}
          {detailOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        </button>
        {detailOpen && block.input && (
          <pre className="mt-1 p-2 bg-gray-50 rounded text-[11px] text-gray-600 overflow-x-auto max-h-40 overflow-y-auto">
            {JSON.stringify(block.input, null, 2)}
          </pre>
        )}
      </div>
    )
  }

  if (block.type === 'tool_result') {
    return (
      <ToolResultBlock block={block} />
    )
  }

  return null
}

function ToolResultBlock({ block }: { block: ToolBlock }) {
  const [open, setOpen] = useState(false)
  const output = block.output || ''
  const isMarkdownTable = output.includes('| ') && output.includes('---')

  return (
    <div className="text-xs">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-gray-500 hover:text-gray-700 transition-colors"
      >
        {open ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        <span className="text-green-600">Result</span>
        <span className="text-gray-400 truncate max-w-[250px]">
          {output.slice(0, 60)}{output.length > 60 ? '...' : ''}
        </span>
      </button>
      {open && (
        <div className="mt-1 p-2 bg-gray-50 rounded max-h-60 overflow-auto">
          {isMarkdownTable ? (
            <div className="prose prose-xs max-w-none">
              <ReactMarkdown>{output}</ReactMarkdown>
            </div>
          ) : (
            <pre className="text-[11px] text-gray-600 whitespace-pre-wrap">{output}</pre>
          )}
        </div>
      )}
    </div>
  )
}
