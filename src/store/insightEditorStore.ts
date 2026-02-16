import { create } from 'zustand'
import { insightsApi } from '../api/insights'
import { useAuthStore } from './authStore'
import { BASE_PATH } from '../App'
import type { Insight, InsightBlock, BlockType, BlockExecutionState, InsightSSEEvent } from '../types/insight'

interface InsightEditorStore {
  // Insight data
  insight: Insight | null
  blocks: InsightBlock[]
  isDirty: boolean
  isLoading: boolean
  isSaving: boolean
  isRunning: boolean

  // Block execution states (keyed by block ID)
  blockStates: Record<string, BlockExecutionState>

  // Current run info
  currentRunId: string | null

  // Actions
  loadInsight: (id: string) => Promise<void>
  initNewInsight: () => void
  setTitle: (title: string) => void
  setDescription: (desc: string) => void
  addBlock: (type: BlockType, position?: number) => void
  updateBlock: (blockId: string, updates: Partial<InsightBlock>) => void
  removeBlock: (blockId: string) => void
  moveBlock: (fromIndex: number, toIndex: number) => void
  saveBlocks: () => Promise<void>
  saveInsight: () => Promise<string | null>
  runAll: (params?: Record<string, string>) => Promise<void>
  runBlock: (blockId: string, params?: Record<string, string>) => Promise<void>
  reset: () => void
}

function generateId(): string {
  return crypto.randomUUID()
}

function createEmptyBlock(type: BlockType, position: number): InsightBlock {
  return {
    id: generateId(),
    type,
    position,
    content: '',
    config: {},
    query_name: '',
    is_visible_published: true,
    is_critical: false,
  }
}

