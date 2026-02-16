import { useState, useEffect } from 'react'
import { Send, Pencil, Trash2 } from 'lucide-react'
import { socialApi } from '../../api/social'
import { useAuthStore } from '../../store/authStore'
import type { Comment } from '../../types/insight'

interface Props {
  targetType: string
  targetId: string
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function CommentThread({ targetType, targetId }: Props) {
  const [comments, setComments] = useState<Comment[]>([])
  const [input, setInput] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editText, setEditText] = useState('')
  const userId = useAuthStore((s) => s.user?.id)

  useEffect(() => {
    socialApi.getComments(targetType, targetId).then((res) => {
      if (res.success) setComments(res.comments)
    })
  }, [targetType, targetId])

  const handleSubmit = async () => {
    if (!input.trim() || submitting) return
    setSubmitting(true)
    try {
      const res = await socialApi.addComment({ target_type: targetType, target_id: targetId, content: input.trim() })
      if (res.success) {
        setComments((c) => [...c, res.comment])
        setInput('')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = async (id: string) => {
    if (!editText.trim()) return
    const res = await socialApi.editComment(id, { content: editText.trim() })
    if (res.success) {
      setComments((c) => c.map((cm) => cm.id === id ? { ...cm, content: editText.trim() } : cm))
      setEditingId(null)
    }
  }

  const handleDelete = async (id: string) => {
    const res = await socialApi.deleteComment(id)
    if (res.success) setComments((c) => c.filter((cm) => cm.id !== id))
  }

  return (
    <div className="space-y-3">
      {comments.map((c) => (
        <div key={c.id} className="flex gap-2">
          <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
            <span className="text-[10px] font-medium text-gray-600">{c.user_name?.[0]?.toUpperCase() || '?'}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-gray-900">{c.user_name}</span>
              <span className="text-[10px] text-gray-400">{timeAgo(c.created_at)}</span>
              {c.user_id === userId && (
                <div className="flex items-center gap-1 ml-auto">
                  <button onClick={() => { setEditingId(c.id); setEditText(c.content) }} className="p-0.5 text-gray-400 hover:text-gray-600">
                    <Pencil className="w-3 h-3" />
                  </button>
                  <button onClick={() => handleDelete(c.id)} className="p-0.5 text-gray-400 hover:text-red-500">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
            {editingId === c.id ? (
              <div className="flex gap-1 mt-1">
                <input value={editText} onChange={(e) => setEditText(e.target.value)}
                  className="flex-1 text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-sage-500"
                  onKeyDown={(e) => e.key === 'Enter' && handleEdit(c.id)} />
                <button onClick={() => handleEdit(c.id)} className="text-xs text-sage-600 hover:text-sage-700">Save</button>
                <button onClick={() => setEditingId(null)} className="text-xs text-gray-400">Cancel</button>
              </div>
            ) : (
              <p className="text-xs text-gray-700 mt-0.5">{c.content}</p>
            )}
          </div>
        </div>
      ))}

      <div className="flex gap-2 pt-2 border-t border-gray-100">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder="Add a comment..."
          className="flex-1 text-xs border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-sage-500"
        />
        <button onClick={handleSubmit} disabled={!input.trim() || submitting}
          className="p-1.5 text-sage-600 hover:bg-sage-50 rounded-lg disabled:opacity-40">
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
