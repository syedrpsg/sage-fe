import { useState, useEffect } from 'react'
import { RefreshCw, Search, Loader2 } from 'lucide-react'
import apiClient from '../../../api/client'
import type { BedrockModel, ModelCacheStats } from '../../../types/config'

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

export default function ModelsSubTab() {
  const [models, setModels] = useState<BedrockModel[]>([])
  const [stats, setStats] = useState<ModelCacheStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [providerFilter, setProviderFilter] = useState('')

  useEffect(() => {
    loadModels()
    loadStats()
  }, [])

  const loadModels = async () => {
    setLoadError('')
    try {
      const response = await apiClient.get('/config/available-models')
      if (response.data.success) {
        setModels((response.data.models || []).map(normalizeModel))
      } else {
        setLoadError('Failed to load models')
      }
    } catch (err) {
      console.error('Failed to load models:', err)
      setLoadError('Failed to load models. Check backend connection.')
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      const response = await apiClient.get('/config/available-models/stats')
      if (response.data.success) {
        setStats(response.data)
      }
    } catch (err) {
      console.error('Failed to load stats:', err)
    }
  }

  const refreshModels = async () => {
    setRefreshing(true)
    setLoadError('')
    try {
      const response = await apiClient.post('/config/available-models/refresh')
      if (response.data.success) {
        setModels((response.data.models || []).map(normalizeModel))
        loadStats()
      } else {
        setLoadError('Refresh failed')
      }
    } catch (err) {
      console.error('Failed to refresh models:', err)
      setLoadError('Failed to refresh models. Check backend connection.')
    } finally {
      setRefreshing(false)
    }
  }

  const providers = [...new Set(models.map(m => m.provider_name))].sort()

  const filtered = models.filter(m => {
    const matchesSearch = !search ||
      m.model_name.toLowerCase().includes(search.toLowerCase()) ||
      m.model_id.toLowerCase().includes(search.toLowerCase()) ||
      m.provider_name.toLowerCase().includes(search.toLowerCase())
    const matchesProvider = !providerFilter || m.provider_name === providerFilter
    return matchesSearch && matchesProvider
  })

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm text-gray-500">
          {stats && (
            <>
              {stats.total_models} models from {stats.provider_count} providers
              {stats.last_refresh && (
                <span className="ml-2 text-gray-400">
                  &middot; Last refreshed {new Date(stats.last_refresh).toLocaleString()}
                </span>
              )}
            </>
          )}
        </div>
        <button
          onClick={refreshModels}
          disabled={refreshing}
          className="btn btn-secondary flex items-center gap-2"
        >
          {refreshing ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          Refresh from AWS
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search models..."
            className="input pl-9"
          />
        </div>
        <select
          value={providerFilter}
          onChange={e => setProviderFilter(e.target.value)}
          className="input w-48"
        >
          <option value="">All Providers</option>
          {providers.map(p => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      {loadError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
          {loadError}
        </div>
      )}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-sage-600" />
        </div>
      ) : (
        <div className="overflow-x-auto border border-gray-200 rounded-lg">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Provider</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Model Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Model ID</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Modalities</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Streaming</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-500">
                    No models found
                  </td>
                </tr>
              ) : (
                filtered.map(model => (
                  <tr key={model.model_id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-700 font-medium">{model.provider_name}</td>
                    <td className="px-4 py-3 text-gray-900">{model.model_name}</td>
                    <td className="px-4 py-3">
                      <code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded text-gray-600">
                        {model.model_id}
                      </code>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 flex-wrap">
                        {model.input_modalities?.map(m => (
                          <span key={m} className="text-xs bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded">
                            {m}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {model.response_streaming_supported ? (
                        <span className="text-green-600 text-xs font-medium">Yes</span>
                      ) : (
                        <span className="text-gray-400 text-xs">No</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        model.model_lifecycle_status === 'ACTIVE'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {model.model_lifecycle_status || 'UNKNOWN'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-gray-400 mt-3">
        Showing {filtered.length} of {models.length} models
      </p>
    </div>
  )
}
