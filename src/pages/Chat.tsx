import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Send, Loader2, Square, FileText, ArrowDown, Lightbulb } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { chatApi } from '../api/chat'
import { useAuthStore } from '../store/authStore'
import { useChatStore } from '../store/chatStore'
import { getPath, BASE_PATH } from '../App'
import BrainLogo from '../components/shared/BrainLogo'
import MessageBubble from '../components/chat/MessageBubble'
import { markdownComponents } from '../components/chat/markdownRenderers'
import StreamError from '../components/chat/StreamError'
import DBStatus from '../components/chat/DBStatus'
import ToolPipeline from '../components/chat/ToolPipeline'
import StreamingStatus from '../components/chat/StreamingStatus'
import SuggestionChips from '../components/chat/SuggestionChips'
import ChartBlock from '../components/chat/ChartBlock'
import KPICards from '../components/chat/KPICards'
import EmptyState from '../components/chat/EmptyState'
import ArtifactsPanel from '../components/chat/ArtifactsPanel'
import type { Artifact } from '../components/chat/ArtifactsPanel'
import PromotionDialog from '../components/insights/PromotionDialog'
import ShareToFeedDialog from '../components/chat/ShareToFeedDialog'
import { apiClient } from '../api/client'
import { feedApi } from '../api/feed'
import type { Message, ToolBlock, StreamMetadata, ChartConfig } from '../types/chat'

