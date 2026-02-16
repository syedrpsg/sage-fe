import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, Loader2, Lightbulb, Check } from 'lucide-react'
import { getPath } from '../../App'
import { insightsApi } from '../../api/insights'
import type { InsightBlock } from '../../types/insight'

interface ExtractedData {
  suggested_title: string
  suggested_description: string
  extracted_blocks: Partial<InsightBlock>[]
  detected_parameters: { name: string; type: string; preset: string; detected_value?: string }[]
  source_conversation_id: string
}

interface PromotionDialogProps {
  isOpen: boolean
  onClose: () => void
  data: ExtractedData | null
  loading: boolean
}

export default function PromotionDialog({ isOpen, onClose, data, loading }: PromotionDialogProps) {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [selectedBlocks, setSelectedBlocks] = useState<Set<number>>(new Set())
  const [creating, setCreating] = useState(false)

  // Initialize/reset when data changes or dialog opens
  useEffect(() => {
    if (data && isOpen) {
      setTitle(data.suggested_title || '')
      setDescription(data.suggested_description || '')
      setSelectedBlocks(new Set(data.extracted_blocks.map((_, i) => i)))
    }
  }, [data, isOpen])

  // Reset state on close
  useEffect(() => {
    if (!isOpen) {
      setTitle('')
      setDescription('')
      setSelectedBlocks(new Set())
      setCreating(false)
    }
  }, [isOpen])

  if (!isOpen) return null

  const toggleBlock = (index: number) => {
    const next = new Set(selectedBlocks)
    if (next.has(index)) next.delete(index)
    else next.add(index)
    setSelectedBlocks(next)
  }

  const handleCreate = async () => {
    if (!data) return
    setCreating(true)

    try {
      const blocks = data.extracted_blocks
        .filter((_, i) => selectedBlocks.has(i))
        .map((b, i) => ({ ...b, position: i }))

      const response = await insightsApi.create({
        title: title || 'Untitled Insight',
        description,
        blocks,
        source_conversation_id: data.source_conversation_id,
      })

      if (response.success) {
        onClose()
        navigate(getPath(`/insights/${response.insight.id}/edit`))
      }
    } catch (err) {
      console.error('Failed to create insight:', err)
    } finally {
      setCreating(false)
    }
  }

  const blockTypeLabel: Record<string, string> = {
    text: 'Text',
    sql: 'SQL Query',
    parameter: 'Parameter',
  }

  const blockTypeColor: Record<string, string> = {
    text: 'bg-gray-100 text-gray-600',
    sql: 'bg-blue-100 text-blue-600',
    parameter: 'bg-amber-100 text-amber-600',
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sage-50 rounded-xl flex items-center justify-center">
              <Lightbulb className="w-5 h-5 text-sage-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Save as Insight</h2>
              <p className="text-xs text-gray-500">Create a reusable insight from this conversation</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-sage-600 mb-3" />
              <p className="text-sm text-gray-500">Extracting insights from conversation...</p>
            </div>
          ) : data ? (
            <>
              {/* Title & Description */}
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-sage-300"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Description</label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-sage-300"
                  />
                </div>
              </div>

              {/* Detected Parameters */}
              {data.detected_parameters.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Detected Parameters
                  </h3>
                  <div className="space-y-1">
                    {data.detected_parameters.map((param, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs bg-amber-50 border border-amber-200 rounded-md px-3 py-2">
                        <span className="font-mono text-amber-700">{'{{'}{param.name}{'}}'}</span>
                        <span className="text-gray-400">=</span>
                        <span className="text-gray-600">{param.detected_value}</span>
                        <span className="text-gray-400 ml-auto">Preset: {param.preset}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Extracted Blocks */}
              <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Extracted Blocks ({selectedBlocks.size}/{data.extracted_blocks.length} selected)
                </h3>
                <div className="space-y-2">
                  {data.extracted_blocks.map((block, i) => (
                    <div
                      key={i}
                      className={`flex items-start gap-3 border rounded-lg p-3 transition-colors ${
                        selectedBlocks.has(i) ? 'border-sage-200 bg-sage-50/30' : 'border-gray-200 opacity-50'
                      }`}
                    >
                      <button
                        onClick={() => toggleBlock(i)}
                        className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 ${
                          selectedBlocks.has(i) ? 'bg-sage-600 border-sage-600' : 'border-gray-300'
                        }`}
                      >
                        {selectedBlocks.has(i) && <Check className="w-3 h-3 text-white" />}
                      </button>

                      <div className="flex-1 min-w-0">
                        <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-medium mb-1 ${
                          blockTypeColor[block.type || ''] || 'bg-gray-100 text-gray-600'
                        }`}>
                          {blockTypeLabel[block.type || ''] || block.type}
                        </span>
                        <p className="text-xs text-gray-600 line-clamp-3 font-mono">
                          {block.content?.slice(0, 200)}
                          {(block.content?.length || 0) > 200 && '...'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : null}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200">
          <button onClick={onClose} className="btn btn-secondary">
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={creating || !data || selectedBlocks.size === 0}
            className="btn btn-primary flex items-center gap-2"
          >
            {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lightbulb className="w-4 h-4" />}
            Create Insight
          </button>
        </div>
      </div>
    </div>
  )
}
