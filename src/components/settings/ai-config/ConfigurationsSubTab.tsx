import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, Loader2, Star } from 'lucide-react'
import apiClient from '../../../api/client'
import type { AIConfig } from '../../../types/config'
import ConfigFormModal from './ConfigFormModal'

export default function ConfigurationsSubTab() {
  const [configs, setConfigs] = useState<AIConfig[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingConfig, setEditingConfig] = useState<AIConfig | null>(null)

  useEffect(() => {
    loadConfigs()
  }, [])

  const loadConfigs = async () => {
    setLoadError('')
    try {
      const response = await apiClient.get('/config/models')
      if (response.data.success) {
        setConfigs(response.data.configs)
      } else {
        setLoadError('Failed to load configurations')
      }
    } catch (err) {
      console.error('Failed to load configs:', err)
      setLoadError('Failed to load configurations. Check backend connection.')
    } finally {
      setLoading(false)
    }
  }

  const openModal = (config?: AIConfig) => {
    setEditingConfig(config || null)
    setShowModal(true)
  }

  const deleteConfig = async (configId: string) => {
    try {
      await apiClient.delete(`/config/models/${configId}`)
      loadConfigs()
    } catch (err) {
      console.error('Failed to delete config:', err)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-500">Manage AI model configurations</p>
        <button onClick={() => openModal()} className="btn btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Configuration
        </button>
      </div>

      {loadError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
          {loadError}
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-sage-600" />
          </div>
        ) : configs.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            No configurations found. Create one to get started.
          </div>
        ) : (
          configs.map(config => (
            <div
              key={config.id}
              className={`card p-5 ${config.is_default ? 'ring-2 ring-sage-500' : ''}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-gray-900">{config.name}</h3>
                  {config.is_default && (
                    <Star className="w-4 h-4 text-sage-500 fill-sage-500" />
                  )}
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openModal(config)} className="p-1.5 hover:bg-gray-100 rounded">
                    <Edit2 className="w-4 h-4 text-gray-600" />
                  </button>
                  {!config.is_default && (
                    <button onClick={() => deleteConfig(config.id)} className="p-1.5 hover:bg-red-100 rounded">
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  )}
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {config.description || 'No description'}
              </p>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Model:</span>
                  <span className="font-medium truncate ml-2">{config.model_id.split('.').pop()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Temperature:</span>
                  <span className="font-medium">{config.temperature}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Max Tokens:</span>
                  <span className="font-medium">{config.max_tokens}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Context:</span>
                  <span className="font-medium">
                    {config.context_messages || 10} {(config.context_mode || 'all') === 'all' ? 'all msgs' : 'user only'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 mt-3">
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full ${
                    config.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {config.is_active ? 'Active' : 'Inactive'}
                </span>
                {config.permission_tags && config.permission_tags.map((tag) => (
                  <span key={tag} className="px-2 py-1 text-xs font-medium rounded-full bg-sage-50 text-sage-700">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <ConfigFormModal
          config={editingConfig}
          onClose={() => setShowModal(false)}
          onSaved={() => {
            setShowModal(false)
            loadConfigs()
          }}
        />
      )}
    </div>
  )
}
