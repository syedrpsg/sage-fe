import { Clock, User, AlertCircle } from 'lucide-react'
import type { ActionItem } from '../../types/insight'

const STATUS_COLORS: Record<string, string> = {
  open: 'bg-blue-50 text-blue-700',
  acknowledged: 'bg-yellow-50 text-yellow-700',
  in_progress: 'bg-purple-50 text-purple-700',
  resolved: 'bg-green-50 text-green-700',
  wont_fix: 'bg-gray-100 text-gray-500',
}

const PRIORITY_COLORS: Record<string, string> = {
  low: 'text-gray-400',
  medium: 'text-yellow-500',
  high: 'text-orange-500',
  critical: 'text-red-500',
}

interface Props {
  action: ActionItem
  onClick: (action: ActionItem) => void
}

export default function ActionCard({ action, onClick }: Props) {
  const isOverdue = action.due_date && new Date(action.due_date) < new Date() && !['resolved', 'wont_fix'].includes(action.status)

  return (
    <div
      onClick={() => onClick(action)}
      className="bg-white rounded-xl border border-gray-200 p-4 cursor-pointer hover:border-sage-200 hover:shadow-sm transition-all"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className={`w-4 h-4 mt-0.5 flex-shrink-0 ${PRIORITY_COLORS[action.priority]}`} />
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-gray-900 truncate">{action.title}</h3>
          {action.description && (
            <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{action.description}</p>
          )}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${STATUS_COLORS[action.status]}`}>
              {action.status.replace('_', ' ')}
            </span>
            {action.assignee_name && (
              <span className="flex items-center gap-1 text-[10px] text-gray-400">
                <User className="w-3 h-3" /> {action.assignee_name}
              </span>
            )}
            {action.due_date && (
              <span className={`flex items-center gap-1 text-[10px] ${isOverdue ? 'text-red-500' : 'text-gray-400'}`}>
                <Clock className="w-3 h-3" /> {new Date(action.due_date).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
