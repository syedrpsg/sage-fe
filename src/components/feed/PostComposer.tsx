import { useState } from 'react'
import { Send } from 'lucide-react'
import { useFeedStore } from '../../store/feedStore'

export default function PostComposer() {
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { selectedFunction, createPost } = useFeedStore()

  const handleSubmit = async () => {
    if (!content.trim() || !selectedFunction || submitting) return
    setSubmitting(true)
    const ok = await createPost(content.trim(), selectedFunction)
    if (ok) setContent('')
    setSubmitting(false)
  }

  if (!selectedFunction) return null

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Share an update, insight, or observation..."
        rows={2}
        className="w-full text-sm border-0 resize-none focus:outline-none placeholder:text-gray-400"
      />
      <div className="flex justify-end mt-2">
        <button
          onClick={handleSubmit}
          disabled={!content.trim() || submitting}
          className="btn btn-primary flex items-center gap-1.5 text-xs px-3 py-1.5 disabled:opacity-40"
        >
          <Send className="w-3.5 h-3.5" />
          Post
        </button>
      </div>
    </div>
  )
}
