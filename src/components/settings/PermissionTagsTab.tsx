import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, Loader2, Check, X, Tag } from 'lucide-react'
import apiClient from '../../api/client'
import ConfirmDialog from '../shared/ConfirmDialog'

interface PermissionTag {
  tag: string
  user_count: number
  config_count: number
}

export default function PermissionTagsTab() {
  const [tags, setTags] = useState<PermissionTag[]>([])
  const [loading, setLoading] = useState(true)
  const [newTag, setNewTag] = useState('')
  const [creating, setCreating] = useState(false)
  const [editingTag, setEditingTag] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')
  const [saving, setSaving] = useState(false)
  const [tagToDelete, setTagToDelete] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    loadTags()
  }, [])

  const loadTags = async () => {
    try {
      const res = await apiClient.get('/admin/permission-tags')
      if (res.data.success) {
        setTags(res.data.tags)
      }
    } catch (err) {
      console.error('Failed to load tags:', err)
    } finally {
      setLoading(false)
    }
  }

  const createTag = async () => {
    const trimmed = newTag.trim().toLowerCase()
    if (!trimmed) return

    setCreating(true)
    setError('')
    try {
      const res = await apiClient.post('/admin/permission-tags', { tag: trimmed })
      if (res.data.success) {
        setNewTag('')
        loadTags()
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create tag')
    } finally {
      setCreating(false)
    }
  }

  const startRename = (tag: string) => {
    setEditingTag(tag)
    setEditValue(tag)
    setError('')
  }

  const cancelRename = () => {
    setEditingTag(null)
    setEditValue('')
  }

  const saveRename = async () => {
    if (!editingTag) return
    const trimmed = editValue.trim().toLowerCase()
    if (!trimmed || trimmed === editingTag) {
      cancelRename()
      return
    }

    setSaving(true)
    setError('')
    try {
      const res = await apiClient.put(`/admin/permission-tags/${encodeURIComponent(editingTag)}`, {
        new_tag: trimmed,
      })
      if (res.data.success) {
        cancelRename()
        loadTags()
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to rename tag')
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    if (!tagToDelete) return
    setError('')
    try {
      await apiClient.delete(`/admin/permission-tags/${encodeURIComponent(tagToDelete)}`)
      setTagToDelete(null)
      loadTags()
    } catch (err: any) {
      setTagToDelete(null)
      setError(err.response?.data?.message || 'Failed to delete tag')
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <p className="text-sm text-gray-500">
            Manage permission tags used to control access to AI configurations
          </p>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={newTag}
            onChange={(e) => {
              setNewTag(e.target.value)
              setError('')
            }}
            onKeyDown={(e) => e.key === 'Enter' && createTag()}
            placeholder="New tag name..."
            className="input text-sm w-48"
          />
          <button
            onClick={createTag}
            disabled={!newTag.trim() || creating}
            className="btn btn-primary flex items-center gap-2 whitespace-nowrap"
          >
            {creating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            Add Tag
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
          {error}
        </div>
      )}

      {/* Tags Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-sage-600" />
          </div>
        ) : tags.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            <Tag className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            <p>No permission tags yet. Create one to get started.</p>
          </div>
        ) : (
          tags.map((t) => (
            <div key={t.tag} className="card p-5">
              <div className="flex items-start justify-between mb-2">
                {editingTag === t.tag ? (
                  <div className="flex items-center gap-1 flex-1 mr-2">
                    <input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveRename()
                        if (e.key === 'Escape') cancelRename()
                      }}
                      className="input text-sm flex-1"
                      autoFocus
                    />
                    <button
                      onClick={saveRename}
                      disabled={saving}
                      className="p-1.5 hover:bg-green-100 rounded"
                    >
                      {saving ? (
                        <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
                      ) : (
                        <Check className="w-4 h-4 text-green-600" />
                      )}
                    </button>
                    <button onClick={cancelRename} className="p-1.5 hover:bg-gray-100 rounded">
                      <X className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-sm font-medium rounded-full bg-sage-50 text-sage-700">
                        <Tag className="w-3.5 h-3.5" />
                        {t.tag}
                      </span>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => startRename(t.tag)}
                        className="p-1.5 hover:bg-gray-100 rounded"
                        title="Rename"
                      >
                        <Edit2 className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={() => setTagToDelete(t.tag)}
                        className="p-1.5 hover:bg-red-100 rounded"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </>
                )}
              </div>

              <p className="text-xs text-gray-500 mt-3">
                {t.user_count} {t.user_count === 1 ? 'user' : 'users'} &middot;{' '}
                {t.config_count} {t.config_count === 1 ? 'config' : 'configs'}
              </p>
            </div>
          ))
        )}
      </div>

      <ConfirmDialog
        isOpen={!!tagToDelete}
        title="Delete Tag"
        message={`Are you sure you want to delete "${tagToDelete}"? It will be removed from all users and AI configurations.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setTagToDelete(null)}
      />
    </div>
  )
}
