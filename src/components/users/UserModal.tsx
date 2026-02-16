import { Loader2 } from 'lucide-react'
import TagInput from '../shared/TagInput'

export interface UserFormData {
  phone: string
  name: string
  email: string
  role: 'user' | 'admin'
  permission_tags: string[]
}

interface UserModalProps {
  isOpen: boolean
  editing: boolean
  formData: UserFormData
  saving: boolean
  error: string
  onClose: () => void
  onSubmit: (e: React.FormEvent) => void
  onChange: (data: UserFormData) => void
}

export default function UserModal({
  isOpen,
  editing,
  formData,
  saving,
  error,
  onClose,
  onSubmit,
  onChange,
}: UserModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6">
        <h2 className="text-xl font-bold mb-4">
          {editing ? 'Edit User' : 'Add New User'}
        </h2>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <div className="flex">
              <span className="inline-flex items-center px-3 bg-gray-100 border border-r-0 border-gray-300 rounded-l-lg text-gray-600 text-sm">
                +91
              </span>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) =>
                  onChange({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })
                }
                className="input rounded-l-none"
                disabled={editing}
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => onChange({ ...formData, name: e.target.value })}
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => onChange({ ...formData, email: e.target.value })}
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <select
              value={formData.role}
              onChange={(e) => onChange({ ...formData, role: e.target.value as 'user' | 'admin' })}
              className="input"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Permission Tags</label>
            <TagInput
              tags={formData.permission_tags}
              onChange={(tags) => onChange({ ...formData, permission_tags: tags })}
              placeholder="Type tag and press Enter..."
            />
            <p className="text-xs text-gray-400 mt-1">Tags determine which AI configurations this user can access</p>
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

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
  )
}
