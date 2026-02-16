import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Loader2, Lightbulb, Filter, SortAsc, Rss, ClipboardList, FileText } from 'lucide-react'
import { getPath } from '../App'
import { useInsightStore } from '../store/insightStore'
import { useFeedStore } from '../store/feedStore'
import { useActionStore } from '../store/actionStore'
import { useAuthStore } from '../store/authStore'
import { insightsApi } from '../api/insights'
import InsightCard from '../components/insights/InsightCard'
import ConfirmDialog from '../components/shared/ConfirmDialog'
import ContextBar from '../components/feed/ContextBar'
import FunctionSelector from '../components/feed/FunctionSelector'
import PostComposer from '../components/feed/PostComposer'
import FeedPost from '../components/feed/FeedPost'
import ShareDialog from '../components/feed/ShareDialog'
import ActionList from '../components/actions/ActionList'
import ActionDetailView from '../components/actions/ActionDetail'
import CreateActionDialog from '../components/actions/CreateActionDialog'
import type { Post, ActionItem } from '../types/insight'

// KEEP existing FILTER_TABS for reports sub-tab
const REPORT_FILTER_TABS = [
  { value: 'all', label: 'All' },
  { value: 'my', label: 'My Insights' },
  { value: 'published', label: 'Published' },
  { value: 'drafts', label: 'Drafts' },
  { value: 'scheduled', label: 'Scheduled' },
] as const

type MainTab = 'feed' | 'actions' | 'reports'

