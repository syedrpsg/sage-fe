import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Save, Play, Loader2, CheckCircle, Clock, Settings2, Globe, Lock } from 'lucide-react'
import { getPath } from '../App'
import { useInsightEditorStore } from '../store/insightEditorStore'
import { apiClient } from '../api/client'
import BlockCanvas from '../components/insights/BlockCanvas'
import RunHistory from '../components/insights/RunHistory'
import ScheduleConfig from '../components/insights/ScheduleConfig'

export default function InsightEditor() {
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const {
    insight, blocks, isDirty, isLoading, isSaving, isRunning,
    blockStates,
    loadInsight, initNewInsight, setTitle, setDescription,
    addBlock, updateBlock, removeBlock, moveBlock, runBlock, runAll,
    saveInsight, reset,
  } = useInsightEditorStore()

  const [showHistory, setShowHistory] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [publishing, setPublishing] = useState(false)

  const isNew = !id
  const isPublished = insight?.status === 'published'

  useEffect(() => {
    if (isNew) {
      initNewInsight()
    } else if (id) {
      loadInsight(id)
    }
    return () => reset()
  }, [id])

  const handleSave = async () => {
    const savedId = await saveInsight()
    if (savedId && isNew) {
      navigate(getPath(`/insights/${savedId}/edit`), { replace: true })
    }
  }

  const handlePublishToggle = async () => {
    if (!insight?.id) return
    setPublishing(true)
    try {
      const endpoint = isPublished ? 'unpublish' : 'publish'
      const response = await apiClient.post(`/insights/${insight.id}/${endpoint}`)
      if (response.data.success) {
        await loadInsight(insight.id)
      }
    } catch (err) {
      console.error('Publish toggle failed:', err)
    } finally {
      setPublishing(false)
    }
  }

  const handleScheduleUpdate = async (cron: string, preset: string) => {
    if (!insight?.id) return
    try {
      await apiClient.put(`/insights/${insight.id}/schedule`, {
        cron_expression: cron,
        cron_preset: preset,
      })
    } catch (err) {
      console.error('Schedule update failed:', err)
    }
  }

  const handleRunAll = async () => {
    if (isNew && isDirty) {
      const savedId = await saveInsight()
      if (!savedId) return
      if (isNew) {
        navigate(getPath(`/insights/${savedId}/edit`), { replace: true })
      }
    }
    await runAll()
  }

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-sage-600" />
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-white flex-shrink-0">
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={() => navigate(getPath('/insights'))}
            className="p-1.5 rounded-lg hover:bg-gray-100"
          >
            <ArrowLeft className="w-4 h-4 text-gray-500" />
          </button>
          <input
            type="text"
            value={insight?.title || ''}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Insight title..."
            className="flex-1 text-lg font-bold text-gray-900 bg-transparent border-0 outline-none placeholder:text-gray-300"
          />
          <div className="flex items-center gap-2">
            {isDirty && (
              <span className="text-xs text-amber-500">Unsaved changes</span>
            )}
            {!isDirty && insight?.id && (
              <span className="flex items-center gap-1 text-xs text-green-600">
                <CheckCircle className="w-3 h-3" /> Saved
              </span>
            )}

            <button
              onClick={handleSave}
              disabled={isSaving || (!isDirty && !isNew)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-40"
            >
              {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Save
            </button>

            <button
              onClick={handleRunAll}
              disabled={isRunning || blocks.length === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-sage-600 text-white hover:bg-sage-700 disabled:opacity-40"
            >
              {isRunning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
              Run All
            </button>

            {/* Publish toggle */}
            {insight?.id && (
              <button
                onClick={handlePublishToggle}
                disabled={publishing}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${
                  isPublished
                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                title={isPublished ? 'Unpublish' : 'Publish'}
              >
                {publishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> :
                  isPublished ? <Globe className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                {isPublished ? 'Published' : 'Publish'}
              </button>
            )}

            {insight?.id && (
              <button
                onClick={() => { setShowSettings(!showSettings); setShowHistory(false) }}
                className={`p-1.5 rounded-lg ${showSettings ? 'bg-sage-100 text-sage-700' : 'text-gray-400 hover:bg-gray-100'}`}
                title="Settings"
              >
                <Settings2 className="w-4 h-4" />
              </button>
            )}

            {insight?.id && (
              <button
                onClick={() => { setShowHistory(!showHistory); setShowSettings(false) }}
                className={`p-1.5 rounded-lg ${showHistory ? 'bg-sage-100 text-sage-700' : 'text-gray-400 hover:bg-gray-100'}`}
                title="Run history"
              >
                <Clock className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Description */}
        <input
          type="text"
          value={insight?.description || ''}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add a description..."
          className="w-full text-sm text-gray-500 bg-transparent border-0 outline-none placeholder:text-gray-300"
        />
      </div>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Canvas */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-3xl mx-auto">
            <BlockCanvas
              blocks={blocks}
              blockStates={blockStates}
              onAddBlock={addBlock}
              onUpdateBlock={updateBlock}
              onRemoveBlock={removeBlock}
              onRunBlock={runBlock}
              onMoveBlock={moveBlock}
            />
          </div>
        </div>

        {/* Settings sidebar */}
        {showSettings && insight?.id && (
          <div className="w-72 border-l border-gray-200 bg-gray-50 overflow-y-auto p-4 flex-shrink-0 space-y-6">
            <ScheduleConfig
              cronExpression={insight.cron_expression || ''}
              cronPreset={insight.cron_preset || ''}
              onUpdate={handleScheduleUpdate}
            />
          </div>
        )}

        {/* Run History sidebar */}
        {showHistory && insight?.id && (
          <div className="w-64 border-l border-gray-200 bg-gray-50 overflow-y-auto p-3 flex-shrink-0">
            <RunHistory insightId={insight.id} />
          </div>
        )}
      </div>
    </div>
  )
}
