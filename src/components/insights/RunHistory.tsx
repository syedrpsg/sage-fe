import { useState, useEffect } from 'react'
import { Clock, CheckCircle, XCircle, Loader2, ChevronRight } from 'lucide-react'
import { insightsApi } from '../../api/insights'
import type { InsightRun } from '../../types/insight'

interface RunHistoryProps {
  insightId: string
  onSelectRun?: (runId: string) => void
  selectedRunId?: string
}

function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(1)}s`
}

function formatTime(dateStr: string): string {
  const d = new Date(dateStr)
  return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export default function RunHistory({ insightId, onSelectRun, selectedRunId }: RunHistoryProps) {
  const [runs, setRuns] = useState<InsightRun[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRuns()
  }, [insightId])

  const loadRuns = async () => {
    setLoading(true)
    try {
      const response = await insightsApi.listRuns(insightId)
      if (response.success) {
        setRuns(response.runs)
      }
    } catch (err) {
      console.error('Failed to load runs:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
      </div>
    )
  }

  if (runs.length === 0) {
    return (
      <p className="text-xs text-gray-400 text-center py-6">No runs yet</p>
    )
  }

  return (
    <div className="space-y-1">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-1">Run History</h3>
      {runs.map((run) => {
        const isSelected = selectedRunId === run.id
        const statusIcon = {
          completed: <CheckCircle className="w-3.5 h-3.5 text-green-500" />,
          failed: <XCircle className="w-3.5 h-3.5 text-red-500" />,
          running: <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />,
        }[run.status] || <Clock className="w-3.5 h-3.5 text-gray-400" />

        return (
          <button
            key={run.id}
            onClick={() => onSelectRun?.(run.id)}
            className={`w-full flex items-center gap-2 px-2 py-2 rounded-lg text-left transition-colors ${
              isSelected ? 'bg-sage-50 border border-sage-200' : 'hover:bg-gray-50'
            }`}
          >
            {statusIcon}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-700">Run #{run.run_number}</p>
              <p className="text-[10px] text-gray-400">
                {run.started_at ? formatTime(run.started_at) : ''}
                {run.duration_ms ? ` - ${formatDuration(run.duration_ms)}` : ''}
              </p>
            </div>
            <span className="text-[10px] text-gray-400 capitalize">{run.trigger_type}</span>
            <ChevronRight className="w-3 h-3 text-gray-300" />
          </button>
        )
      })}
    </div>
  )
}