async function streamSSE(
  url: string,
  body: Record<string, any>,
  onEvent: (event: InsightSSEEvent) => void,
  signal?: AbortSignal
) {
  const token = useAuthStore.getState().token
  const apiUrl = import.meta.env.VITE_API_URL || `${BASE_PATH}/api`

  const response = await fetch(`${apiUrl}${url}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(body),
    signal,
  })

  if (!response.ok) throw new Error(`Server error ${response.status}`)

  const reader = response.body?.getReader()
  const decoder = new TextDecoder()

  if (reader) {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value)
      const lines = chunk.split('\n')

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6)
          if (data === '[DONE]') return
          if (data.startsWith('{')) {
            try {
              onEvent(JSON.parse(data))
            } catch { /* ignore parse errors */ }
          }
        }
      }
    }
  }
}

export const useInsightEditorStore = create<InsightEditorStore>((set, get) => ({
  insight: null,
  blocks: [],
  isDirty: false,
  isLoading: false,
  isSaving: false,
  isRunning: false,
  blockStates: {},
  currentRunId: null,

  loadInsight: async (id) => {
    set({ isLoading: true })
    try {
      const response = await insightsApi.get(id)
      if (response.success) {
        const insight = response.insight
        // Load block run outputs from latest run if available
        const blockStates: Record<string, BlockExecutionState> = {}
        if (insight.latest_run?.block_outputs) {
          for (const [blockId, output] of Object.entries(insight.latest_run.block_outputs)) {
            blockStates[blockId] = {
              status: output.status === 'error' ? 'error' : 'completed',
              output: output.output,
              error: output.error_message,
              duration_ms: output.duration_ms,
              sql_executed: output.sql_executed,
            }
          }
        }
        set({
          insight,
          blocks: insight.blocks || [],
          isDirty: false,
          blockStates,
        })
      }
    } catch (err) {
      console.error('Failed to load insight:', err)
    } finally {
      set({ isLoading: false })
    }
  },

  initNewInsight: () => {
    set({
      insight: {
        id: '',
        title: '',
        description: '',
        status: 'draft',
        config_id: '',
        cron_expression: '',
        cron_preset: '',
        permission_tags: [],
        source_conversation_id: '',
        created_by: '',
        last_run_at: null,
        last_run_status: '',
        created_at: '',
        updated_at: '',
      } as Insight,
      blocks: [],
      isDirty: false,
      blockStates: {},
      currentRunId: null,
    })
  },

  setTitle: (title) => {
    set((state) => ({
      insight: state.insight ? { ...state.insight, title } : null,
      isDirty: true,
    }))
  },

  setDescription: (description) => {
    set((state) => ({
      insight: state.insight ? { ...state.insight, description } : null,
      isDirty: true,
    }))
  },

  addBlock: (type, position) => {
    set((state) => {
      const blocks = [...state.blocks]
      const pos = position ?? blocks.length
      const newBlock = createEmptyBlock(type, pos)

      blocks.splice(pos, 0, newBlock)
      // Reindex positions
      blocks.forEach((b, i) => { b.position = i })

      return { blocks, isDirty: true }
    })
  },

  updateBlock: (blockId, updates) => {
    set((state) => ({
      blocks: state.blocks.map((b) =>
        b.id === blockId ? { ...b, ...updates } : b
      ),
      isDirty: true,
    }))
  },

  removeBlock: (blockId) => {
    set((state) => {
      const blocks = state.blocks.filter((b) => b.id !== blockId)
      blocks.forEach((b, i) => { b.position = i })
      const { [blockId]: _, ...rest } = state.blockStates
      return { blocks, blockStates: rest, isDirty: true }
    })
  },

  moveBlock: (fromIndex, toIndex) => {
    set((state) => {
      const blocks = [...state.blocks]
      const [moved] = blocks.splice(fromIndex, 1)
      blocks.splice(toIndex, 0, moved)
      blocks.forEach((b, i) => { b.position = i })
      return { blocks, isDirty: true }
    })
  },

  saveBlocks: async () => {
    const { insight, blocks } = get()
    if (!insight) return
    set({ isSaving: true })
    try {
      await insightsApi.updateBlocks(insight.id, blocks)
      set({ isDirty: false })
    } catch (err) {
      console.error('Failed to save blocks:', err)
    } finally {
      set({ isSaving: false })
    }
  },

  saveInsight: async () => {
    const { insight, blocks } = get()
    set({ isSaving: true })
    try {
      if (insight?.id) {
        // Update existing
        await insightsApi.update(insight.id, {
          title: insight.title,
          description: insight.description,
          permission_tags: insight.permission_tags,
        })
        await insightsApi.updateBlocks(insight.id, blocks)
        set({ isDirty: false })
        return insight.id
      } else {
        // Create new
        const title = insight?.title || 'Untitled Insight'
        const description = insight?.description || ''
        const response = await insightsApi.create({
          title,
          description,
          blocks: blocks,
        })
        if (response.success) {
          set({
            insight: response.insight,
            blocks: response.insight.blocks || blocks,
            isDirty: false,
          })
          return response.insight.id
        }
      }
    } catch (err) {
      console.error('Failed to save insight:', err)
    } finally {
      set({ isSaving: false })
    }
    return null
  },

  runAll: async (params) => {
    let { insight } = get()
    if (!insight) return

    // Auto-save if insight hasn't been persisted yet
    if (!insight.id) {
      const savedId = await get().saveInsight()
      if (!savedId) return
      insight = get().insight!
    }

    set({ isRunning: true, blockStates: {} })

    try {
      await streamSSE(
        `/insights/${insight.id}/run`,
        { parameters: params || {} },
        (event) => {
          const state = get()
          switch (event.type) {
            case 'run_started':
              set({ currentRunId: event.run_id })
              break
            case 'block_started':
              set({
                blockStates: {
                  ...state.blockStates,
                  [event.block_id]: { status: 'running' },
                },
              })
              break
            case 'block_completed':
              set({
                blockStates: {
                  ...state.blockStates,
                  [event.block_id]: {
                    status: 'completed',
                    output: event.output,
                    duration_ms: event.duration_ms,
                    sql_executed: event.sql_executed,
                  },
                },
              })
              break
            case 'block_failed':
              set({
                blockStates: {
                  ...state.blockStates,
                  [event.block_id]: {
                    status: 'error',
                    error: event.error,
                    duration_ms: event.duration_ms,
                  },
                },
              })
              break
            case 'run_completed':
              break
          }
        }
      )
    } catch (err) {
      console.error('Run failed:', err)
    } finally {
      set({ isRunning: false })
    }
  },

  runBlock: async (blockId, params) => {
    let { insight, blockStates } = get()
    if (!insight) return

    // Auto-save if insight hasn't been persisted yet
    if (!insight.id) {
      const savedId = await get().saveInsight()
      if (!savedId) return
      insight = get().insight!
      blockStates = get().blockStates
    }

    set({
      blockStates: {
        ...blockStates,
        [blockId]: { status: 'running' },
      },
    })

    try {
      await streamSSE(
        `/insights/${insight.id}/blocks/${blockId}/run`,
        { parameters: params || {} },
        (event) => {
          const state = get()
          if (event.type === 'block_completed') {
            set({
              blockStates: {
                ...state.blockStates,
                [blockId]: {
                  status: 'completed',
                  output: event.output,
                  duration_ms: event.duration_ms,
                  sql_executed: event.sql_executed,
                },
              },
            })
          } else if (event.type === 'block_failed') {
            set({
              blockStates: {
                ...state.blockStates,
                [blockId]: {
                  status: 'error',
                  error: event.error,
                  duration_ms: event.duration_ms,
                },
              },
            })
          }
        }
      )
    } catch (err) {
      console.error('Block run failed:', err)
      const errorMsg = err instanceof Error ? err.message : 'Network error'
      set({
        blockStates: {
          ...get().blockStates,
          [blockId]: { status: 'error', error: errorMsg },
        },
      })
    }
  },

  reset: () => {
    set({
      insight: null,
      blocks: [],
      isDirty: false,
      isLoading: false,
      isSaving: false,
      isRunning: false,
      blockStates: {},
      currentRunId: null,
    })
  },
}))
