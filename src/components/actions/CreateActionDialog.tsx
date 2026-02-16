import { useState, useEffect } from 'react'
import { X, Loader2 } from 'lucide-react'
import { useActionStore } from '../../store/actionStore'
import { useFeedStore } from '../../store/feedStore'
import { actionsApi } from '../../api/actions'
import { profileApi } from '../../api/profile'
import type { SimpleUser } from '../../api/profile'
import type { ActionPriority } from '../../types/insight'

interface Props {
  onClose: () => void
  sourceType?: string
  sourceId?: string
  sourceContent?: string
}

export default function CreateActionDialog({ onClose, sourceType, sourceId, sourceContent }: Props) {
  const { createAction } = useActionStore()
  const { selectedFunction, functions } = useFeedStore()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<ActionPriority>('medium')
  const [dueDate, setDueDate] = useState('')
  const [assignedTo, setAssignedTo] = useState('')
  const [functionId, setFunctionId] = useState(selectedFunction || '')
  const [submitting, setSubmitting] = useState(false)
  const [extracting, setExtracting] = useState(false)
  const [users, setUsers] = useState<SimpleUser[]>([])

  // Load users for assignee dropdown
  useEffect(() => {
    profileApi.listUsersSimple().then((res) => {
      if (res.success) setUsers(res.users)
    }).catch(() => {})
  }, [])

  // AI pre-fill from source content
  useEffect(() => {
    if (sourceContent && sourceId) {
      setExtracting(true)
      actionsApi.extractFromPost({ post_id: sourceId, content: sourceContent }).then((res) => {
        if (res.success && res.suggestion) {
          setTitle(res.suggestion.title)
          setDescription(res.suggestion.description)
          setPriority(res.suggestion.priority)
          // Set due date from suggested_due_days
          const due = new Date()
          due.setDate(due.getDate() + (res.suggestion.suggested_due_days || 14))
          setDueDate(due.toISOString().split('T')[0])
        }
      }).catch(() => {}).finally(() => setExtracting(false))
    }
  }, [sourceContent, sourceId])

  const handleSubmit = async () => {
    if (!title.trim() || !functionId || submitting) return
    setSubmitting(true)
    await createAction({
      title: title.trim(),
      description: description.trim(),
      priority,
      due_date: dueDate || undefined,
      assigned_to: assignedTo || undefined,
      function_id: functionId,
      source_type: sourceType,
      source_id: sourceId,
    })
    setSubmitting(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-gray-900">Create Action Item</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-4 h-4 text-gray-400" /></button>
        </div>

        {extracting ? (
          <div className="flex flex-col items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-sage-600 mb-2" />
            <p className="text-xs text-gray-500">Extracting action from post...</p>
          </div>
        ) : (
          <div className="space-y-3">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Action title..."
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-sage-500" />
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description (optional)..." rows={2}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-sage-500" />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-gray-500 mb-1 block">Priority</label>
                <select value={priority} onChange={(e) => setPriority(e.target.value as ActionPriority)}
                  className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] text-gray-500 mb-1 block">Due date</label>
                <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}
                  className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5" />
              </div>
            </div>
            <div>
              <label className="text-[10px] text-gray-500 mb-1 block">Assign to</label>
              <select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5">
                <option value="">Unassigned</option>
                {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[10px] text-gray-500 mb-1 block">Function</label>
              <select value={functionId} onChange={(e) => setFunctionId(e.target.value)}
                className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5">
                <option value="">Select function...</option>
                {functions.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 mt-4">
          <button onClick={onClose} className="px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button onClick={handleSubmit} disabled={!title.trim() || !functionId || submitting || extracting}
            className="btn btn-primary text-xs px-3 py-1.5 disabled:opacity-40 flex items-center gap-1">
            {submitting && <Loader2 className="w-3 h-3 animate-spin" />}
            Create
          </button>
        </div>
      </div>
    </div>
  )
}
