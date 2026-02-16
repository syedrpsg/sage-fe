import { useState, useMemo, useRef, useEffect } from 'react'
import { ChevronDown, ChevronRight, Loader2, CheckCircle2, XCircle, Circle, Copy, Check, Database, Terminal, FileText, BookOpen } from 'lucide-react'
import type { ToolBlock } from '../../types/chat'
import SQLBlock from './SQLBlock'
import ThinkingBlock from './ThinkingBlock'

interface ToolPipelineProps {
  blocks: ToolBlock[]
  isStreaming?: boolean
}

const TOOL_ICONS: Record<string, typeof Terminal> = {
  execute_bash: Terminal,
  read_file: FileText,
  write_file: FileText,
  query_clickhouse: Database,
  list_schema: Database,
  describe_table: Database,
  create_visualization: Database,
  search_references: BookOpen,
}

const TOOL_LABELS: Record<string, string> = {
  execute_bash: 'Bash',
  read_file: 'Read File',
  write_file: 'Write File',
  query_clickhouse: 'Query',
  list_schema: 'Schema',
  describe_table: 'Describe',
  create_visualization: 'Visualization',
  search_references: 'References',
}

function StepStatusIcon({ status }: { status?: string }) {
  switch (status) {
    case 'executing':
      return <Loader2 className="w-4 h-4 text-sage-600 animate-spin" />
    case 'completed':
      return <CheckCircle2 className="w-4 h-4 text-green-500" />
    case 'error':
      return <XCircle className="w-4 h-4 text-red-500" />
    default:
      return <Circle className="w-4 h-4 text-gray-300" />
  }
}

