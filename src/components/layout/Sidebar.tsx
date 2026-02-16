import { useNavigate } from 'react-router-dom'
import { PanelLeftClose, PanelLeftOpen, MessageSquarePlus, X } from 'lucide-react'
import clsx from 'clsx'
import { useSidebar } from '../../hooks/useSidebar'
import { getPath } from '../../App'
import BrainLogo from '../shared/BrainLogo'
import SidebarNav from './SidebarNav'
import RecentChats from './RecentChats'
import UserProfile from './UserProfile'

export default function Sidebar() {
  const { isCollapsed, isMobileOpen, toggle, closeMobile } = useSidebar()
  const navigate = useNavigate()

  const handleNewChat = () => {
    navigate(getPath('/chat'))
    closeMobile()
  }

  const isMac = typeof navigator !== 'undefined' && /Mac/.test(navigator.userAgent)
  const shortcutLabel = isMac ? '\u2318K' : 'Ctrl+K'

  return (
    <>
      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={closeMobile}
        />
      )}

      <aside
        className={clsx(
          'flex flex-col bg-white border-r border-gray-200 h-full transition-all duration-200 z-50 flex-shrink-0',
          // Desktop
          'hidden lg:flex',
          isCollapsed ? 'w-16' : 'w-[280px]'
        )}
      >
        <SidebarContent
          collapsed={isCollapsed}
          onToggle={toggle}
          onNewChat={handleNewChat}
          shortcutLabel={shortcutLabel}
        />
      </aside>

      {/* Mobile sidebar */}
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 flex flex-col bg-white border-r border-gray-200 w-[280px] z-50 transform transition-transform duration-200 lg:hidden',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <SidebarContent
          collapsed={false}
          onToggle={closeMobile}
          onNewChat={handleNewChat}
          shortcutLabel={shortcutLabel}
          mobileClose
        />
      </aside>
    </>
  )
}

function SidebarContent({
  collapsed,
  onToggle,
  onNewChat,
  shortcutLabel,
  mobileClose = false,
}: {
  collapsed: boolean
  onToggle: () => void
  onNewChat: () => void
  shortcutLabel: string
  mobileClose?: boolean
}) {
  const { closeMobile } = useSidebar()

  return (
    <>
      {/* Header */}
      <div
        className={clsx(
          'flex items-center border-b border-gray-200 flex-shrink-0',
          collapsed ? 'justify-center px-2 py-4' : 'justify-between px-4 py-4'
        )}
      >
        {collapsed ? (
          <BrainLogo size={28} variant="red" />
        ) : (
          <>
            <div className="flex items-center gap-2">
              <BrainLogo size={28} variant="red" />
              <span className="text-lg font-semibold text-gray-900">Sage AI</span>
            </div>
            <button
              onClick={onToggle}
              className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
              title={mobileClose ? 'Close' : 'Collapse sidebar'}
            >
              {mobileClose ? (
                <X className="w-5 h-5 text-gray-500" />
              ) : (
                <PanelLeftClose className="w-5 h-5 text-gray-500" />
              )}
            </button>
          </>
        )}
      </div>

      {/* Expand button (collapsed) */}
      {collapsed && !mobileClose && (
        <div className="px-2 py-2 flex justify-center">
          <button
            onClick={onToggle}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            title="Expand sidebar"
          >
            <PanelLeftOpen className="w-5 h-5 text-gray-500" />
          </button>
        </div>
      )}

      {/* New Chat button */}
      <div className={clsx('flex-shrink-0', collapsed ? 'px-2 py-2' : 'px-3 py-3')}>
        <button
          onClick={onNewChat}
          className={clsx(
            'bg-sage-600 text-white rounded-lg transition-colors hover:bg-sage-700 flex items-center',
            collapsed
              ? 'w-10 h-10 justify-center mx-auto'
              : 'w-full px-3 py-2 justify-between'
          )}
          title={collapsed ? 'New Chat' : undefined}
        >
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span className="text-sm font-medium">New Chat</span>}
          </div>
          {!collapsed && (
            <kbd className="text-xs bg-white/20 px-1.5 py-0.5 rounded">
              {shortcutLabel}
            </kbd>
          )}
        </button>
      </div>

      {/* Navigation + Recent Chats */}
      <div className="flex-1 flex flex-col min-h-0 bg-gray-50/50">
        <SidebarNav collapsed={collapsed} onNavigate={closeMobile} />

        {!collapsed && (
          <div className="flex-1 overflow-y-auto border-t border-gray-100">
            <RecentChats onNavigate={closeMobile} />
          </div>
        )}

        {collapsed && <div className="flex-1" />}
      </div>

      {/* User Profile */}
      <UserProfile collapsed={collapsed} />
    </>
  )
}
