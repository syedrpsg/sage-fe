import { useState, useEffect, useRef } from 'react'
import { Send, ChevronDown, TrendingUp, TrendingDown, AlertTriangle, Loader2 } from 'lucide-react'
import BrainLogo from '../shared/BrainLogo'
import DBStatus from './DBStatus'
import { chatApi } from '../../api/chat'
import type { UserPulse } from '../../types/chat'
import type { AvailableConfig } from '../../types/config'

interface EmptyStateProps {
  input: string
  setInput: (value: string) => void
  handleSubmit: (e: React.FormEvent) => void
  handleKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void
  handleSendMessage: (text: string) => void
  textareaRef: React.RefObject<HTMLTextAreaElement>
  availableConfigs: AvailableConfig[]
  configsLoaded: boolean
  selectedConfigId: string | null
  setSelectedConfig: (id: string) => void
}

function getGreeting(name: string): string {
  const hour = new Date().getHours()
  const firstName = name?.split(' ')[0] || ''
  if (hour < 12) return `Good morning${firstName ? ', ' + firstName : ''}`
  if (hour < 17) return `Good afternoon${firstName ? ', ' + firstName : ''}`
  return `Good evening${firstName ? ', ' + firstName : ''}`
}

function formatNumber(num: number): string {
  if (num >= 10000000) { const v = num / 10000000; return v === Math.floor(v) ? `${Math.floor(v)}Cr` : `${v.toFixed(1)}Cr` }
  if (num >= 100000) { const v = num / 100000; return v === Math.floor(v) ? `${Math.floor(v)}L` : `${v.toFixed(1)}L` }
  if (num >= 1000) { const v = num / 1000; return v === Math.floor(v) ? `${Math.floor(v)}K` : `${v.toFixed(1)}K` }
  return num.toLocaleString('en-IN')
}

function formatChange(change: number): { text: string; color: string; icon: 'up' | 'down' } {
  const direction = change >= 0 ? 'up' : 'down'
  const color = change >= 0 ? 'text-green-600' : 'text-red-600'
  return { text: `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`, color, icon: direction }
}

const DEFAULT_SUGGESTIONS = [
  'How are we doing with orders in Kolkata today',
  'Show top 10 customers by revenue this month',
  'Compare weekly sales for the last 8 weeks',
]