function formatDuration(ms?: number): string | null {
  if (ms == null) return null
  return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`
}

function parseMarkdownTable(md: string): { headers: string[]; rows: string[][] } | null {
  const lines = md.trim().split('\n').filter(l => l.trim().startsWith('|'))
  if (lines.length < 3) return null

  const parseRow = (line: string) =>
    line.split('|').slice(1, -1).map(c => c.trim())

  const headers = parseRow(lines[0])
  // Skip separator line (lines[1])
  const rows = lines.slice(2).map(parseRow)
  return { headers, rows }
}

function MiniTable({ output }: { output: string }) {
  const [showAll, setShowAll] = useState(false)
  const [copied, setCopied] = useState(false)

  const table = useMemo(() => parseMarkdownTable(output), [output])
  if (!table) return <pre className="text-[11px] text-gray-600 whitespace-pre-wrap">{output}</pre>

  const visibleRows = showAll ? table.rows : table.rows.slice(0, 5)

  const handleCopyCSV = () => {
    const csv = [table.headers.join(','), ...table.rows.map(r => r.join(','))].join('\n')
    navigator.clipboard.writeText(csv)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="mt-1">
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] text-gray-400">{table.rows.length} rows</span>
        <button
          onClick={handleCopyCSV}
          className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-gray-600"
        >
          {copied ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
          {copied ? 'Copied' : 'Copy CSV'}
        </button>
      </div>
      <div className="overflow-x-auto border border-gray-200 rounded">
        <table className="w-full text-[11px]">
          <thead>
            <tr className="bg-gray-50">
              {table.headers.map((h, i) => (
                <th key={i} className="px-2 py-1 text-left font-medium text-gray-500 whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row, ri) => (
              <tr key={ri} className="border-t border-gray-100 hover:bg-gray-50/50">
                {row.map((cell, ci) => (
                  <td key={ci} className="px-2 py-1 text-gray-600 whitespace-nowrap">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.rows.length > 5 && !showAll && (
        <button
          onClick={() => setShowAll(true)}
          className="text-[10px] text-sage-600 hover:text-sage-700 mt-1"
        >
          Show all {table.rows.length} rows
        </button>
      )}
    </div>
  )
}

interface Step {
  index: number
  title: string
  tool: string
  input?: Record<string, any>
  output?: string
  status: string
  duration_ms?: number
  row_count?: number
}

export default function ToolPipeline({ blocks, isStreaming }: ToolPipelineProps) {
  // Extract thinking blocks
  const thinkingBlocks = blocks.filter(b => b.type === 'thinking')
  const latestThinking = thinkingBlocks[thinkingBlocks.length - 1]

  // Group tool_call + tool_result by step_index
  const steps = useMemo(() => {
    const stepsMap = new Map<number, Step>()

    for (const block of blocks) {
      if (block.type === 'tool_call') {
        const idx = block.step_index || stepsMap.size + 1
        stepsMap.set(idx, {
          index: idx,
          title: block.step_title || TOOL_LABELS[block.tool || ''] || block.tool || 'Step',
          tool: block.tool || '',
          input: block.input,
          status: block.status || 'executing',
        })
      } else if (block.type === 'tool_result' || block.type === 'chart_data') {
        const idx = block.step_index || stepsMap.size
        const existing = stepsMap.get(idx)
        if (existing) {
          existing.output = block.output
          existing.status = block.status || 'completed'
          existing.duration_ms = block.duration_ms
          existing.row_count = block.row_count
        }
      }
    }
    return Array.from(stepsMap.values())
  }, [blocks])

  // Determine if we're in a "waiting" state between steps:
  // all current steps are done but we're still streaming (model is thinking about next action)
  const allStepsDone = steps.length > 0 && steps.every(s => s.status === 'completed' || s.status === 'error')
  const hasExecutingStep = steps.some(s => s.status === 'executing')
  const showBetweenStepsIndicator = isStreaming && allStepsDone

  // Total duration across all completed steps
  const totalDuration = steps.reduce((sum, s) => sum + (s.duration_ms || 0), 0)
  const completedCount = steps.filter(s => s.status === 'completed').length
  const errorCount = steps.filter(s => s.status === 'error').length

  if (steps.length === 0 && !latestThinking) return null

  return (
    <div className="mb-3 space-y-1">
      {/* Thinking block */}
      {latestThinking && (
        <ThinkingBlock
          content={latestThinking.content || ''}
          isStreaming={isStreaming && !hasExecutingStep}
          defaultCollapsed={steps.length > 0}
        />
      )}

      {/* Steps — shown directly, no grouping header */}
      {steps.map((step) => (
        <StepItem
          key={step.index}
          step={step}
        />
      ))}

      {/* Between-steps indicator: all steps done but still streaming */}
      {showBetweenStepsIndicator && (
        <div className="flex items-center gap-2 py-1.5 px-1 text-xs">
          <Loader2 className="w-3.5 h-3.5 text-sage-500 animate-spin" />
          <span className="text-gray-500 thinking-rotate" key={`between-${steps.length}`}>
            {steps.length === 1 ? 'Reviewing results...' : 'Analyzing data, planning next step...'}
          </span>
        </div>
      )}

      {/* Step summary — shown when there are 2+ completed steps and not actively executing */}
      {!isStreaming && steps.length >= 2 && (
        <div className="flex items-center gap-2 px-1 pt-1 text-[10px] text-gray-400">
          <span>
            {completedCount} step{completedCount !== 1 ? 's' : ''} completed
            {errorCount > 0 && `, ${errorCount} failed`}
          </span>
          {totalDuration > 0 && (
            <>
              <span>·</span>
              <span>{formatDuration(totalDuration)}</span>
            </>
          )}
        </div>
      )}
    </div>
  )
}

function StepItem({ step }: { step: Step }) {
  const [manualToggle, setManualToggle] = useState<boolean | null>(null)

  // Auto-expand while executing, auto-collapse when completed
  // User can manually override with click
  const autoExpanded = step.status === 'executing'
  const isOpen = manualToggle !== null ? manualToggle : autoExpanded

  const Icon = TOOL_ICONS[step.tool] || Terminal
  const durationStr = formatDuration(step.duration_ms)

  // Reset manual toggle when status changes (so auto-collapse works)
  const prevStatusRef = useRef(step.status)
  useEffect(() => {
    if (prevStatusRef.current !== step.status) {
      prevStatusRef.current = step.status
      setManualToggle(null)
    }
  }, [step.status])

  return (
    <div className="text-xs">
      <button
        onClick={() => setManualToggle(isOpen ? false : true)}
        className="flex items-center gap-2 w-full text-left py-1.5 hover:bg-gray-50 rounded px-1 transition-colors"
      >
        <StepStatusIcon status={step.status} />
        <Icon className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
        <span className="font-medium text-gray-700">{step.title}</span>
        {step.row_count != null && (
          <span className="text-gray-400">· {step.row_count} rows</span>
        )}
        {durationStr && (
          <span className="text-gray-400 ml-auto">{durationStr}</span>
        )}
        {isOpen ? <ChevronDown className="w-3 h-3 text-gray-400" /> : <ChevronRight className="w-3 h-3 text-gray-400" />}
      </button>

      {isOpen && (
        <div className="ml-6 mt-1 space-y-2 mb-2">
          {/* Input detail */}
          {step.input && (
            <div>
              {step.tool === 'query_clickhouse' && step.input.query ? (
                <SQLBlock code={step.input.query} />
              ) : step.tool === 'execute_bash' && step.input.command ? (
                <pre className="p-2 bg-gray-900 text-green-400 rounded text-[11px] overflow-x-auto">
                  $ {step.input.command}
                </pre>
              ) : (
                <pre className="p-2 bg-gray-50 rounded text-[11px] text-gray-600 overflow-x-auto max-h-32 overflow-y-auto">
                  {JSON.stringify(step.input, null, 2)}
                </pre>
              )}
            </div>
          )}

          {/* Output detail */}
          {step.output && (
            <div>
              {step.output.includes('|') && step.output.includes('---') ? (
                <MiniTable output={step.output} />
              ) : (
                <pre className="p-2 bg-gray-50 rounded text-[11px] text-gray-600 whitespace-pre-wrap max-h-40 overflow-y-auto">
                  {step.output}
                </pre>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