export default function Insights() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [mainTab, setMainTab] = useState<MainTab>('feed')
  const [sharePost, setSharePost] = useState<Post | null>(null)
  const [selectedAction, setSelectedAction] = useState<ActionItem | null>(null)
  const [actionSourcePost, setActionSourcePost] = useState<Post | null>(null)
  const autoSelectedRef = useRef(false)

  // Feed store
  const feed = useFeedStore()
  // Action store
  const actionStore = useActionStore()
  // Insight (reports) store
  const { insights, loaded, filter, sort, setFilter, setSort, loadInsights, removeInsight } = useInsightStore()
  const [deleteId, setDeleteId] = useState<string | null>(null)

  // Load functions on mount
  useEffect(() => {
    if (!feed.functionsLoaded) feed.loadFunctions()
  }, [])

  // Auto-select user's primary function on first visit
  useEffect(() => {
    if (autoSelectedRef.current || !feed.functionsLoaded || feed.selectedFunction) return
    const primaryFn = (user as any)?.primary_function
    if (primaryFn && feed.functions.some((f) => f.id === primaryFn || f.short_name === primaryFn)) {
      const match = feed.functions.find((f) => f.id === primaryFn || f.short_name === primaryFn)
      if (match) feed.setFunction(match.id)
    }
    autoSelectedRef.current = true
  }, [feed.functionsLoaded, feed.functions])

  // Load feed when tab is feed
  useEffect(() => {
    if (mainTab === 'feed') feed.loadFeed()
  }, [mainTab])

  // Load actions when tab is actions
  useEffect(() => {
    if (mainTab === 'actions') {
      actionStore.setFunctionId(feed.selectedFunction)
      actionStore.loadActions()
    }
  }, [mainTab])

  // Sync function selection to action store
  useEffect(() => {
    if (mainTab === 'actions') actionStore.setFunctionId(feed.selectedFunction)
  }, [feed.selectedFunction])

  // Load reports
  useEffect(() => {
    if (mainTab === 'reports' && !loaded) loadInsights()
  }, [mainTab, loaded])

  const handleCreate = () => navigate(getPath('/insights/new'))
  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await insightsApi.delete(deleteId)
      removeInsight(deleteId)
    } catch {}
    setDeleteId(null)
  }
  const handleDuplicate = async (id: string) => {
    try {
      const response = await insightsApi.duplicate(id)
      if (response.success) navigate(getPath(`/insights/${response.insight_id}/edit`))
    } catch {}
  }

  const MAIN_TABS: { value: MainTab; label: string; icon: React.ReactNode }[] = [
    { value: 'feed', label: 'Feed', icon: <Rss className="w-3.5 h-3.5" /> },
    { value: 'actions', label: 'Actions', icon: <ClipboardList className="w-3.5 h-3.5" /> },
    { value: 'reports', label: 'Reports', icon: <FileText className="w-3.5 h-3.5" /> },
  ]

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sage-50 rounded-xl flex items-center justify-center">
              <Lightbulb className="w-5 h-5 text-sage-600" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">Insights</h1>
              <p className="text-xs text-gray-500">Feed, actions, and reports</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ContextBar scope={feed.contextScope} onScopeChange={feed.setContextScope} />
            {mainTab === 'reports' && (
              <button onClick={handleCreate} className="btn btn-primary flex items-center gap-2">
                <Plus className="w-4 h-4" /> Create Report
              </button>
            )}
          </div>
        </div>

        {/* Function selector */}
        <FunctionSelector functions={feed.functions} selected={feed.selectedFunction} onSelect={feed.setFunction} />

        {/* Main tabs */}
        <div className="flex items-center gap-1 mt-3">
          {MAIN_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setMainTab(tab.value)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                mainTab === tab.value ? 'bg-sage-100 text-sage-700' : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* -- FEED TAB -- */}
        {mainTab === 'feed' && (
          <div className="max-w-2xl mx-auto">
            <PostComposer />
            {feed.isLoading && feed.posts.length === 0 ? (
              <div className="flex items-center justify-center h-40">
                <Loader2 className="w-6 h-6 animate-spin text-sage-600" />
              </div>
            ) : feed.posts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-center">
                <Rss className="w-10 h-10 text-gray-300 mb-2" />
                <p className="text-sm text-gray-500">No posts yet. Be the first to share!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {feed.posts.map((post) => (
                  <FeedPost key={post.id} post={post} onShare={setSharePost} onCreateAction={setActionSourcePost} />
                ))}
                {feed.hasMore && (
                  <button onClick={feed.loadMore} className="w-full py-2 text-xs text-sage-600 hover:bg-sage-50 rounded-lg">
                    Load more
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* -- ACTIONS TAB -- */}
        {mainTab === 'actions' && (
          <div className="max-w-3xl mx-auto">
            {selectedAction ? (
              <ActionDetailView actionId={selectedAction.id} onBack={() => setSelectedAction(null)} />
            ) : (
              <ActionList onActionClick={setSelectedAction} />
            )}
          </div>
        )}

        {/* -- REPORTS TAB -- */}
        {mainTab === 'reports' && (
          <>
            {/* Report filter sub-tabs + sort */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1">
                <Filter className="w-3.5 h-3.5 text-gray-400 mr-1" />
                {REPORT_FILTER_TABS.map((tab) => (
                  <button
                    key={tab.value}
                    onClick={() => setFilter(tab.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      filter === tab.value ? 'bg-sage-100 text-sage-700' : 'text-gray-500 hover:bg-gray-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                <SortAsc className="w-3.5 h-3.5 text-gray-400" />
                <select value={sort} onChange={(e) => setSort(e.target.value as any)}
                  className="text-xs text-gray-500 bg-transparent border-0 outline-none cursor-pointer">
                  <option value="updated_at">Last Updated</option>
                  <option value="created_at">Date Created</option>
                </select>
              </div>
            </div>

            {!loaded ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-sage-600" />
              </div>
            ) : insights.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
                  <Lightbulb className="w-8 h-8 text-gray-400" />
                </div>
                <h2 className="text-lg font-semibold text-gray-700 mb-1">No reports yet</h2>
                <p className="text-sm text-gray-500 mb-4">Create your first insight to build structured reports</p>
                <button onClick={handleCreate} className="btn btn-primary flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Create Report
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {insights.map((insight) => (
                  <InsightCard key={insight.id} insight={insight} onDelete={setDeleteId} onDuplicate={handleDuplicate} />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <ConfirmDialog isOpen={!!deleteId} title="Delete Report" message="Are you sure you want to delete this report? This action cannot be undone."
        onConfirm={handleDelete} onCancel={() => setDeleteId(null)} confirmLabel="Delete" />

      {sharePost && <ShareDialog post={sharePost} onClose={() => setSharePost(null)} />}

      {actionSourcePost && (
        <CreateActionDialog
          onClose={() => setActionSourcePost(null)}
          sourceType="post"
          sourceId={actionSourcePost.id}
          sourceContent={actionSourcePost.content}
        />
      )}
    </div>
  )
}
