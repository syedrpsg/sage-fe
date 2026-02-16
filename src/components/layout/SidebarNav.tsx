import { Link, useLocation } from 'react-router-dom'
import { MessageSquare, Lightbulb, Users, Settings } from 'lucide-react'
import clsx from 'clsx'
import { useAuthStore } from '../../store/authStore'
import { getPath } from '../../App'

interface SidebarNavProps {
  collapsed: boolean
  onNavigate?: () => void
}

export default function SidebarNav({ collapsed, onNavigate }: SidebarNavProps) {
  const location = useLocation()
  const { user } = useAuthStore()
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin'

  const navItems = [
    { path: getPath('/chat'), label: 'Chats', icon: MessageSquare },
    { path: getPath('/insights'), label: 'Insights', icon: Lightbulb },
    ...(isAdmin ? [{ path: getPath('/users'), label: 'Users', icon: Users }] : []),
    { path: getPath('/settings'), label: 'Settings', icon: Settings },
  ]

  return (
    <nav className="px-3 py-2 space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon
        const isActive =
          location.pathname === item.path ||
          (item.path === getPath('/chat') && location.pathname.startsWith(getPath('/chat')))

        return (
          <Link
            key={item.path}
            to={item.path}
            onClick={onNavigate}
            className={clsx(
              'flex items-center gap-3 py-2 rounded-lg transition-colors relative',
              collapsed ? 'px-0 justify-center' : 'px-3',
              isActive
                ? 'bg-sage-50 text-sage-600 font-medium'
                : 'text-gray-600 hover:bg-gray-100'
            )}
            title={collapsed ? item.label : undefined}
          >
            {isActive && !collapsed && (
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-sage-600 rounded-r" />
            )}
            <Icon className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span className="text-sm">{item.label}</span>}
          </Link>
        )
      })}
    </nav>
  )
}