export default function EmptyState({
  input,
  setInput,
  handleSubmit,
  handleKeyDown,
  handleSendMessage,
  textareaRef,
  availableConfigs,
  configsLoaded,
  selectedConfigId,
  setSelectedConfig,
}: EmptyStateProps) {
  const [pulse, setPulse] = useState<UserPulse | null>(null)
  const [pulseLoading, setPulseLoading] = useState(true)
  const fetchedRef = useRef(false)

  useEffect(() => {
    if (fetchedRef.current) return
    fetchedRef.current = true

    chatApi.getUserPulse()
      .then((data) => {
        if (data.success) setPulse(data)
      })
      .catch(() => {
        // Pulse API failure is non-critical — fall back to static
      })
      .finally(() => setPulseLoading(false))
  }, [])

  const greeting = pulse?.user_name ? getGreeting(pulse.user_name) : 'What can I help you analyze today?'
  const suggestions = pulse?.suggestions?.length ? pulse.suggestions : DEFAULT_SUGGESTIONS
  const hasStats = pulse?.stats && pulse.stats.orders > 0

  return (
    <div className="h-full flex flex-col items-center justify-center px-4 pb-16">
      <BrainLogo size={64} variant="red" className="mb-6" />
      <h2 className="text-xl font-semibold text-gray-900 mb-2">
        {greeting}
      </h2>
      {pulse?.user_name ? (
        <p className="text-gray-500 mb-6 text-center max-w-md">
          {pulse.last_visit
            ? "Here's what's happened since you last checked in"
            : 'Ask questions about your data, run analysis, or explore insights'}
        </p>
      ) : (
        <p className="text-gray-500 mb-6 text-center max-w-md">
          Ask questions about your data, run analysis, or explore insights
        </p>
      )}

      {/* Stats strip */}
      {hasStats && (
        <div className="flex flex-wrap gap-4 justify-center mb-6">
          {[
            { label: 'Orders', value: formatNumber(pulse!.stats!.orders), change: pulse!.stats!.orders_change },
            { label: 'Revenue', value: `₹${formatNumber(pulse!.stats!.revenue)}`, change: pulse!.stats!.revenue_change },
            { label: 'AOV', value: `₹${pulse!.stats!.aov.toFixed(0)}`, change: pulse!.stats!.aov_change },
          ].map((stat) => {
            const ch = formatChange(stat.change)
            return (
              <div key={stat.label} className="bg-white border border-gray-200 rounded-xl px-5 py-3 min-w-[140px] text-center">
                <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">{stat.label}</p>
                <p className="text-lg font-semibold text-gray-900">{stat.value}</p>
                {stat.change !== 0 && (
                <div className={`flex items-center justify-center gap-1 text-xs ${ch.color}`}>
                  {ch.icon === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  <span>{ch.text}</span>
                </div>
              )}
              </div>
            )
          })}
        </div>
      )}

      {/* Anomaly alerts */}
      {pulse?.anomalies && pulse.anomalies.length > 0 && (
        <div className="w-[95%] lg:w-[85%] mb-6 space-y-2">
          {pulse.anomalies.slice(0, 3).map((anomaly, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(anomaly.message)}
              className={`w-full flex items-start gap-3 p-3 rounded-lg border text-left text-sm transition-colors hover:bg-gray-50 ${
                anomaly.severity === 'critical'
                  ? 'border-red-200 bg-red-50/50'
                  : 'border-amber-200 bg-amber-50/50'
              }`}
            >
              <AlertTriangle className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                anomaly.severity === 'critical' ? 'text-red-500' : 'text-amber-500'
              }`} />
              <span className="text-gray-700">{anomaly.message}</span>
            </button>
          ))}
        </div>
      )}

      {/* Loading skeleton for pulse */}
      {pulseLoading && (
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading your dashboard...</span>
        </div>
      )}

      {/* Config selector */}
      {configsLoaded && availableConfigs.length > 1 && (
        <div className="flex items-center gap-2 mb-4 text-sm text-gray-500">
          <span>Using:</span>
          <div className="relative">
            <select
              value={selectedConfigId || ''}
              onChange={(e) => setSelectedConfig(e.target.value)}
              className="appearance-none bg-white border border-gray-200 rounded-lg pl-3 pr-8 py-1.5 text-sm font-medium text-gray-700 cursor-pointer hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-sage-500"
            >
              {availableConfigs.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}{c.is_default ? ' (Default)' : ''}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </div>
      )}
      {configsLoaded && availableConfigs.length === 1 && (
        <div className="flex items-center gap-2 mb-4 text-sm text-gray-500">
          <span>Using:</span>
          <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-lg font-medium">
            {availableConfigs[0].name}
          </span>
        </div>
      )}

      {/* Centered chat input */}
      <form onSubmit={handleSubmit} className="w-[95%] lg:w-[85%] mb-4">
        <div className="border border-gray-200 rounded-xl bg-white p-2 flex items-end gap-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="How can I help you today?"
            className="flex-1 resize-none border-0 outline-none px-2 py-1.5 text-sm max-h-36"
            rows={1}
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="bg-sage-600 text-white rounded-lg p-2.5 hover:bg-sage-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex-shrink-0"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>

      <p className="text-xs text-gray-400 mb-6">
        Press <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-gray-500 font-mono text-[10px]">Enter</kbd> to send,{' '}
        <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-gray-500 font-mono text-[10px]">Shift + Enter</kbd> for new line
      </p>

      {/* Suggested queries */}
      <p className="text-xs text-gray-400 mb-3">
        {pulse?.anomalies?.length ? 'Or try one of these:' : 'Try one of these:'}
      </p>
      <div className="flex flex-wrap gap-2 justify-center w-[95%] lg:w-[85%]">
        {suggestions.map((query) => (
          <button
            key={query}
            onClick={() => handleSendMessage(query)}
            className="border border-gray-200 rounded-xl px-4 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-700 transition-colors text-left"
          >
            {query}
          </button>
        ))}
      </div>

      <DBStatus />
    </div>
  )
}
