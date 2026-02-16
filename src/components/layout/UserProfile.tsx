import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, Settings, LogOut } from 'lucide-react'
import clsx from 'clsx'
import { useAuthStore } from '../../store/authStore'
import { getPath } from '../../App'
import RoleBadge from '../shared/RoleBadge'

interface UserProfileProps {
  collapsed: boolean
}

export default function UserProfile({ collapsed }: UserProfileProps) {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = () => {
    logout()
    navigate(getPath('/login'))
  }

  const initials = user?.name?.[0]?.toUpperCase() || user?.phone?.[3] || 'U'

  return (
    <div ref={ref} className="relative px-3 py-3 border-t border-gray-200">
      <button
        onClick={() => setOpen(!open)}
        className={clsx(
          'flex items-center gap-3 w-full rounded-lg hover:bg-gray-100 transition-colors',
          collapsed ? 'justify-center p-2' : 'px-3 py-2'
        )}
      >
        <div className="w-8 h-8 bg-sage-600 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-white font-medium text-sm">{initials}</span>
        </div>
        {!collapsed && (
          <>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.name || 'User'}
              </p>
              <p className="text-xs text-gray-500 truncate">{user?.role?.replace('_', ' ')}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
          </>
        )}
      </button>

      {open && (
        <div
          className={clsx(
            'absolute bottom-full mb-2 bg-white rounded-xl shadow-lg border border-gray-200 py-1 z-50',
            collapsed ? 'left-full ml-2' : 'left-3 right-3'
          )}
        >
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-sm font-medium text-gray-900">{user?.name || 'User'}</p>
            <p className="text-xs text-gray-500">{user?.phone}</p>
            {user?.role && <RoleBadge role={user.role} className="mt-1" />}
          </div>
          <button
            onClick={() => {
              setOpen(false)
              navigate(getPath('/settings'))
            }}
            className="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            <Settings className="w-4 h-4" />
            Settings
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      )}
    </div>
  )
}
