import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Loader2, Edit3, RefreshCw, Clock, PlayCircle } from 'lucide-react'
import { getPath } from '../App'
import { insightsApi } from '../api/insights'
import PublishedLayout from '../components/insights/published/PublishedLayout'
import RunHistory from '../components/insights/RunHistory'
import type { Insight, BlockExecutionState } from '../types/insight'

export default function InsightView() {
  const { id, runId } = useParams<{ id: string; runId?: string }>()
  const navigate = useNavigate()
  const [insight, setInsight] = useState<Insight | null>(null)
  const [loading, setLoading] = useState(true)
  const [blockStates, setBlockStates] = useState<Record<string, BlockExecutionState>>({})
  const [selectedRunId, setSelectedRunId] = useState<string | undefined>(runId)
  const [showHistory, setShowHistory] = useState(false)
  const [paramValues, setParamValues] = useState<Record<string, string>>({})

  useEffect(() => {
    if (id) loadInsight()
  }, [id])

  useEffect(() => {
    if (selectedRunId && id) loadRun(selectedRunId)
  }, [selectedRunId])

  const loadInsight = async () => {
    setLoading(true)
    try {
      const response = await insightsApi.get(id!)
      if (response.success) {
        setInsight(response.insight)
        // Load block states from latest run
        if (response.insight.latest_run?.block_outputs) {
          const states: Record<string, BlockExecutionState> = {}
          for (const [blockId, output] of Object.entries(response.insight.latest_run.block_outputs)) {
            states[blockId] = {
              status: output.status === 'error' ? 'error' : 'completed',
              output: output.output,
              error: output.error_message,
              duration_ms: output.duration_ms,
              sql_executed: output.sql_executed,
            }
          }
          setBlockStates(states)
          setSelectedRunId(response.insight.latest_run.id)
        }
      }
    } catch (err) {
      console.error('Failed to load insight:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadRun = async (runId: string) => {
    try {
      const response = await insightsApi.getRun(id!, runId)
      if (response.success && response.run.block_outputs) {
        const states: Record<string, BlockExecutionState> = {}
        for (const [blockId, output] of Object.entries(response.run.block_outputs)) {
          states[blockId] = {
            status: output.status === 'error' ? 'error' : 'completed',
            output: output.output,
            error: output.error_message,
            duration_ms: output.duration_ms,
            sql_executed: output.sql_executed,
          }
        }
        setBlockStates(states)
      }
    } catch (err) {
      console.error('Failed to load run:', err)
    }
  }

  const handleParamChange = (params: Record<string, string>) => {
    setParamValues(params)
  }

  const hasRun = !!insight?.latest_run || Object.keys(blockStates).length > 0

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-sage-600" />
      </div>
    )
  }

  if (!insight) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-gray-500">Insight not found</p>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-white flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(getPath('/insights'))}
            className="p-1.5 rounded-lg hover:bg-gray-100"
          >
            <ArrowLeft className="w-4 h-4 text-gray-500" />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-gray-900">{insight.title}</h1>
            <div className="flex items-center gap-3">
              {insight.description && (
                <p className="text-sm text-gray-500">{insight.description}</p>
              )}
              {insight.last_run_at && (
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Last run: {new Date(insight.last_run_at).toLocaleString()}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadInsight}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </button>
            <button
              onClick={() => navigate(getPath(`/insights/${insight.id}/edit`))}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-sage-600 text-white hover:bg-sage-700"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit
            </button>
            <button
              onClick={() => setShowHistory(!showHistory)}
              className={`p-1.5 rounded-lg ${showHistory ? 'bg-sage-100 text-sage-700' : 'text-gray-400 hover:bg-gray-100'}`}
            >
              <Clock className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 overflow-y-auto">
          {hasRun ? (
            <PublishedLayout
              blocks={insight.blocks || []}
              blockStates={blockStates}
              paramValues={paramValues}
              onParamChange={handleParamChange}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <PlayCircle className="w-12 h-12 text-gray-300 mb-3" />
              <h3 className="text-lg font-semibold text-gray-600 mb-1">Not run yet</h3>
              <p className="text-sm text-gray-400 mb-4">
                This insight hasn't been executed. Open the editor to run it.
              </p>
              <button
                onClick={() => navigate(getPath(`/insights/${insight.id}/edit`))}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-sage-600 text-white hover:bg-sage-700"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Open Editor
              </button>
            </div>
          )}
        </div>

        {showHistory && (
          <div className="w-64 border-l border-gray-200 bg-gray-50 overflow-y-auto p-3 flex-shrink-0">
            <RunHistory
              insightId={insight.id}
              selectedRunId={selectedRunId}
              onSelectRun={setSelectedRunId}
            />
          </div>
        )}
      </div>
    </div>
  )
}