// Smart title: strip filler words, capitalize, truncate
function generateSmartTitle(text: string): string {
  let t = text
    .replace(/^(can you |please |i want to |show me |tell me |give me |what('s| is| are) (the |our )?|how (are|is|do|did|many|much) (we |the )?)/i, '')
    .replace(/\?$/, '')
    .trim()
  t = t.charAt(0).toUpperCase() + t.slice(1)
  if (t.length > 50) {
    t = t.slice(0, 50).replace(/\s+\S*$/, '')
  }
  return t || text.slice(0, 50)
}

export default function Chat() {
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const { token } = useAuthStore()
  const {
    setActive, addConversation, updateConversationTitle, loadConversations, loaded,
    availableConfigs, configsLoaded, loadAvailableConfigs, selectedConfigId, setSelectedConfig,
  } = useChatStore()

  const [messages, setMessages] = useState<Message[]>([])
  const [conversationConfigId, setConversationConfigId] = useState<string | null>(null)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [streaming, setStreaming] = useState(false)
  const [streamingContent, setStreamingContent] = useState('')
  const [streamError, setStreamError] = useState(false)
  const [streamingToolBlocks, setStreamingToolBlocks] = useState<ToolBlock[]>([])
  const [streamingCharts, setStreamingCharts] = useState<ChartConfig[]>([])
  const [, setStreamingMetadata] = useState<StreamMetadata | null>(null)
  const [lastFailedMessage, setLastFailedMessage] = useState('')
  const [artifactsPanelOpen, setArtifactsPanelOpen] = useState(false)
  const [artifacts, setArtifacts] = useState<Artifact[]>([])
  const [showScrollButton, setShowScrollButton] = useState(false)
  const [promotionOpen, setPromotionOpen] = useState(false)
  const [promotionData, setPromotionData] = useState<any>(null)
  const [promotionLoading, setPromotionLoading] = useState(false)
  const [shareToFeedOpen, setShareToFeedOpen] = useState(false)
  const [shareToFeedPreview, setShareToFeedPreview] = useState<{ summary: string; detected_function: string } | null>(null)
  const [shareToFeedLoading, setShareToFeedLoading] = useState(false)
  const [streamContext, setStreamContext] = useState<string | null>(null)
  const [streamTeaser, setStreamTeaser] = useState<string | null>(null)
  const [responseDuration, setResponseDuration] = useState<number | null>(null)
  const streamStartTimeRef = useRef<number>(0)
  const skipLoadRef = useRef(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)
  const userScrolledUpRef = useRef(false)

  // Load conversations and available configs on mount
  useEffect(() => {
    if (!loaded) {
      loadConversations()
    }
    if (!configsLoaded) {
      loadAvailableConfigs()
    }
  }, [loaded, configsLoaded])

  // Sync active conversation with route param
  useEffect(() => {
    // When navigating from /chat to /chat/:id after creating a new conversation,
    // skipLoadRef is true — do NOT abort the in-flight stream we just started.
    if (skipLoadRef.current) {
      skipLoadRef.current = false
      setActive(id || null)
      return
    }

    // Abort any in-flight stream when genuinely switching conversations
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
      setStreaming(false)
      setStreamingContent('')
      setStreamingToolBlocks([])
      setStreamingCharts([])
      setStreamContext(null)
      setStreamTeaser(null)
    }

    setActive(id || null)
    setLoadError(null)
    if (id) {
      loadConversation(id)
    } else {
      setMessages([])
      setArtifacts([])
    }
  }, [id])

  // Track if user has scrolled up (so we don't hijack their position)
  useEffect(() => {
    const container = scrollContainerRef.current
    if (!container) return
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container
      const scrolledUp = scrollHeight - scrollTop - clientHeight > 150
      userScrolledUpRef.current = scrolledUp
      setShowScrollButton(scrolledUp)
    }
    container.addEventListener('scroll', handleScroll, { passive: true })
    return () => container.removeEventListener('scroll', handleScroll)
  }, [])

  // Detect current streaming phase
  const hasToolResult = streamingToolBlocks.some(b => b.type === 'tool_result')
  const hasExecutingTool = streamingToolBlocks.some(b => b.type === 'tool_call' && b.status === 'executing')
  const streamPhase: 'thinking' | 'executing' | 'analyzing' =
    hasToolResult && !hasExecutingTool ? 'analyzing'
    : hasExecutingTool ? 'executing'
    : 'thinking'

  // Show status text whenever streaming with no text content yet
  const showStatusText = streaming && !streamingContent

  // Auto-scroll on any content change — messages, streaming text, tool blocks, charts
  useEffect(() => {
    if (!userScrolledUpRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, streamingContent, streamingToolBlocks, streamingCharts])

  // Always scroll when a new user message is sent (reset scroll lock)
  useEffect(() => {
    if (streaming) {
      userScrolledUpRef.current = false
      setShowScrollButton(false)
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [streaming])

  const scrollToBottom = useCallback(() => {
    userScrolledUpRef.current = false
    setShowScrollButton(false)
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      const maxHeight = 6 * 24 // ~6 lines
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, maxHeight)}px`
    }
  }, [input])

  const loadConversation = async (convId: string) => {
    setLoading(true)
    setLoadError(null)
    try {
      const response = await chatApi.getConversation(convId)
      if (response.success) {
        const msgs = (response.conversation.messages || []).map((msg: any) => ({
          ...msg,
          tool_blocks: msg.tool_blocks || undefined,
          charts: msg.charts || undefined,
          metadata: msg.metadata || undefined,
        }))
        setMessages(msgs)
        setConversationConfigId(response.conversation.model_config_id || null)
      } else {
        setLoadError('Failed to load conversation')
      }
    } catch (err: any) {
      console.error('Failed to load conversation:', err)
      const status = err?.response?.status
      if (status === 404) {
        setLoadError('Conversation not found')
      } else if (status === 401) {
        // Auth interceptor will handle redirect
        return
      } else {
        setLoadError('Failed to load conversation. Check your connection and try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSendMessage = async (content: string) => {
    const messageContent = content.trim()
    if (!messageContent || streaming) return

    setStreamError(false)
    let conversationId = id

    // If no conversation, create one first
    if (!conversationId) {
      const conversation = await addConversation()
      if (!conversation) return
      conversationId = conversation.id
      skipLoadRef.current = true
      navigate(getPath(`/chat/${conversationId}`), { replace: true })
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: messageContent,
      created_at: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setStreaming(true)
    setStreamingContent('')
    setStreamingToolBlocks([])
    setStreamingCharts([])
    setStreamingMetadata(null)
    setStreamContext(null)
    setStreamTeaser(null)
    setLastFailedMessage(messageContent)
    setResponseDuration(null)
    streamStartTimeRef.current = Date.now()

    // Create AbortController for cancel support
    const controller = new AbortController()
    abortControllerRef.current = controller

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL || `${BASE_PATH}/api`}/chat/conversations/${conversationId}/messages`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ content: messageContent }),
          signal: controller.signal,
        }
      )

      if (!response.ok) {
        const errBody = await response.text()
        console.error('Stream response error:', response.status, errBody)
        throw new Error(`Server error ${response.status}`)
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let fullContent = ''
      const toolBlocks: ToolBlock[] = []
      const chartConfigs: ChartConfig[] = []
      let metadataEvent: StreamMetadata | null = null
      let tokenBreakdown: StreamMetadata['token_breakdown'] | undefined
      const collectedArtifacts: Artifact[] = []
      let lineBuffer = ''

      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          lineBuffer += decoder.decode(value, { stream: true })
          const lines = lineBuffer.split('\n')
          // Keep the last element (may be incomplete) in the buffer
          lineBuffer = lines.pop() || ''

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6)
              if (data === '[DONE]') {
                break
              }

              // Try structured JSON event (tools mode)
              if (data.startsWith('{')) {
                try {
                  const event = JSON.parse(data)
                  switch (event.type) {
                    case 'text':
                      fullContent += event.content
                      setStreamingContent(fullContent)
                      break
                    case 'chart_data':
                      // Store chart config for rendering
                      if (event.chart_config) {
                        chartConfigs.push(event.chart_config)
                        setStreamingCharts([...chartConfigs])
                      }
                      // Also add to tool blocks for pipeline display
                      toolBlocks.push(event as ToolBlock)
                      setStreamingToolBlocks([...toolBlocks])
                      break
                    case 'token_breakdown':
                      tokenBreakdown = event as StreamMetadata['token_breakdown']
                      break
                    case 'metadata':
                      metadataEvent = { ...event, token_breakdown: tokenBreakdown || event.token_breakdown } as StreamMetadata
                      setStreamingMetadata(metadataEvent)
                      break
                    case 'tool_result': {
                      toolBlocks.push(event as ToolBlock)
                      setStreamingToolBlocks([...toolBlocks])
                      // Collect file artifacts from tool results
                      const output = event.output || ''
                      const metaMatch = output.match(/\[meta:file=([^,\]]+)(?:,size=(\d+))?\]/)
                      if (metaMatch) {
                        collectedArtifacts.push({
                          name: metaMatch[1],
                          size: metaMatch[2] ? parseInt(metaMatch[2]) : undefined,
                          rows: event.row_count,
                          data: output.replace(/\[meta:[^\]]+\]/g, '').trim(),
                        })
                      } else if (event.tool === 'query_clickhouse' && event.row_count) {
                        collectedArtifacts.push({
                          name: `query_result_${toolBlocks.length}.csv`,
                          rows: event.row_count,
                          data: output,
                        })
                      }
                      break
                    }
                    case 'thinking_delta': {
                      // Live-stream thinking text into the latest thinking block
                      let lastThinkingIdx = -1
                      for (let i = toolBlocks.length - 1; i >= 0; i--) {
                        if (toolBlocks[i].type === 'thinking') { lastThinkingIdx = i; break }
                      }
                      if (lastThinkingIdx >= 0) {
                        toolBlocks[lastThinkingIdx].content = (toolBlocks[lastThinkingIdx].content || '') + event.content
                        setStreamingToolBlocks([...toolBlocks])
                      } else {
                        toolBlocks.push({ type: 'thinking', content: event.content } as ToolBlock)
                        setStreamingToolBlocks([...toolBlocks])
                      }
                      break
                    }
                    case 'stream_context':
                      setStreamContext(event.content || null)
                      break
                    case 'stream_teaser':
                      setStreamTeaser(event.content || null)
                      break
                    default:
                      // thinking (full), tool_call
                      if (event.type === 'thinking') {
                        let existingIdx = -1
                        for (let i = toolBlocks.length - 1; i >= 0; i--) {
                          if (toolBlocks[i].type === 'thinking') { existingIdx = i; break }
                        }
                        if (existingIdx >= 0) {
                          toolBlocks[existingIdx].content = event.content
                          setStreamingToolBlocks([...toolBlocks])
                        } else {
                          toolBlocks.push(event as ToolBlock)
                          setStreamingToolBlocks([...toolBlocks])
                        }
                      } else {
                        toolBlocks.push(event as ToolBlock)
                        setStreamingToolBlocks([...toolBlocks])
                      }
                      break
                  }
                } catch {
                  // Not valid JSON, treat as plain text
                  fullContent += data
                  setStreamingContent(fullContent)
                }
              } else {
                // Plain text chunk (no-tools mode, backward compatible)
                fullContent += data
                setStreamingContent(fullContent)
              }
            }
          }
        }
        // Process any remaining buffered content after stream ends
        if (lineBuffer.trim()) {
          const line = lineBuffer.trim()
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data !== '[DONE]' && data.startsWith('{')) {
              try {
                const event = JSON.parse(data)
                if (event.type === 'text') {
                  fullContent += event.content
                  setStreamingContent(fullContent)
                }
              } catch {
                // Incomplete JSON at end of stream — ignore
              }
            }
          }
        }
      }

      // Collect artifacts
      if (collectedArtifacts.length > 0) {
        setArtifacts(prev => [...prev, ...collectedArtifacts])
      }

      // Add assistant message
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: fullContent,
        created_at: new Date().toISOString(),
        tool_blocks: toolBlocks.length > 0 ? toolBlocks : undefined,
        metadata: metadataEvent || undefined,
        charts: chartConfigs.length > 0 ? chartConfigs : undefined,
      }
      setMessages((prev) => [...prev, assistantMessage])

      // Auto-title: after first exchange, set smart title from user's first message
      if (messages.length === 0 && conversationId) {
        const title = generateSmartTitle(messageContent)
        try {
          await chatApi.updateTitle(conversationId, title)
          updateConversationTitle(conversationId, title)
        } catch {
          // title update is best-effort
        }
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        // User cancelled — handled in handleCancel
        return
      }
      console.error('Failed to send message:', err)
      setStreamError(true)
    } finally {
      setStreaming(false)
      setStreamingContent('')
      setStreamingToolBlocks([])
      setStreamingCharts([])
      abortControllerRef.current = null
      if (streamStartTimeRef.current) {
        setResponseDuration(Date.now() - streamStartTimeRef.current)
      }
    }
  }

  const handleCancel = () => {
    abortControllerRef.current?.abort()
    const partial: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: streamingContent + '\n\n*[Response cancelled]*',
      created_at: new Date().toISOString(),
      tool_blocks: streamingToolBlocks.length > 0 ? streamingToolBlocks : undefined,
    }
    setMessages(prev => [...prev, partial])
    setStreaming(false)
    setStreamingContent('')
    setStreamingToolBlocks([])
    setStreamingCharts([])
    abortControllerRef.current = null
  }

  const handleRegenerate = () => {
    // Find the last user message
    const lastUserMsgIndex = [...messages].reverse().findIndex(m => m.role === 'user')
    if (lastUserMsgIndex === -1) return
    const actualIndex = messages.length - 1 - lastUserMsgIndex
    const lastUserMsg = messages[actualIndex]

    // Remove last assistant message (and the user message we'll re-send)
    setMessages(prev => prev.slice(0, actualIndex))
    handleSendMessage(lastUserMsg.content)
  }

  const handleRetry = () => {
    if (lastFailedMessage) {
      setMessages((prev) => prev.slice(0, -1))
      handleSendMessage(lastFailedMessage)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleSendMessage(input)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage(input)
    }
  }

  // Save as Insight handler
  const handleSaveAsInsight = async () => {
    if (!id) return
    setPromotionOpen(true)
    setPromotionLoading(true)
    setPromotionData(null)
    try {
      const response = await apiClient.post('/insights/from-chat', { conversation_id: id })
      if (response.data.success) {
        setPromotionData(response.data)
      }
    } catch (err) {
      console.error('Failed to extract insight:', err)
    } finally {
      setPromotionLoading(false)
    }
  }

  // Share to Feed handler
  const handleShareToFeed = async () => {
    if (!id) return
    setShareToFeedOpen(true)
    setShareToFeedLoading(true)
    setShareToFeedPreview(null)
    try {
      const res = await feedApi.previewChatSummary({ conversation_id: id })
      if (res.success) {
        setShareToFeedPreview({ summary: res.summary, detected_function: res.detected_function })
      }
    } catch (err) {
      console.error('Failed to preview chat summary:', err)
    } finally {
      setShareToFeedLoading(false)
    }
  }

  // Show "Save as Insight" when there are 2+ assistant messages
  const assistantMsgCount = messages.filter(m => m.role === 'assistant').length
  const canPromoteToInsight = !!id && assistantMsgCount >= 2 && !streaming
  const canShareToFeed = !!id && assistantMsgCount >= 1 && !streaming

  // Get the last assistant message's suggestions
  const lastAssistantMsg = [...messages].reverse().find(m => m.role === 'assistant')
  const suggestions = lastAssistantMsg?.metadata?.suggestions

  // Empty state — no conversation selected and no route param
  if (!id) {
    return (
      <EmptyState
        input={input}
        setInput={setInput}
        handleSubmit={handleSubmit}
        handleKeyDown={handleKeyDown}
        handleSendMessage={handleSendMessage}
        textareaRef={textareaRef}
        availableConfigs={availableConfigs}
        configsLoaded={configsLoaded}
        selectedConfigId={selectedConfigId}
        setSelectedConfig={setSelectedConfig}
      />
    )
  }

  return (
    <div className="h-full flex flex-col relative">
      {/* Artifacts panel */}
      <ArtifactsPanel
        artifacts={artifacts}
        open={artifactsPanelOpen}
        onClose={() => setArtifactsPanelOpen(false)}
      />

      {/* Messages */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto">
        <div className="w-full lg:w-[85%] mx-auto px-4 md:px-6 py-4 space-y-4">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-sage-600" />
            </div>
          ) : loadError ? (
            <div className="flex flex-col items-center justify-center h-64 text-center px-4">
              <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-gray-700 font-medium mb-1">{loadError}</p>
              <p className="text-sm text-gray-400 mb-4">The conversation could not be loaded.</p>
              <div className="flex gap-3">
                {id && (
                  <button
                    onClick={() => loadConversation(id)}
                    className="px-4 py-2 text-sm bg-sage-600 text-white rounded-lg hover:bg-sage-700 transition-colors"
                  >
                    Try again
                  </button>
                )}
                <button
                  onClick={() => navigate(getPath('/chat'))}
                  className="px-4 py-2 text-sm border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  New conversation
                </button>
              </div>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-500">
              <BrainLogo size={48} variant="red" className="mb-4" />
              <p>Start a conversation with Sage AI</p>
            </div>
          ) : (
            <>
              {messages.map((msg, idx) => (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  onRegenerate={handleRegenerate}
                  onShareToFeed={msg.role === 'assistant' && canShareToFeed ? handleShareToFeed : undefined}
                  isLast={idx === messages.length - 1}
                />
              ))}

              {/* Suggestion chips below last assistant message */}
              {!streaming && suggestions && suggestions.length > 0 && (
                <SuggestionChips
                  suggestions={suggestions}
                  onSelect={(text) => handleSendMessage(text)}
                />
              )}

              {/* Streaming message */}
              {streaming && (streamingContent || streamingToolBlocks.length > 0 || streamingCharts.length > 0) && (
                <div className="group stream-fade-in">
                  {streamingToolBlocks.length > 0 && (
                    <ToolPipeline blocks={streamingToolBlocks} isStreaming />
                  )}
                  {streamingCharts.map((chart, i) => (
                    chart.chart_type === 'kpi_cards' ? (
                      <KPICards key={i} data={chart.data as any} title={chart.title} />
                    ) : (
                      <ChartBlock key={i} config={chart} />
                    )
                  ))}

                  <StreamingStatus
                    streamPhase={streamPhase}
                    streamContext={streamContext}
                    streamTeaser={streamTeaser}
                    toolBlockCount={streamingToolBlocks.length}
                    showStatusText={showStatusText}
                  />

                  {streamingContent && (
                    <div className="prose max-w-none">
                      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>{streamingContent}</ReactMarkdown>
                      <span className="streaming-cursor text-gray-400" />
                    </div>
                  )}
                </div>
              )}

              {/* Initial thinking — before any streaming events arrive */}
              {streaming && !streamingContent && streamingToolBlocks.length === 0 && streamingCharts.length === 0 && (
                <StreamingStatus
                  streamPhase="thinking"
                  streamContext={null}
                  streamTeaser={null}
                  toolBlockCount={0}
                  showStatusText={true}
                />
              )}

              {/* Response duration label */}
              {!streaming && responseDuration && messages.length > 0 && messages[messages.length - 1].role === 'assistant' && (
                <p className="text-[11px] text-gray-400 mt-1">
                  Responded in {responseDuration < 1000
                    ? `${responseDuration}ms`
                    : `${(responseDuration / 1000).toFixed(1)}s`}
                </p>
              )}

              {/* Stream error */}
              {streamError && !streaming && <StreamError onRetry={handleRetry} />}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Scroll-to-bottom FAB */}
        {showScrollButton && (
          <button
            onClick={scrollToBottom}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white border border-gray-200 shadow-lg rounded-full p-2 hover:bg-gray-50 transition-all z-10"
            title="Scroll to bottom"
          >
            <ArrowDown className="w-4 h-4 text-gray-500" />
          </button>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 bg-white p-3 md:p-4">
        <div className="w-full lg:w-[85%] mx-auto">
          <form onSubmit={handleSubmit}>
            <div className="border border-gray-200 rounded-xl bg-white p-2 flex items-end gap-2">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="How can I help you today?"
                className="flex-1 resize-none border-0 outline-none px-2 py-1.5 text-sm max-h-36"
                rows={1}
                disabled={streaming}
              />
              {streaming ? (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="bg-gray-600 text-white rounded-lg p-2 hover:bg-gray-700 transition-colors flex-shrink-0"
                  title="Stop generating"
                >
                  <Square className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="bg-sage-600 text-white rounded-lg p-2 hover:bg-sage-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex-shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              )}
            </div>
          </form>

          <div className="flex items-center justify-between mt-1.5">
            <div>
              {(() => {
                const configName = availableConfigs.find(
                  (c) => c.id === conversationConfigId
                )?.name
                return configName ? (
                  <p className="text-xs text-gray-400 ml-1">
                    Using <span className="font-medium text-gray-500">{configName}</span>
                  </p>
                ) : null
              })()}
            </div>
            <div className="flex items-center gap-2">
              {canPromoteToInsight && (
                <button
                  onClick={handleSaveAsInsight}
                  className="flex items-center gap-1 text-xs text-gray-400 hover:text-sage-600"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  Save as Insight
                </button>
              )}
              {artifacts.length > 0 && (
                <button
                  onClick={() => setArtifactsPanelOpen(!artifactsPanelOpen)}
                  className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Artifacts ({artifacts.length})
                </button>
              )}
            </div>
          </div>
          <DBStatus />
        </div>
      </div>

      {/* Save as Insight dialog */}
      <PromotionDialog
        isOpen={promotionOpen}
        onClose={() => setPromotionOpen(false)}
        data={promotionData}
        loading={promotionLoading}
      />

      {/* Share to Feed dialog */}
      <ShareToFeedDialog
        isOpen={shareToFeedOpen}
        onClose={() => setShareToFeedOpen(false)}
        conversationId={id || null}
        preview={shareToFeedPreview}
        loading={shareToFeedLoading}
      />
    </div>
  )
}
