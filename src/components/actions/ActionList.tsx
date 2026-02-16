import { useState } from 'react'
import { Plus, Filter, SortAsc, Loader2, ClipboardList } from 'lucide-react'
import { useActionStore } from '../../store/actionStore'
import type { ActionItem } from '../../types/insight'
import ActionCard from './ActionCard'
import CreateActionDialog from './CreateActionDialog'

const FILTER_TABS = [
  { value: 'all_open', label: 'Open' },
  { value: 'my', label: 'Created by me' },
  { value: 'assigned', label: 'Assigned to me' },
  { value: 'resolved', label: 'Resolved' },
] as const

interface Props {
  onActionClick: (action: ActionItem) => void
}

export default function ActionList({ onActionClick }: Props) {
  const { actions, filter, sortBy, isLoading, setFilter, setSort } = useActionStore()
  const [showCreate, setShowCreate] = useState(false)

  return (
    <div>
      {/* Filter tabs + sort + create */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-1">
          <Filter className="w-3.5 h-3.5 text-gray-400 mr-1" />
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === tab.value ? 'bg-sage-100 text-sage-700' : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <SortAsc className="w-3.5 h-3.5 text-gray-400" />
            <select value={sortBy} onChange={(e) => setSort(e.target.value as any)}
              className="text-xs text-gray-500 bg-transparent border-0 outline-none cursor-pointer">
              <option value="created_at">Newest</option>
              <option value="priority">Priority</option>
              <option value="due_date">Due Date</option>
            </select>
          </div>
          <button onClick={() => setShowCreate(true)} className="btn btn-primary flex items-center gap-1.5 text-xs px-3 py-1.5">
            <Plus className="w-3.5 h-3.5" /> Action
          </button>
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex items-center justify-center h-40">
          <Loader2 className="w-6 h-6 animate-spin text-sage-600" />
        </div>
      ) : actions.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-40 text-center">
          <ClipboardList className="w-10 h-10 text-gray-300 mb-2" />
          <p className="text-sm text-gray-500">No action items</p>
        </div>
      ) : (
        <div className="space-y-2">
          {actions.map((action) => (
            <ActionCard key={action.id} action={action} onClick={onActionClick} />
          ))}
        </div>
      )}

      {showCreate && <CreateActionDialog onClose={() => setShowCreate(false)} />}
    </div>
  )
}
