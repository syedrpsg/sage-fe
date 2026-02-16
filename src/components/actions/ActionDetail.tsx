import { useState, useEffect } from 'react'
import { ArrowLeft, Clock, User, AlertCircle } from 'lucide-react'
import { actionsApi } from '../../api/actions'
import { useActionStore } from '../../store/actionStore'
import CommentThread from '../feed/CommentThread'
import type { ActionItem, ActionStatus } from '../../types/insight'

const STATUS_OPTIONS: { value: ActionStatus; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'acknowledged', label: 'Acknowledged' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'wont_fix', label: "Won't Fix" },
]

const STATUS_COLORS: Record<string, string> = {
  open: 'bg-blue-50 text-blue-700',
  acknowledged: 'bg-yellow-50 text-yellow-700',
  in_progress: 'bg-purple-50 text-purple-700',
  resolved: 'bg-green-50 text-green-700',
  wont_fix: 'bg-gray-100 text-gray-500',
}

interface Props {
  actionId: string
  onBack: () => void
}

export default function ActionDetailView({ actionId, onBack }: Props) {
  const [action, setAction] = useState<ActionItem | null>(null)
  const [loading, setLoading] = useState(true)
  const { updateAction } = useActionStore()

  useEffect(() => {
    actionsApi.get(actionId).then((res) => {
      if (res.success) setAction(res.action)
      setLoading(false)
    })
  }, [actionId])

  const handleStatusChange = async (status: ActionStatus) => {
    if (!action) return
    await updateAction(actionId, { status })
    setAction((a) => a ? { ...a, status } : null)
  }

  if (loading) return <div className="flex items-center justify-center h-40 text-gray-400">Loading...</div>
  if (!action) return <div className="text-sm text-gray-500 text-center py-8">Action not found</div>

  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 mb-4">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to actions
      </button>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-gray-900">{action.title}</h2>
            {action.description && <p className="text-sm text-gray-600 mt-1">{action.description}</p>}
          </div>
          <select
            value={action.status}
            onChange={(e) => handleStatusChange(e.target.value as ActionStatus)}
            className={`text-xs font-medium px-2 py-1 rounded-lg border-0 cursor-pointer ${STATUS_COLORS[action.status]}`}
          >
            {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4 text-xs text-gray-500 mb-6">
          <div className="flex items-center gap-1"><User className="w-3 h-3" /> Created by: {action.creator_name}</div>
          <div className="flex items-center gap-1"><User className="w-3 h-3" /> Assigned to: {action.assignee_name || 'Unassigned'}</div>
          <div className="flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Priority: {action.priority}</div>
          {action.due_date && (
            <div className="flex items-center gap-1"><Clock className="w-3 h-3" /> Due: {new Date(action.due_date).toLocaleDateString()}</div>
          )}
        </div>

        <div className="border-t border-gray-100 pt-4">
          <h3 className="text-xs font-semibold text-gray-700 mb-3">Activity</h3>
          <CommentThread targetType="action_item" targetId={actionId} />
        </div>
      </div>
    </div>
  )
}
