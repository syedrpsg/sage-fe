import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { useSidebar } from '../../hooks/useSidebar'
import { useAuthStore } from '../../store/authStore'
import { getPath } from '../../App'
import BrainLogo from '../shared/BrainLogo'
import Sidebar from './Sidebar'
import NotificationBell from '../notifications/NotificationBell'

interface AppLayoutProps {
  children: React.ReactNode
}

export default function AppLayout({ children }: AppLayoutProps) {
  const { openMobile } = useSidebar()
  const { user } = useAuthStore()
  const navigate = useNavigate()

  // Ctrl+K / Cmd+K → new chat
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        navigate(getPath('/chat'))
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [navigate])

  const initials = user?.name?.[0]?.toUpperCase() || user?.phone?.[3] || 'U'

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header className="lg:hidden flex items-center justify-between px-4 py-2 bg-white border-b border-gray-200 h-12">
          <div className="flex items-center gap-3">
            <button
              onClick={openMobile}
              className="p-1.5 hover:bg-gray-100 rounded-lg"
            >
              <Menu className="w-5 h-5 text-gray-700" />
            </button>
            <div className="flex items-center gap-2">
              <BrainLogo size={20} variant="dark" />
              <span className="font-semibold text-gray-900 text-sm">Sage AI</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell />
            <div className="w-7 h-7 bg-sage-600 rounded-full flex items-center justify-center">
              <span className="text-white font-medium text-xs">{initials}</span>
            </div>
          </div>
        </header>

        {/* Desktop header */}
        <header className="hidden lg:flex items-center justify-end px-6 py-2 bg-white border-b border-gray-200 h-12">
          <div className="flex items-center gap-3">
            <NotificationBell />
            <div className="w-7 h-7 bg-sage-600 rounded-full flex items-center justify-center">
              <span className="text-white font-medium text-xs">{initials}</span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
