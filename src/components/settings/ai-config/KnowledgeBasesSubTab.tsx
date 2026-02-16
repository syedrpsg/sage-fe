import { useState, useEffect } from 'react'
import { Database, Loader2 } from 'lucide-react'
import apiClient from '../../../api/client'
import type { KnowledgeBase } from '../../../types/config'

export default function KnowledgeBasesSubTab() {
  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadKnowledgeBases()
  }, [])

  const loadKnowledgeBases = async () => {
    try {
      const response = await apiClient.get('/config/knowledge-bases')
      if (response.data.success) {
        setKnowledgeBases(response.data.knowledge_bases)
      }
    } catch (err) {
      console.error('Failed to load knowledge bases:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-sage-600" />
      </div>
    )
  }

  if (knowledgeBases.length === 0) {
    return (
      <div className="text-center py-12">
        <Database className="w-10 h-10 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500 mb-1">No knowledge bases found</p>
        <p className="text-sm text-gray-400">
          Create knowledge bases in the AWS Bedrock console
        </p>
      </div>
    )
  }

  return (
    <div>
      <p className="text-sm text-gray-500 mb-4">
        Knowledge bases are managed in the AWS Console. Assign them to configurations via the config form.
      </p>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {knowledgeBases.map(kb => (
          <div key={kb.id} className="card p-5">
            <div className="flex items-start gap-3">
              <Database className="w-5 h-5 text-sage-600 mt-0.5 flex-shrink-0" />
              <div className="min-w-0">
                <h3 className="font-semibold text-gray-900 mb-1">{kb.name}</h3>
                <code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded text-gray-500 block truncate">
                  {kb.id}
                </code>
                {kb.description && (
                  <p className="text-sm text-gray-600 mt-2">{kb.description}</p>
                )}
                <span className={`inline-block mt-3 px-2 py-0.5 text-xs font-medium rounded-full ${
                  kb.status === 'ACTIVE'
                    ? 'bg-green-100 text-green-700'
                    : kb.status === 'UNKNOWN'
                    ? 'bg-gray-100 text-gray-500'
                    : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {kb.status}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
