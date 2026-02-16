import { useState } from 'react'
import ConfigurationsSubTab from './ai-config/ConfigurationsSubTab'
import ModelsSubTab from './ai-config/ModelsSubTab'
import KnowledgeBasesSubTab from './ai-config/KnowledgeBasesSubTab'
import LocalReferencesSubTab from './ai-config/LocalReferencesSubTab'
import SystemPromptsSubTab from './ai-config/SystemPromptsSubTab'

const SUB_TABS = [
  { key: 'configurations', label: 'Configurations' },
  { key: 'models', label: 'Models' },
  { key: 'knowledge-bases', label: 'Knowledge Bases' },
  { key: 'local-references', label: 'Local References' },
  { key: 'system-prompts', label: 'System Prompts' },
] as const

type SubTabKey = typeof SUB_TABS[number]['key']

export default function AIConfigTab() {
  const [activeTab, setActiveTab] = useState<SubTabKey>('configurations')

  return (
    <div>
      {/* Sub-tab pills */}
      <div className="flex gap-1 mb-6 bg-gray-100 rounded-lg p-1 w-fit">
        {SUB_TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
              activeTab === tab.key
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Active sub-tab content */}
      {activeTab === 'configurations' && <ConfigurationsSubTab />}
      {activeTab === 'models' && <ModelsSubTab />}
      {activeTab === 'knowledge-bases' && <KnowledgeBasesSubTab />}
      {activeTab === 'local-references' && <LocalReferencesSubTab />}
      {activeTab === 'system-prompts' && <SystemPromptsSubTab />}
    </div>
  )
}
