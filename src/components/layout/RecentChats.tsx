import { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import clsx from 'clsx'
import { formatDistanceToNow } from 'date-fns'
import { useChatStore } from '../../store/chatStore'
import { getPath } from '../../App'

interface RecentChatsProps {
  onNavigate?: () => void
}

export default function RecentChats({ onNavigate }: RecentChatsProps) {
  const { conversations, loaded, loadConversations, removeConversation } =
    useChatStore()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (!loaded) {
      loadConversations()
    }
  }, [loaded])

  const handleClick = (id: string) => {
    navigate(getPath(`/chat/${id}`))
    onNavigate?.()
  }

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    const wasActive = activePath === getPath(`/chat/${id}`)
    await removeConversation(id)
    if (wasActive) {
      navigate(getPath('/chat'))
    }
  }

  const activePath = location.pathname

  return (
    <div className="px-3 py-2">
      <p className="text-xs text-gray-400 font-semibold tracking-wider uppercase px-3 mb-2">
        Recent Chats
      </p>
      <div className="space-y-0.5">
        {conversations.map((conv) => {
          const isActive = activePath === getPath(`/chat/${conv.id}`)

          return (
            <div
              key={conv.id}
              onClick={() => handleClick(conv.id)}
              className={clsx(
                'group flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors',
                isActive ? 'bg-sage-50 text-sage-600' : 'hover:bg-gray-100 text-gray-700'
              )}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm truncate">{conv.title || 'New Chat'}</p>
                <p className="text-xs text-gray-400">
                  {conv.updated_at ? formatDistanceToNow(new Date(conv.updated_at), { addSuffix: true }) : 'just now'}
                </p>
              </div>
              <button
                onClick={(e) => handleDelete(e, conv.id)}
                className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-100 rounded flex-shrink-0 transition-opacity"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-500" />
              </button>
            </div>
          )
        })}
        {loaded && conversations.length === 0 && (
          <p className="text-xs text-gray-400 px-3 py-2">No conversations yet</p>
        )}
      </div>
    </div>
  )
}
