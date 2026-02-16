import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { MoreVertical, Edit3, Trash2, Copy, Clock, Play, Tag } from 'lucide-react'
import { getPath } from '../../App'
import type { Insight } from '../../types/insight'

interface InsightCardProps {
  insight: Insight
  onDelete: (id: string) => void
  onDuplicate: (id: string) => void
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  return new Date(dateStr).toLocaleDateString()
}

export default function InsightCard({ insight, onDelete, onDuplicate }: InsightCardProps) {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    if (menuOpen) document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [menuOpen])

  const statusColor = {
    draft: 'bg-gray-400',
    published: 'bg-green-500',
  }[insight.status] || 'bg-gray-400'

  const runStatusColor = {
    completed: 'text-green-600',
    failed: 'text-red-500',
    running: 'text-blue-500',
  }[insight.last_run_status] || 'text-gray-400'

  return (
    <div
      className="border border-gray-200 rounded-xl bg-white p-4 hover:shadow-md transition-shadow cursor-pointer group"
      onClick={() => navigate(getPath(`/insights/${insight.id}/edit`))}
    >
      {/* Top row */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${statusColor}`} />
          <h3 className="text-sm font-semibold text-gray-900 line-clamp-1">{insight.title}</h3>
        </div>

        <div className="relative" ref={menuRef}>
          <button
            onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen) }}
            className="p-1 rounded hover:bg-gray-100 opacity-0 group-hover:opacity-100"
          >
            <MoreVertical className="w-4 h-4 text-gray-400" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-7 z-10 bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[140px]">
              <button
                onClick={(e) => { e.stopPropagation(); navigate(getPath(`/insights/${insight.id}/edit`)); setMenuOpen(false) }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-gray-50 text-gray-700"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); onDuplicate(insight.id); setMenuOpen(false) }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-gray-50 text-gray-700"
              >
                <Copy className="w-3.5 h-3.5" /> Duplicate
              </button>
              <hr className="my-1 border-gray-100" />
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(insight.id); setMenuOpen(false) }}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-red-50 text-red-600"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      {insight.description && (
        <p className="text-xs text-gray-500 line-clamp-2 mb-3">{insight.description}</p>
      )}

      {/* Tags */}
      {insight.permission_tags.length > 0 && (
        <div className="flex items-center gap-1 mb-3 flex-wrap">
          <Tag className="w-3 h-3 text-gray-300" />
          {insight.permission_tags.slice(0, 3).map((tag) => (
            <span key={tag} className="px-1.5 py-0.5 bg-gray-100 rounded text-[10px] text-gray-500">
              {tag}
            </span>
          ))}
          {insight.permission_tags.length > 3 && (
            <span className="text-[10px] text-gray-400">+{insight.permission_tags.length - 3}</span>
          )}
        </div>
      )}

      {/* Bottom row */}
      <div className="flex items-center justify-between text-[11px] text-gray-400">
        <div className="flex items-center gap-3">
          {/* Schedule badge */}
          {insight.cron_expression && (
            <span className="flex items-center gap-1 px-1.5 py-0.5 bg-blue-50 rounded text-blue-600 text-[10px] font-medium">
              <Clock className="w-3 h-3" />
              {insight.cron_preset || 'Scheduled'}
            </span>
          )}
          {/* Last run */}
          {insight.last_run_at && (
            <span className={`flex items-center gap-1 ${runStatusColor}`}>
              <Play className="w-3 h-3" />
              {timeAgo(insight.last_run_at)}
            </span>
          )}
        </div>

        <span>Updated {insight.updated_at ? timeAgo(insight.updated_at) : 'never'}</span>
      </div>
    </div>
  )
}
