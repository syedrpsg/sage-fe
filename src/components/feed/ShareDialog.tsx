import { useState } from 'react'
import { X, Share2 } from 'lucide-react'
import { useFeedStore } from '../../store/feedStore'
import type { Post } from '../../types/insight'

interface Props {
  post: Post
  onClose: () => void
}

export default function ShareDialog({ post, onClose }: Props) {
  const { functions, crossPost } = useFeedStore()
  const [selected, setSelected] = useState<string[]>([])
  const [annotation, setAnnotation] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const availableFunctions = functions.filter((f) => f.id !== post.function_id)

  const toggle = (id: string) => {
    setSelected((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id])
  }

  const handleSubmit = async () => {
    if (selected.length === 0 || submitting) return
    setSubmitting(true)
    await crossPost(post.id, selected, annotation)
    setSubmitting(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-900">Share to other functions</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        <div className="space-y-2 mb-4">
          {availableFunctions.map((fn) => (
            <label key={fn.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 cursor-pointer">
              <input
                type="checkbox"
                checked={selected.includes(fn.id)}
                onChange={() => toggle(fn.id)}
                className="rounded border-gray-300 text-sage-600 focus:ring-sage-500"
              />
              <span className="text-sm text-gray-700">{fn.name}</span>
            </label>
          ))}
        </div>

        <textarea
          value={annotation}
          onChange={(e) => setAnnotation(e.target.value)}
          placeholder="Add a note (optional)..."
          rows={2}
          className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-sage-500 mb-4"
        />

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button
            onClick={handleSubmit}
            disabled={selected.length === 0 || submitting}
            className="btn btn-primary flex items-center gap-1.5 text-xs px-3 py-1.5 disabled:opacity-40"
          >
            <Share2 className="w-3.5 h-3.5" />
            Share
          </button>
        </div>
      </div>
    </div>
  )
}
