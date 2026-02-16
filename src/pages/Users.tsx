import { useState, useEffect } from 'react'
import { Users as UsersIcon, Plus, Loader2, Search } from 'lucide-react'
import apiClient from '../api/client'
import type { User } from '../types/auth'
import UserCard from '../components/users/UserCard'
import UserModal from '../components/users/UserModal'
import type { UserFormData } from '../components/users/UserModal'
import ConfirmDialog from '../components/shared/ConfirmDialog'

export default function Users() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [formData, setFormData] = useState<UserFormData>({
    phone: '',
    name: '',
    email: '',
    role: 'user' as 'user' | 'admin',
    permission_tags: [],
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Confirm dialog state
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [userToDelete, setUserToDelete] = useState<User | null>(null)

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      const response = await apiClient.get('/admin/users')
      if (response.data.success) {
        setUsers(response.data.users)
      }
    } catch (err) {
      console.error('Failed to load users:', err)
    } finally {
      setLoading(false)
    }
  }

  const openModal = (user?: User) => {
    if (user) {
      setEditingUser(user)
      setFormData({
        phone: user.phone.replace('+91', ''),
        name: user.name,
        email: user.email,
        role: user.role as 'user' | 'admin',
        permission_tags: user.permission_tags || [],
      })
    } else {
      setEditingUser(null)
      setFormData({ phone: '', name: '', email: '', role: 'user', permission_tags: [] })
    }
    setError('')
    setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSaving(true)

    try {
      if (editingUser) {
        await apiClient.put(`/admin/users/${editingUser.id}`, {
          name: formData.name,
          email: formData.email,
          role: formData.role,
          permission_tags: formData.permission_tags,
        })
      } else {
        await apiClient.post('/admin/users', {
          phone: `+91${formData.phone}`,
          name: formData.name,
          email: formData.email,
          role: formData.role,
          permission_tags: formData.permission_tags,
        })
      }
      setShowModal(false)
      loadUsers()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save user')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteClick = (user: User) => {
    setUserToDelete(user)
    setConfirmOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!userToDelete) return
    try {
      await apiClient.delete(`/admin/users/${userToDelete.id}`)
      loadUsers()
    } catch (err) {
      console.error('Failed to delete user:', err)
    } finally {
      setConfirmOpen(false)
      setUserToDelete(null)
    }
  }

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.phone.includes(search) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <UsersIcon className="w-7 h-7 text-sage-600" />
            <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          </div>
          <p className="text-sm text-gray-500 mt-1 ml-10">Manage user accounts and permissions</p>
        </div>

        <button onClick={() => openModal()} className="btn btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add User
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users..."
          className="input pl-10"
        />
      </div>

      {/* User Cards */}
      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-sage-600" />
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="text-center py-12 text-gray-500">No users found</div>
      ) : (
        <div className="space-y-3">
          {filteredUsers.map((user) => (
            <UserCard
              key={user.id}
              user={user}
              onEdit={openModal}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      )}

      {/* User Modal */}
      <UserModal
        isOpen={showModal}
        editing={!!editingUser}
        formData={formData}
        saving={saving}
        error={error}
        onClose={() => setShowModal(false)}
        onSubmit={handleSubmit}
        onChange={setFormData}
      />

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete User"
        message={`Are you sure you want to deactivate ${userToDelete?.name || 'this user'}? This action cannot be undone.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setConfirmOpen(false)
          setUserToDelete(null)
        }}
        confirmVariant="danger"
        confirmLabel="Delete"
      />
    </div>
  )
}
