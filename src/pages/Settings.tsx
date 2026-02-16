import { useSearchParams } from 'react-router-dom'
import { Settings as SettingsIcon, Globe, Brain, Database, HardDrive, Tag, User, CalendarClock } from 'lucide-react'
import clsx from 'clsx'
import { useAuthStore } from '../store/authStore'
import RoleBadge from '../components/shared/RoleBadge'
import GeneralTab from '../components/settings/GeneralTab'
import AppearanceTab from '../components/settings/AppearanceTab'
import AIConfigTab from '../components/settings/AIConfigTab'
import DataConnectorsTab from '../components/settings/DataConnectorsTab'
import StorageTab from '../components/settings/StorageTab'
import PermissionTagsTab from '../components/settings/PermissionTagsTab'
import ProfileTab from '../components/settings/ProfileTab'
import DailySummariesTab from '../components/settings/DailySummariesTab'

const ALL_TABS = [
  { id: 'profile', label: 'My Profile', icon: User, adminOnly: false },
  { id: 'general', label: 'General', icon: SettingsIcon, adminOnly: false },
  { id: 'appearance', label: 'Appearance', icon: Globe, adminOnly: false },
  { id: 'ai-config', label: 'AI Config', icon: Brain, adminOnly: true },
  { id: 'daily-summaries', label: 'Daily Summaries', icon: CalendarClock, adminOnly: true },
  { id: 'permissions', label: 'Permissions', icon: Tag, adminOnly: true },
  { id: 'data-connectors', label: 'Data Connectors', icon: Database, adminOnly: true },
  { id: 'storage', label: 'Storage', icon: HardDrive, adminOnly: true },
]

export default function Settings() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { user } = useAuthStore()
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin'

  const tabs = ALL_TABS.filter((t) => !t.adminOnly || isAdmin)
  const activeTab = searchParams.get('tab') || 'profile'

  const setTab = (id: string) => {
    setSearchParams({ tab: id })
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your workspace configuration and preferences
          </p>
        </div>
        {user?.role && <RoleBadge role={user.role} />}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <div className="flex gap-1 -mb-px overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id

            return (
              <button
                key={tab.id}
                onClick={() => setTab(tab.id)}
                className={clsx(
                  'flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap',
                  isActive
                    ? 'border-sage-600 text-sage-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                )}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'profile' && <ProfileTab />}
      {activeTab === 'general' && <GeneralTab />}
      {activeTab === 'appearance' && <AppearanceTab />}
      {activeTab === 'ai-config' && isAdmin && <AIConfigTab />}
      {activeTab === 'daily-summaries' && isAdmin && <DailySummariesTab />}
      {activeTab === 'permissions' && isAdmin && <PermissionTagsTab />}
      {activeTab === 'data-connectors' && isAdmin && <DataConnectorsTab />}
      {activeTab === 'storage' && isAdmin && <StorageTab />}
    </div>
  )
}
