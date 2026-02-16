import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { MessageCircle, Share2, User, ClipboardList } from 'lucide-react'
import { socialApi } from '../../api/social'
import type { Post, ReactionType } from '../../types/insight'
import { markdownComponents } from '../chat/markdownRenderers'
import ReactionBar from './ReactionBar'
import CommentThread from './CommentThread'
import BrainLogo from '../shared/BrainLogo'

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

const TYPE_LABELS: Record<string, string> = {
  daily_summary: 'Daily Summary',
  daily_summary_draft: 'Draft Summary',
  shared_report: 'Shared Report',
  shared_chat: 'Shared Analysis',
  cross_post: 'Cross-Post',
  action_update: 'Action Update',
  metric_alert: 'Metric Alert',
  manual: 'Post',
}

interface Props {
  post: Post
  onShare?: (post: Post) => void
  onCreateAction?: (post: Post) => void
}

export default function FeedPost({ post, onShare, onCreateAction }: Props) {
  const [showComments, setShowComments] = useState(false)
  const [reactions, setReactions] = useState(post.reactions)

  const handleReact = async (reaction: ReactionType) => {
    // Optimistic update
    setReactions((prev) => {
      const current = prev?.[reaction] || { count: 0, reacted: false }
      return {
        ...prev,
        [reaction]: {
          count: current.reacted ? current.count - 1 : current.count + 1,
          reacted: !current.reacted,
        },
      }
    })
    await socialApi.toggleReaction({ target_type: 'post', target_id: post.id, reaction })
  }

  const isDailySummary = post.post_type === 'daily_summary' || post.post_type === 'daily_summary_draft'
  const dailySummaryDate = isDailySummary
    ? new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : ''

  return (
    <div className={`bg-white rounded-xl border p-4 ${isDailySummary ? 'border-sage-200 ring-1 ring-sage-100' : 'border-gray-200'}`}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        {isDailySummary ? (
          <div className="w-8 h-8 bg-sage-100 rounded-full flex items-center justify-center">
            <BrainLogo size={18} variant="red" />
          </div>
        ) : (
          <div className="w-8 h-8 bg-sage-100 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-sage-600" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-900">
              {isDailySummary ? `Daily Briefing — ${dailySummaryDate}` : (post.author_name || 'System')}
            </span>
            {post.post_type !== 'manual' && !isDailySummary && (
              <span className="text-[10px] font-medium text-sage-600 bg-sage-50 px-1.5 py-0.5 rounded">
                {TYPE_LABELS[post.post_type] || post.post_type}
              </span>
            )}
            {post.post_type === 'daily_summary_draft' && (
              <span className="text-[10px] font-medium text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">
                Pending Review
              </span>
            )}
          </div>
          <span className="text-[10px] text-gray-400">{timeAgo(post.created_at)}</span>
        </div>
        {post.is_pinned && (
          <span className="text-[10px] font-medium text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">Pinned</span>
        )}
      </div>

      {/* Content */}
      <div className="text-sm text-gray-700 prose prose-sm max-w-none mb-3">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
          {post.content}
        </ReactMarkdown>
      </div>

      {/* Actions bar */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
        <ReactionBar reactions={reactions} onReact={handleReact} />
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded-lg hover:bg-gray-50"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            {post.comment_count > 0 && <span>{post.comment_count}</span>}
          </button>
          {onCreateAction && (
            <button
              onClick={() => onCreateAction(post)}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded-lg hover:bg-gray-50"
              title="Create action from this post"
            >
              <ClipboardList className="w-3.5 h-3.5" />
            </button>
          )}
          {onShare && (
            <button
              onClick={() => onShare(post)}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded-lg hover:bg-gray-50"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Comments */}
      {showComments && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <CommentThread targetType="post" targetId={post.id} />
        </div>
      )}
    </div>
  )
}
