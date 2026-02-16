import { useState, useRef, useEffect } from 'react'
import { MoreHorizontal, Edit2, Trash2 } from 'lucide-react'
import RoleBadge from '../shared/RoleBadge'
import type { User } from '../../types/auth'

interface UserCardProps {
  user: User
  onEdit: (user: User) => void
  onDelete: (user: User) => void
}

export default function UserCard({ user, onEdit, onDelete }: UserCardProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const initials = user.name?.[0]?.toUpperCase() || user.phone?.[3] || 'U'

  const avatarBg =
    user.role === 'super_admin' || user.role === 'admin'
      ? 'bg-amber-100 text-amber-700'
      : 'bg-sage-600 text-white'

  return (
    <div className="border border-gray-200 rounded-xl p-4 flex items-center gap-4 hover:shadow-sm transition-shadow">
      {/* Avatar */}
      <div
        className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${avatarBg}`}
      >
        <span className="font-semibold">{initials}</span>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="font-medium text-gray-900 truncate">
            {user.name || '-'}
          </span>
          <RoleBadge role={user.role} />
          {!user.is_active && (
            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
              Inactive
            </span>
          )}
        </div>
        <p className="text-sm text-gray-500 truncate">{user.email || user.phone}</p>
        {user.permission_tags && user.permission_tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {user.permission_tags.map((tag) => (
              <span key={tag} className="px-1.5 py-0.5 rounded text-[11px] font-medium bg-gray-100 text-gray-600">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Action menu */}
      <div ref={menuRef} className="relative flex-shrink-0">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <MoreHorizontal className="w-5 h-5 text-gray-400" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-full mt-1 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10 w-36">
            <button
              onClick={() => {
                setMenuOpen(false)
                onEdit(user)
              }}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              <Edit2 className="w-4 h-4" />
              Edit
            </button>
            <button
              onClick={() => {
                setMenuOpen(false)
                onDelete(user)
              }}
              className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
