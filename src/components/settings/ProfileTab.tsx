import { useState, useEffect } from 'react'
import { RefreshCw, Loader2, Brain, Target, BarChart3, Sparkles } from 'lucide-react'
import { profileApi } from '../../api/profile'
import type { UserProfile } from '../../types/profile'

const TOPIC_COLORS: Record<string, string> = {
  revenue: 'bg-emerald-100 text-emerald-800',
  operations: 'bg-blue-100 text-blue-800',
  users: 'bg-purple-100 text-purple-800',
  complaints: 'bg-red-100 text-red-800',
  products: 'bg-amber-100 text-amber-800',
}

const QUESTION_TYPE_LABELS: Record<string, string> = {
  operational: 'Operational',
  diagnostic: 'Diagnostic',
  strategic: 'Strategic',
  exploratory: 'Exploratory',
}

const QUESTION_TYPE_COLORS: Record<string, string> = {
  operational: 'bg-blue-500',
  diagnostic: 'bg-amber-500',
  strategic: 'bg-purple-500',
  exploratory: 'bg-emerald-500',
}

export default function ProfileTab() {
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [activityCount, setActivityCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    loadProfile()
  }, [])

  async function loadProfile() {
    try {
      const data = await profileApi.getProfile()
      if (data.success) {
        setProfile(data.profile)
        setActivityCount(data.activity_count)
        // Auto-generate profile if enough activity but no profile yet
        if (!data.profile && data.activity_count >= 20) {
          setLoading(false)
          await autoRefresh()
          return
        }
      }
    } catch (err) {
      console.error('Failed to load profile:', err)
    } finally {
      setLoading(false)
    }
  }

  async function autoRefresh() {
    setRefreshing(true)
    try {
      const data = await profileApi.refreshProfile()
      if (data.success) {
        setProfile(data.profile)
      }
    } catch (err) {
      console.error('Failed to auto-refresh profile:', err)
    } finally {
      setRefreshing(false)
    }
  }

  async function handleRefresh() {
    setRefreshing(true)
    try {
      const data = await profileApi.refreshProfile()
      if (data.success) {
        setProfile(data.profile)
      }
    } catch (err) {
      console.error('Failed to refresh profile:', err)
    } finally {
      setRefreshing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-sage-600" />
      </div>
    )
  }

  // Show loading while auto-refreshing a profile that hasn't been generated yet
  if (refreshing && !profile) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-sage-600 mx-auto mb-3" />
          <p className="text-sm text-gray-500">Building your profile...</p>
        </div>
      </div>
    )
  }

  const messageCount = activityCount || profile?.total_messages || 0
  const insufficientData = messageCount < 20 && (!profile || profile.total_messages < 20)

  if (insufficientData) {
    return (
      <div className="py-12">
        <div className="text-center">
          <Brain className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Your Strategic Fingerprint</h2>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">
            Keep using Sage to build your profile. We need at least 20 conversations to identify your leadership patterns.
          </p>
          <div className="w-full max-w-xs mx-auto bg-gray-100 rounded-full h-2">
            <div
              className="bg-sage-500 rounded-full h-2 transition-all"
              style={{ width: `${Math.min(100, (messageCount / 20) * 100)}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-2">
            {messageCount} / 20 messages
          </p>
        </div>
      </div>
    )
  }

  if (!profile) return null

  const topicDist = profile.decision_patterns?.topic_distribution || {}
  const totalTopicCount = Object.values(topicDist).reduce((a, b) => a + b, 0)
  const questionDist = profile.question_type_distribution || {}
  const totalQuestionCount = Object.values(questionDist).reduce((a, b) => a + b, 0)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Your Strategic Fingerprint</h2>
          <p className="text-sm text-gray-500 mt-1">
            Based on {profile.total_messages} messages across {profile.total_conversations} conversations
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Section 1: Focus Map */}
      <section className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Target className="w-5 h-5 text-sage-600" />
          <h2 className="text-lg font-semibold text-gray-900">Focus Map</h2>
        </div>

        {/* Topic distribution bars */}
        <div className="space-y-3 mb-6">
          {Object.entries(topicDist)
            .sort(([, a], [, b]) => b - a)
            .map(([topic, count]) => {
              const pct = totalTopicCount > 0 ? (count / totalTopicCount) * 100 : 0
              return (
                <div key={topic}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700 capitalize">{topic}</span>
                    <span className="text-gray-400">{pct.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div
                      className={`h-2.5 rounded-full transition-all ${TOPIC_COLORS[topic]?.split(' ')[0] || 'bg-gray-400'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
        </div>

        {/* Entities & Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {profile.top_entities.length > 0 && (
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">Top Entities</p>
              <div className="flex flex-wrap gap-2">
                {profile.top_entities.map((entity) => (
                  <span key={entity} className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm">
                    {entity}
                  </span>
                ))}
              </div>
            </div>
          )}
          {profile.top_metrics.length > 0 && (
            <div>
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">Top Metrics</p>
              <div className="flex flex-wrap gap-2">
                {profile.top_metrics.map((metric) => (
                  <span key={metric} className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-lg text-sm">
                    {metric}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section 2: Decision Patterns */}
      <section className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-5 h-5 text-sage-600" />
          <h2 className="text-lg font-semibold text-gray-900">Decision Patterns</h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(questionDist)
            .sort(([, a], [, b]) => b - a)
            .map(([qtype, count]) => {
              const pct = totalQuestionCount > 0 ? (count / totalQuestionCount) * 100 : 0
              return (
                <div key={qtype} className="text-center p-4 rounded-xl bg-gray-50">
                  <div className={`w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center ${QUESTION_TYPE_COLORS[qtype] || 'bg-gray-400'}`}>
                    <span className="text-white text-sm font-bold">{pct.toFixed(0)}%</span>
                  </div>
                  <p className="text-sm font-medium text-gray-700">
                    {QUESTION_TYPE_LABELS[qtype] || qtype}
                  </p>
                  <p className="text-xs text-gray-400">{count} queries</p>
                </div>
              )
            })}
        </div>
      </section>

      {/* Section 3: Leadership Archetype */}
      {profile.archetype && (
        <section className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-sage-600" />
            <h2 className="text-lg font-semibold text-gray-900">Leadership Archetype</h2>
          </div>

          <div className="flex items-start gap-6">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-1">{profile.archetype}</h3>
              <p className="text-gray-600 text-sm mb-3">{profile.archetype_description}</p>
              <p className="text-xs text-gray-400">{profile.archetype_reasoning}</p>
            </div>
            <div className="text-center flex-shrink-0">
              <div className="relative w-16 h-16">
                <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="3"
                  />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#0d9668"
                    strokeWidth="3"
                    strokeDasharray={`${profile.archetype_confidence * 100}, 100`}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-gray-900">
                  {(profile.archetype_confidence * 100).toFixed(0)}%
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-1">Confidence</p>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
