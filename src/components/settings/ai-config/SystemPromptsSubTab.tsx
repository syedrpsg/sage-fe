import { useState, useEffect } from 'react'
import { Copy, ChevronDown, ChevronUp, Loader2, FileText, Check } from 'lucide-react'
import apiClient from '../../../api/client'
import type { SystemPromptEntry } from '../../../types/config'

export default function SystemPromptsSubTab() {
  const [prompts, setPrompts] = useState<SystemPromptEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  useEffect(() => {
    loadPrompts()
  }, [])

  const loadPrompts = async () => {
    try {
      const response = await apiClient.get('/config/system-prompts')
      if (response.data.success) {
        setPrompts(response.data.prompts)
      }
    } catch (err) {
      console.error('Failed to load system prompts:', err)
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const truncate = (text: string, lines: number = 2) => {
    const split = text.split('\n')
    if (split.length <= lines) return text
    return split.slice(0, lines).join('\n') + '...'
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-sage-600" />
      </div>
    )
  }

  if (prompts.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="w-10 h-10 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500 mb-1">No system prompts found</p>
        <p className="text-sm text-gray-400">
          System prompts are created through the Configurations tab
        </p>
      </div>
    )
  }

  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">
        Read-only view of system prompts defined in your configurations. Edit them in the Configurations tab.
      </p>

      <div className="space-y-3">
        {prompts.map(entry => {
          const isExpanded = expandedId === entry.config_id
          return (
            <div key={entry.config_id} className="card">
              <div
                className="flex items-center justify-between px-5 py-4 cursor-pointer"
                onClick={() => setExpandedId(isExpanded ? null : entry.config_id)}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileText className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-gray-900">{entry.config_name}</h3>
                      {entry.is_default && (
                        <span className="text-xs bg-sage-100 text-sage-700 px-1.5 py-0.5 rounded">Default</span>
                      )}
                      {!entry.is_active && (
                        <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded">Inactive</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{entry.model_id}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={e => {
                      e.stopPropagation()
                      copyToClipboard(entry.system_prompt, entry.config_id)
                    }}
                    className="p-1.5 hover:bg-gray-100 rounded"
                    title="Copy to clipboard"
                  >
                    {copiedId === entry.config_id ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4 text-gray-400" />
                    )}
                  </button>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  )}
                </div>
              </div>

              {!isExpanded && (
                <div className="px-5 pb-4 -mt-1">
                  <p className="text-sm text-gray-500 whitespace-pre-line line-clamp-2">
                    {truncate(entry.system_prompt)}
                  </p>
                </div>
              )}

              {isExpanded && (
                <div className="px-5 pb-4 border-t border-gray-100 pt-3">
                  <pre className="text-sm text-gray-700 whitespace-pre-wrap bg-gray-50 rounded-lg p-4 max-h-[300px] overflow-y-auto">
                    {entry.system_prompt}
                  </pre>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
