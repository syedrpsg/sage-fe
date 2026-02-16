import { useState, useEffect } from 'react'
import { Plus, Play, Loader2 } from 'lucide-react'
import { dailySummaryApi } from '../../api/dailySummary'
import type { DailySummaryConfig } from '../../api/dailySummary'
import { useFeedStore } from '../../store/feedStore'
import { insightsApi } from '../../api/insights'
import type { Insight } from '../../types/insight'

export default function DailySummariesTab() {
  const { functions, functionsLoaded, loadFunctions } = useFeedStore()
  const [configs, setConfigs] = useState<DailySummaryConfig[]>([])
  const [insights, setInsights] = useState<Insight[]>([])
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState<string | null>(null)

  // New config form
  const [showForm, setShowForm] = useState(false)
  const [newFunctionId, setNewFunctionId] = useState('')
  const [newTemplateId, setNewTemplateId] = useState('')
  const [newScheduleTime, setNewScheduleTime] = useState('07:00')
  const [newReviewMode, setNewReviewMode] = useState(true)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    if (!functionsLoaded) loadFunctions()
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [configRes, insightRes] = await Promise.all([
        dailySummaryApi.listConfigs(),
        insightsApi.list(),
      ])
      if (configRes.success) setConfigs(configRes.configs)
      if (insightRes.success) setInsights(insightRes.insights)
    } catch (err) {
      console.error('Failed to load daily summary data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async () => {
    if (!newFunctionId || creating) return
    setCreating(true)
    try {
      const res = await dailySummaryApi.createConfig({
        function_id: newFunctionId,
        template_insight_id: newTemplateId,
        schedule_time: newScheduleTime,
        review_mode: newReviewMode,
      })
      if (res.success && res.config) {
        setConfigs((prev) => [res.config, ...prev])
        setShowForm(false)
        setNewFunctionId('')
        setNewTemplateId('')
        setNewScheduleTime('07:00')
        setNewReviewMode(true)
      }
    } catch (err) {
      console.error('Failed to create config:', err)
    } finally {
      setCreating(false)
    }
  }

  const handleToggleActive = async (config: DailySummaryConfig) => {
    try {
      await dailySummaryApi.updateConfig(config.id, { is_active: !config.is_active })
      setConfigs((prev) =>
        prev.map((c) => (c.id === config.id ? { ...c, is_active: !c.is_active } : c))
      )
    } catch (err) {
      console.error('Failed to toggle config:', err)
    }
  }

  const handleRun = async (configId: string) => {
    setRunning(configId)
    try {
      const res = await dailySummaryApi.runConfig(configId)
      if (res.success) {
        alert('Daily summary generated successfully! Check the Insights feed.')
      }
    } catch (err) {
      console.error('Failed to run config:', err)
    } finally {
      setRunning(null)
    }
  }

  const getFunctionName = (id: string) => functions.find((f) => f.id === id)?.name || id
  const getInsightTitle = (id: string) => insights.find((i) => i.id === id)?.title || id

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-sage-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">Daily Summaries</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Configure automated daily briefings per function
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary text-xs flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" /> Add Config
        </button>
      </div>

      {/* New config form */}
      {showForm && (
        <div className="border border-gray-200 rounded-xl p-4 bg-gray-50 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-gray-500 mb-1 block">Function</label>
              <select
                value={newFunctionId}
                onChange={(e) => setNewFunctionId(e.target.value)}
                className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5"
              >
                <option value="">Select function...</option>
                {functions.map((f) => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] text-gray-500 mb-1 block">Template Report</label>
              <select
                value={newTemplateId}
                onChange={(e) => setNewTemplateId(e.target.value)}
                className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5"
              >
                <option value="">None (AI-only)</option>
                {insights.filter((i) => i.status === 'published').map((i) => (
                  <option key={i.id} value={i.id}>{i.title}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] text-gray-500 mb-1 block">Schedule Time (IST)</label>
              <input
                type="time"
                value={newScheduleTime}
                onChange={(e) => setNewScheduleTime(e.target.value)}
                className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5"
              />
            </div>
            <div className="flex items-center gap-2 pt-4">
              <input
                type="checkbox"
                id="review-mode"
                checked={newReviewMode}
                onChange={(e) => setNewReviewMode(e.target.checked)}
                className="rounded border-gray-300"
              />
              <label htmlFor="review-mode" className="text-xs text-gray-600">
                Review mode (drafts need approval)
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowForm(false)} className="text-xs text-gray-500 hover:text-gray-700 px-3 py-1.5">
              Cancel
            </button>
            <button
              onClick={handleCreate}
              disabled={!newFunctionId || creating}
              className="btn btn-primary text-xs px-3 py-1.5 disabled:opacity-40 flex items-center gap-1"
            >
              {creating && <Loader2 className="w-3 h-3 animate-spin" />}
              Create
            </button>
          </div>
        </div>
      )}

      {/* Existing configs */}
      {configs.length === 0 ? (
        <div className="text-center py-12 text-sm text-gray-500">
          No daily summaries configured yet. Click "Add Config" to get started.
        </div>
      ) : (
        <div className="space-y-3">
          {configs.map((config) => (
            <div
              key={config.id}
              className={`border rounded-xl p-4 transition-colors ${
                config.is_active ? 'border-gray-200 bg-white' : 'border-gray-100 bg-gray-50 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-900">
                      {getFunctionName(config.function_id)}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">
                      {config.schedule_time} IST
                    </span>
                    {config.review_mode && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-50 text-amber-600">
                        Review Mode
                      </span>
                    )}
                    {!config.is_active && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-50 text-red-500">
                        Disabled
                      </span>
                    )}
                  </div>
                  {config.template_insight_id && (
                    <p className="text-[10px] text-gray-400 mt-0.5">
                      Template: {getInsightTitle(config.template_insight_id)}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleRun(config.id)}
                    disabled={running === config.id}
                    className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-sage-600"
                    title="Run now"
                  >
                    {running === config.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={() => handleToggleActive(config)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-medium ${
                      config.is_active
                        ? 'bg-green-50 text-green-600 hover:bg-green-100'
                        : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    {config.is_active ? 'Active' : 'Disabled'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
