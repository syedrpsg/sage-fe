import { useState, useEffect } from 'react'
import { Loader2, Play, X, Plus, Trash2 } from 'lucide-react'
import apiClient from '../../../api/client'
import type { AIConfig, BedrockModel, KnowledgeBase, ToolDefinition, LocalReference } from '../../../types/config'
import TagInput from '../../shared/TagInput'

/** Normalize model from either old format (id/name/provider) or new format (model_id/model_name/provider_name) */
function normalizeModel(m: any): BedrockModel {
  return {
    model_id: m.model_id || m.id || '',
    model_arn: m.model_arn || '',
    model_name: m.model_name || m.name || m.model_id || m.id || '',
    provider_name: m.provider_name || m.provider || 'Other',
    input_modalities: m.input_modalities || [],
    output_modalities: m.output_modalities || [],
    response_streaming_supported: m.response_streaming_supported ?? true,
    inference_types_supported: m.inference_types_supported || [],
    model_lifecycle_status: m.model_lifecycle_status || 'ACTIVE',
    refreshed_at: m.refreshed_at || null,
  }
}

interface ConfigFormModalProps {
  config: AIConfig | null
  onClose: () => void
  onSaved: () => void
}

export default function ConfigFormModal({ config, onClose, onSaved }: ConfigFormModalProps) {
  const [availableModels, setAvailableModels] = useState<BedrockModel[]>([])
  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([])
  const [localReferences, setLocalReferences] = useState<LocalReference[]>([])
  const [availableTools, setAvailableTools] = useState<ToolDefinition[]>([])
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    model_provider: 'bedrock',
    model_id: '',
    system_prompt: 'You are Sage AI, a helpful assistant.',
    temperature: 0.7,
    max_tokens: 4096,
    knowledge_base_ids: [] as string[],
    local_reference_ids: [] as string[],
    is_default: false,
    context_mode: 'all' as 'all' | 'user',
    context_messages: 10,
    enabled_tools: [] as string[],
    permission_tags: [] as string[],
  })
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testMessage, setTestMessage] = useState('')
  const [testResult, setTestResult] = useState('')
  const [error, setError] = useState('')
  const [loadingTools, setLoadingTools] = useState(true)
  const [loadingModels, setLoadingModels] = useState(true)
  const [toolsError, setToolsError] = useState('')

  useEffect(() => {
    loadAvailableModels()
    loadKnowledgeBases()
    loadLocalReferences()
    loadAvailableTools()
  }, [])

  useEffect(() => {
    if (config) {
      setFormData({
        name: config.name,
        description: config.description,
        model_provider: config.model_provider,
        model_id: config.model_id,
        system_prompt: config.system_prompt,
        temperature: config.temperature,
        max_tokens: config.max_tokens,
        knowledge_base_ids: config.knowledge_base_ids || [],
        local_reference_ids: config.local_reference_ids || [],
        is_default: config.is_default,
        context_mode: config.context_mode || 'all',
        context_messages: config.context_messages || 10,
        enabled_tools: config.enabled_tools || [],
        permission_tags: config.permission_tags || [],
      })
    }
  }, [config])

  const loadAvailableModels = async () => {
    try {
      const response = await apiClient.get('/config/available-models')
      if (response.data.success) {
        const normalized = (response.data.models || []).map(normalizeModel)
        setAvailableModels(normalized)
        if (!config && normalized.length > 0) {
          setFormData(prev => ({ ...prev, model_id: normalized[0].model_id }))
        }
      }
    } catch (err) {
      console.error('Failed to load available models:', err)
    } finally {
      setLoadingModels(false)
    }
  }

  const loadAvailableTools = async () => {
    try {
      const response = await apiClient.get('/config/tools')
      if (response.data.success) {
        setAvailableTools(response.data.tools)
      } else {
        setToolsError(response.data.message || 'Failed to load tools')
      }
    } catch (err: any) {
      const status = err.response?.status
      const msg = err.response?.data?.message || err.message || 'Unknown error'
      setToolsError(`Failed to load tools (${status || 'network'}): ${msg}`)
      console.error('Failed to load available tools:', err)
    } finally {
      setLoadingTools(false)
    }
  }

  const loadKnowledgeBases = async () => {
    try {
      const response = await apiClient.get('/config/knowledge-bases')
      if (response.data.success) {
        setKnowledgeBases(response.data.knowledge_bases)
      }
    } catch (err) {
      console.error('Failed to load knowledge bases:', err)
    }
  }

  const loadLocalReferences = async () => {
    try {
      const response = await apiClient.get('/config/local-references')
      if (response.data.success) {
        setLocalReferences(response.data.local_references)
      }
    } catch (err) {
      console.error('Failed to load local references:', err)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSaving(true)

    try {
      if (config) {
        await apiClient.put(`/config/models/${config.id}`, formData)
      } else {
        await apiClient.post('/config/models', formData)
      }
      onSaved()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save configuration')
    } finally {
      setSaving(false)
    }
  }

  const testConfig = async () => {
    if (!testMessage.trim()) return
    setTesting(true)
    setTestResult('')

    try {
      const response = await apiClient.post('/config/test', {
        config_id: config?.id,
        message: testMessage,
        ...(!config && formData),
      })
      if (response.data.success) {
        setTestResult(response.data.content)
      } else {
        setTestResult(`Error: ${response.data.message}`)
      }
    } catch (err: any) {
      setTestResult(`Error: ${err.response?.data?.message || 'Test failed'}`)
    } finally {
      setTesting(false)
    }
  }

  const toggleKb = (kbId: string) => {
    setFormData(prev => ({
      ...prev,
      knowledge_base_ids: prev.knowledge_base_ids.includes(kbId)
        ? prev.knowledge_base_ids.filter(id => id !== kbId)
        : [...prev.knowledge_base_ids, kbId]
    }))
  }

  const toggleLocalRef = (refId: string) => {
    setFormData(prev => ({
      ...prev,
      local_reference_ids: prev.local_reference_ids.includes(refId)
        ? prev.local_reference_ids.filter(id => id !== refId)
        : [...prev.local_reference_ids, refId]
    }))
  }

  const toggleTool = (toolId: string) => {
    setFormData(prev => ({
      ...prev,
      enabled_tools: prev.enabled_tools.includes(toolId)
        ? prev.enabled_tools.filter(id => id !== toolId)
        : [...prev.enabled_tools, toolId]
    }))
  }

  // Group models by provider
  const modelsByProvider: Record<string, BedrockModel[]> = {}
  availableModels.forEach(m => {
    const provider = m.provider_name || 'Other'
    if (!modelsByProvider[provider]) modelsByProvider[provider] = []
    modelsByProvider[provider].push(m)
  })

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">
              {config ? 'Edit Configuration' : 'New Configuration'}
            </h2>
            <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
                {loadingModels ? (
                  <div className="input flex items-center gap-2 text-gray-400">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading models...
                  </div>
                ) : (
                  <select
                    value={formData.model_id}
                    onChange={e => setFormData({ ...formData, model_id: e.target.value })}
                    className="input"
                    required
                  >
                    <option value="">Select a model...</option>
                    {Object.entries(modelsByProvider).map(([provider, models]) => (
                      <optgroup key={provider} label={provider}>
                        {models.map(model => (
                          <option key={model.model_id} value={model.model_id}>
                            {model.model_name} ({model.model_id})
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input
                type="text"
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">System Prompt</label>
              <textarea
                value={formData.system_prompt}
                onChange={e => setFormData({ ...formData, system_prompt: e.target.value })}
                className="input min-h-[100px]"
                rows={4}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Temperature: {formData.temperature}
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={formData.temperature}
                  onChange={e => setFormData({ ...formData, temperature: parseFloat(e.target.value) })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Tokens</label>
                <input
                  type="number"
                  value={formData.max_tokens}
                  onChange={e => setFormData({ ...formData, max_tokens: parseInt(e.target.value) })}
                  className="input"
                  min={256}
                  max={8192}
                />
              </div>
            </div>

            {/* Knowledge Bases */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Knowledge Bases</label>
              <div className="border border-gray-200 rounded-lg p-3 space-y-2">
                {/* Checkboxes for configured KBs from API */}
                {knowledgeBases.map(kb => (
                  <label key={kb.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.knowledge_base_ids.includes(kb.id)}
                      onChange={() => toggleKb(kb.id)}
                      className="w-4 h-4 text-sage-600 rounded"
                    />
                    <span className="text-sm text-gray-700">{kb.name}</span>
                    <span className="text-xs text-gray-400 ml-auto">{kb.id.slice(0, 8)}...</span>
                  </label>
                ))}

                {/* Show manually added KB IDs that aren't from the API list */}
                {formData.knowledge_base_ids
                  .filter(id => !knowledgeBases.some(kb => kb.id === id))
                  .map(id => (
                    <div key={id} className="flex items-center gap-2">
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded flex-1 truncate">{id}</code>
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({
                          ...prev,
                          knowledge_base_ids: prev.knowledge_base_ids.filter(k => k !== id)
                        }))}
                        className="p-1 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                      </button>
                    </div>
                  ))}

                {/* Input to add KB ID manually */}
                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    placeholder="Add Knowledge Base ID..."
                    className="input flex-1 text-sm"
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        const val = (e.target as HTMLInputElement).value.trim()
                        if (val && !formData.knowledge_base_ids.includes(val)) {
                          setFormData(prev => ({
                            ...prev,
                            knowledge_base_ids: [...prev.knowledge_base_ids, val]
                          }));
                          (e.target as HTMLInputElement).value = ''
                        }
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={e => {
                      const input = (e.currentTarget.previousElementSibling as HTMLInputElement)
                      const val = input.value.trim()
                      if (val && !formData.knowledge_base_ids.includes(val)) {
                        setFormData(prev => ({
                          ...prev,
                          knowledge_base_ids: [...prev.knowledge_base_ids, val]
                        }))
                        input.value = ''
                      }
                    }}
                    className="btn btn-secondary flex items-center gap-1 text-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              </div>
            </div>

            {/* Local References */}
            {localReferences.filter(lr => lr.embedding_status === 'ready').length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Local References</label>
                <div className="border border-gray-200 rounded-lg p-3 space-y-2">
                  {localReferences
                    .filter(lr => lr.embedding_status === 'ready')
                    .map(lr => (
                      <label key={lr.id} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.local_reference_ids.includes(lr.id)}
                          onChange={() => toggleLocalRef(lr.id)}
                          className="w-4 h-4 text-sage-600 rounded"
                        />
                        <span className="text-sm text-gray-700">{lr.name}</span>
                        <span className="text-xs text-gray-400 ml-auto">
                          {lr.entry_count} {lr.entry_count === 1 ? 'entry' : 'entries'}
                        </span>
                      </label>
                    ))}
                </div>
              </div>
            )}

            {/* Context Window */}
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Context Window</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Context Mode</label>
                  <select
                    value={formData.context_mode}
                    onChange={e => setFormData({ ...formData, context_mode: e.target.value as 'all' | 'user' })}
                    className="input"
                  >
                    <option value="all">All messages (user + assistant)</option>
                    <option value="user">User messages only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Messages to include</label>
                  <input
                    type="number"
                    value={formData.context_messages}
                    onChange={e => setFormData({ ...formData, context_messages: Math.min(20, Math.max(1, parseInt(e.target.value) || 1)) })}
                    className="input"
                    min={1}
                    max={20}
                  />
                </div>
              </div>
            </div>

            {/* Tools */}
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Tools</h3>
              <p className="text-xs text-gray-400 mb-3">Enable tools the AI can use autonomously during conversations</p>
              {loadingTools ? (
                <div className="flex items-center gap-2 text-sm text-gray-400 py-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading tools...
                </div>
              ) : toolsError ? (
                <p className="text-xs text-red-500 py-2">{toolsError}</p>
              ) : availableTools.length === 0 ? (
                <p className="text-xs text-gray-400 py-2">No tools available.</p>
              ) : (
                <div className="space-y-2">
                  {availableTools.map(tool => (
                    <label key={tool.id} className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.enabled_tools.includes(tool.id)}
                        onChange={() => toggleTool(tool.id)}
                        className="w-4 h-4 text-sage-600 rounded mt-0.5"
                      />
                      <div>
                        <span className="text-sm text-gray-700 font-medium">{tool.name}</span>
                        <p className="text-xs text-gray-400">{tool.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.is_default}
                onChange={e => setFormData({ ...formData, is_default: e.target.checked })}
                className="w-4 h-4 text-sage-600 rounded"
              />
              <span className="text-sm text-gray-700">Set as default configuration</span>
            </label>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Permission Tags</label>
              <TagInput
                tags={formData.permission_tags}
                onChange={(tags) => setFormData({ ...formData, permission_tags: tags })}
                placeholder="Type tag and press Enter..."
              />
              <p className="text-xs text-gray-400 mt-1">Users with matching tags can use this configuration</p>
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            {/* Test Section */}
            <div className="border-t border-gray-200 pt-4 mt-4">
              <h3 className="font-medium text-gray-900 mb-3">Test Configuration</h3>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={testMessage}
                  onChange={e => setTestMessage(e.target.value)}
                  placeholder="Enter test message..."
                  className="input flex-1"
                />
                <button
                  type="button"
                  onClick={testConfig}
                  disabled={testing || !testMessage.trim()}
                  className="btn btn-secondary flex items-center gap-2"
                >
                  {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                  Test
                </button>
              </div>
              {testResult && (
                <div className="bg-gray-50 rounded-lg p-3 text-sm">{testResult}</div>
              )}
            </div>

            <div className="flex gap-3 pt-4">
              <button type="button" onClick={onClose} className="btn btn-secondary flex-1">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn btn-primary flex-1">
                {saving ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Save'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
