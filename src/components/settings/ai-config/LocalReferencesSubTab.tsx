import { useState, useEffect, useRef } from 'react'
import { BookOpen, Loader2, Plus, Trash2, RefreshCw, X, Save, Upload } from 'lucide-react'
import apiClient from '../../../api/client'
import type { LocalReference, LocalReferenceEntry } from '../../../types/config'

const STATUS_STYLES: Record<string, string> = {
  ready: 'bg-green-100 text-green-700',
  processing: 'bg-yellow-100 text-yellow-700',
  stale: 'bg-orange-100 text-orange-700',
  error: 'bg-red-100 text-red-700',
  pending: 'bg-gray-100 text-gray-500',
}

export default function LocalReferencesSubTab() {
  const [refs, setRefs] = useState<LocalReference[]>([])
  const [loading, setLoading] = useState(true)
  const [showUpload, setShowUpload] = useState(false)
  const [detailRef, setDetailRef] = useState<(LocalReference & { entries?: LocalReferenceEntry[] }) | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)

  useEffect(() => {
    loadRefs()
  }, [])

  const loadRefs = async () => {
    try {
      const res = await apiClient.get('/config/local-references')
      if (res.data.success) setRefs(res.data.local_references)
    } catch (err) {
      console.error('Failed to load local references:', err)
    } finally {
      setLoading(false)
    }
  }

  const deleteRef = async (id: string) => {
    if (!confirm('Delete this reference collection? This cannot be undone.')) return
    try {
      await apiClient.delete(`/config/local-references/${id}`)
      setRefs(prev => prev.filter(r => r.id !== id))
      if (detailRef?.id === id) setDetailRef(null)
    } catch (err) {
      console.error('Failed to delete:', err)
    }
  }

  const reembed = async (id: string) => {
    try {
      await apiClient.post(`/config/local-references/${id}/reembed`)
      setRefs(prev => prev.map(r => r.id === id ? { ...r, embedding_status: 'processing' as const } : r))
      // Poll for status updates
      pollStatus(id)
    } catch (err) {
      console.error('Failed to re-embed:', err)
    }
  }

  const pollStatus = (id: string) => {
    const interval = setInterval(async () => {
      try {
        const res = await apiClient.get(`/config/local-references/${id}`)
        if (res.data.success) {
          const lr = res.data.local_reference
          const status = lr.embedding_status
          setRefs(prev => prev.map(r => r.id === id ? { ...r, embedding_status: status, entry_count: lr.entry_count } : r))
          if (detailRef?.id === id) {
            setDetailRef(prev => prev ? { ...prev, embedding_status: status } : null)
          }
          if (status === 'ready' || status === 'error') {
            clearInterval(interval)
          }
        }
      } catch {
        clearInterval(interval)
      }
    }, 2000)
    // Auto-clear after 5 minutes
    setTimeout(() => clearInterval(interval), 300000)
  }

  const openDetail = async (ref: LocalReference) => {
    setDetailRef({ ...ref })
    setDetailLoading(true)
    try {
      const res = await apiClient.get(`/config/local-references/${ref.id}`)
      if (res.data.success) {
        setDetailRef(res.data.local_reference)
      }
    } catch (err) {
      console.error('Failed to load detail:', err)
    } finally {
      setDetailLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-sage-600" />
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-500">
          Upload JSONL files to create reference collections for semantic search in chat.
        </p>
        <button
          onClick={() => setShowUpload(true)}
          className="btn btn-primary flex items-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" /> Upload
        </button>
      </div>

      {refs.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 mb-1">No local references yet</p>
          <p className="text-sm text-gray-400">
            Upload a JSONL file to create your first reference collection
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {refs.map(ref => (
            <div
              key={ref.id}
              className="card p-5 cursor-pointer hover:ring-2 hover:ring-sage-200 transition-shadow"
              onClick={() => openDetail(ref)}
            >
              <div className="flex items-start gap-3">
                <BookOpen className="w-5 h-5 text-sage-600 mt-0.5 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1 truncate">{ref.name}</h3>
                  {ref.description && (
                    <p className="text-sm text-gray-500 mb-2 line-clamp-2">{ref.description}</p>
                  )}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400">
                      {ref.entry_count} {ref.entry_count === 1 ? 'entry' : 'entries'}
                    </span>
                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${STATUS_STYLES[ref.embedding_status] || STATUS_STYLES.pending}`}>
                      {ref.embedding_status}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                  {(ref.embedding_status === 'stale' || ref.embedding_status === 'error') && (
                    <button
                      onClick={() => reembed(ref.id)}
                      className="p-1.5 hover:bg-gray-100 rounded"
                      title="Re-embed"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-gray-400" />
                    </button>
                  )}
                  <button
                    onClick={() => deleteRef(ref.id)}
                    className="p-1.5 hover:bg-red-50 rounded"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-400" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onCreated={(newRef) => {
            setRefs(prev => [newRef, ...prev])
            setShowUpload(false)
            pollStatus(newRef.id)
          }}
        />
      )}

      {detailRef && (
        <DetailModal
          ref_data={detailRef}
          loading={detailLoading}
          onClose={() => setDetailRef(null)}
          onReembed={() => reembed(detailRef.id)}
          onRefresh={() => {
            loadRefs()
            openDetail(detailRef)
          }}
        />
      )}
    </div>
  )
}


function UploadModal({ onClose, onCreated }: {
  onClose: () => void
  onCreated: (ref: LocalReference) => void
}) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const handleUpload = async () => {
    if (!file || !name.trim()) return
    setError('')
    setUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('name', name.trim())
      formData.append('description', description.trim())

      const res = await apiClient.post('/config/local-references', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      if (res.data.success) {
        onCreated({
          ...res.data.local_reference,
          description: description.trim(),
          embedding_model: 'amazon.titan-embed-text-v2:0',
          created_by: '',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
      } else {
        setError(res.data.message || 'Upload failed')
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Upload Reference File</h2>
            <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="input"
                placeholder="e.g. Product FAQ"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input
                type="text"
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="input"
                placeholder="Optional description..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">JSONL File</label>
              <input
                ref={fileRef}
                type="file"
                accept=".jsonl,.json,.txt"
                onChange={e => setFile(e.target.files?.[0] || null)}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full border-2 border-dashed border-gray-200 rounded-lg p-6 text-center hover:border-sage-300 transition-colors"
              >
                {file ? (
                  <div>
                    <Upload className="w-6 h-6 text-sage-600 mx-auto mb-1" />
                    <p className="text-sm font-medium text-gray-700">{file.name}</p>
                    <p className="text-xs text-gray-400">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                ) : (
                  <div>
                    <Upload className="w-6 h-6 text-gray-300 mx-auto mb-1" />
                    <p className="text-sm text-gray-500">Click to select JSONL file</p>
                    <p className="text-xs text-gray-400 mt-1">
                      Each line: {'{"content": "...", "key": "value"}'}
                    </p>
                  </div>
                )}
              </button>
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <div className="flex gap-3 pt-2">
              <button onClick={onClose} className="btn btn-secondary flex-1">Cancel</button>
              <button
                onClick={handleUpload}
                disabled={uploading || !file || !name.trim()}
                className="btn btn-primary flex-1 flex items-center justify-center gap-2"
              >
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                Upload
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


function DetailModal({ ref_data, loading, onClose, onReembed, onRefresh }: {
  ref_data: LocalReference & { entries?: LocalReferenceEntry[] }
  loading: boolean
  onClose: () => void
  onReembed: () => void
  onRefresh: () => void
}) {
  const [editingEntry, setEditingEntry] = useState<string | null>(null)
  const [editContent, setEditContent] = useState('')
  const [savingEntry, setSavingEntry] = useState(false)
  const [newContent, setNewContent] = useState('')
  const [addingEntry, setAddingEntry] = useState(false)

  const entries = ref_data.entries || []

  const saveEntry = async (entryId: string) => {
    if (!editContent.trim()) return
    setSavingEntry(true)
    try {
      await apiClient.put(`/config/local-references/${ref_data.id}/entries/${entryId}`, {
        content: editContent,
      })
      setEditingEntry(null)
      onRefresh()
    } catch (err) {
      console.error('Failed to save entry:', err)
    } finally {
      setSavingEntry(false)
    }
  }

  const deleteEntry = async (entryId: string) => {
    if (!confirm('Delete this entry?')) return
    try {
      await apiClient.delete(`/config/local-references/${ref_data.id}/entries/${entryId}`)
      onRefresh()
    } catch (err) {
      console.error('Failed to delete entry:', err)
    }
  }

  const addEntry = async () => {
    if (!newContent.trim()) return
    setAddingEntry(true)
    try {
      await apiClient.post(`/config/local-references/${ref_data.id}/entries`, {
        content: newContent.trim(),
      })
      setNewContent('')
      onRefresh()
    } catch (err) {
      console.error('Failed to add entry:', err)
    } finally {
      setAddingEntry(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[85vh] flex flex-col">
        <div className="p-6 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">{ref_data.name}</h2>
              {ref_data.description && (
                <p className="text-sm text-gray-500 mt-0.5">{ref_data.description}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${STATUS_STYLES[ref_data.embedding_status] || STATUS_STYLES.pending}`}>
                {ref_data.embedding_status}
              </span>
              {ref_data.embedding_status !== 'processing' && (
                <button
                  onClick={onReembed}
                  className="btn btn-secondary text-sm flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Re-embed
                </button>
              )}
              <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-sage-600" />
            </div>
          ) : entries.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">No entries</p>
          ) : (
            entries.map((entry, i) => (
              <div key={entry.id} className="border border-gray-200 rounded-lg p-3">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className="text-xs text-gray-400 font-mono">#{i + 1}</span>
                  <div className="flex gap-1">
                    {editingEntry === entry.id ? (
                      <>
                        <button
                          onClick={() => saveEntry(entry.id)}
                          disabled={savingEntry}
                          className="p-1 hover:bg-green-50 rounded"
                          title="Save"
                        >
                          {savingEntry ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-gray-400" />
                          ) : (
                            <Save className="w-3.5 h-3.5 text-green-600" />
                          )}
                        </button>
                        <button
                          onClick={() => setEditingEntry(null)}
                          className="p-1 hover:bg-gray-100 rounded"
                          title="Cancel"
                        >
                          <X className="w-3.5 h-3.5 text-gray-400" />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => { setEditingEntry(entry.id); setEditContent(entry.content) }}
                          className="text-xs text-sage-600 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteEntry(entry.id)}
                          className="p-1 hover:bg-red-50 rounded"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-red-400" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                {editingEntry === entry.id ? (
                  <textarea
                    value={editContent}
                    onChange={e => setEditContent(e.target.value)}
                    className="input w-full text-sm min-h-[80px]"
                    rows={4}
                  />
                ) : (
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{entry.content}</p>
                )}
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-gray-100 flex-shrink-0">
          <div className="flex gap-2">
            <textarea
              value={newContent}
              onChange={e => setNewContent(e.target.value)}
              placeholder="Add new entry..."
              className="input flex-1 text-sm min-h-[40px]"
              rows={2}
            />
            <button
              onClick={addEntry}
              disabled={addingEntry || !newContent.trim()}
              className="btn btn-primary flex items-center gap-1.5 self-end"
            >
              {addingEntry ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
