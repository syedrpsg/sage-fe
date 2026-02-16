import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, Loader2, Share2 } from 'lucide-react'
import { getPath } from '../../App'
import { feedApi } from '../../api/feed'
import { useFeedStore } from '../../store/feedStore'
import type { ContextScope } from '../../types/insight'

interface ShareToFeedDialogProps {
  isOpen: boolean
  onClose: () => void
  conversationId: string | null
  preview: { summary: string; detected_function: string } | null
  loading: boolean
}

export default function ShareToFeedDialog({ isOpen, onClose, conversationId, preview, loading }: ShareToFeedDialogProps) {
  const navigate = useNavigate()
  const { functions, functionsLoaded, loadFunctions, addPostToFeed } = useFeedStore()
  const [summary, setSummary] = useState('')
  const [functionId, setFunctionId] = useState('')
  const [contextScope, setContextScope] = useState<ContextScope>('BOTH')
  const [sharing, setSharing] = useState(false)
  const [shared, setShared] = useState(false)

  // Load functions if not loaded
  useEffect(() => {
    if (isOpen && !functionsLoaded) loadFunctions()
  }, [isOpen, functionsLoaded])

  // Init from preview data
  useEffect(() => {
    if (preview && isOpen) {
      setSummary(preview.summary)
      // Match detected_function name to a function ID
      if (preview.detected_function && functions.length > 0) {
        const match = functions.find(
          (f) => f.short_name?.toLowerCase() === preview.detected_function.toLowerCase()
            || f.name.toLowerCase().includes(preview.detected_function.toLowerCase())
        )
        if (match) setFunctionId(match.id)
      }
    }
  }, [preview, isOpen, functions])

  // Reset on close
  useEffect(() => {
    if (!isOpen) {
      setSummary('')
      setFunctionId('')
      setContextScope('BOTH')
      setSharing(false)
      setShared(false)
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleShare = async () => {
    if (!conversationId || !functionId || sharing) return
    setSharing(true)
    try {
      const res = await feedApi.shareFromChat({
        conversation_id: conversationId,
        function_id: functionId,
        context_scope: contextScope,
        user_summary: summary,
      })
      if (res.success) {
        addPostToFeed(res.post)
        setShared(true)
      }
    } catch (err) {
      console.error('Failed to share to feed:', err)
    } finally {
      setSharing(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sage-50 rounded-xl flex items-center justify-center">
              <Share2 className="w-5 h-5 text-sage-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Share to Feed</h2>
              <p className="text-xs text-gray-500">Share this analysis with your team</p>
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
              <p className="text-sm text-gray-500">Generating summary from conversation...</p>
            </div>
          ) : shared ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mb-3">
                <Share2 className="w-6 h-6 text-green-600" />
              </div>
              <p className="text-sm font-medium text-gray-900 mb-1">Shared successfully!</p>
              <p className="text-xs text-gray-500 mb-4">Your analysis is now visible in the Insights feed.</p>
              <button
                onClick={() => { onClose(); navigate(getPath('/insights')) }}
                className="text-xs text-sage-600 hover:text-sage-700 font-medium"
              >
                View in Feed &rarr;
              </button>
            </div>
          ) : preview ? (
            <>
              {/* Summary textarea */}
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">Summary</label>
                <textarea
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  rows={8}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-sage-300 resize-none"
                  placeholder="Edit the AI-generated summary..."
                />
                <p className="text-[10px] text-gray-400 mt-1">Markdown supported. Edit freely before sharing.</p>
              </div>

              {/* Function + Context selectors */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Function</label>
                  <select
                    value={functionId}
                    onChange={(e) => setFunctionId(e.target.value)}
                    className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-sage-300"
                  >
                    <option value="">Select function...</option>
                    {functions.map((f) => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">Context</label>
                  <select
                    value={contextScope}
                    onChange={(e) => setContextScope(e.target.value as ContextScope)}
                    className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 outline-none focus:border-sage-300"
                  >
                    <option value="BOTH">Both Platforms</option>
                    <option value="JIFFY">Jiffy Only</option>
                    <option value="NB">Nature's Basket Only</option>
                  </select>
                </div>
              </div>
            </>
          ) : null}
        </div>

        {/* Footer */}
        {!shared && (
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200">
            <button onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button
              onClick={handleShare}
              disabled={sharing || !summary.trim() || !functionId}
              className="btn btn-primary flex items-center gap-2"
            >
              {sharing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4" />}
              Share to Feed
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
