import { apiClient } from './client'
import type { Insight, InsightBlock, InsightRun } from '../types/insight'

interface ListResponse {
  success: boolean
  insights: Insight[]
}

interface InsightResponse {
  success: boolean
  insight: Insight
}

interface BlocksResponse {
  success: boolean
  blocks: InsightBlock[]
}

interface RunsResponse {
  success: boolean
  runs: InsightRun[]
}

interface RunResponse {
  success: boolean
  run: InsightRun
}

export const insightsApi = {
  list: (filter?: string, sort?: string) =>
    apiClient.get<ListResponse>('/insights', { params: { filter, sort } }).then(r => r.data),

  get: (id: string) =>
    apiClient.get<InsightResponse>(`/insights/${id}`).then(r => r.data),

  create: (data: { title?: string; description?: string; blocks?: Partial<InsightBlock>[]; permission_tags?: string[]; source_conversation_id?: string }) =>
    apiClient.post<InsightResponse>('/insights', data).then(r => r.data),

  update: (id: string, data: { title?: string; description?: string; status?: string; permission_tags?: string[] }) =>
    apiClient.put<{ success: boolean }>(`/insights/${id}`, data).then(r => r.data),

  delete: (id: string) =>
    apiClient.delete<{ success: boolean }>(`/insights/${id}`).then(r => r.data),

  updateBlocks: (id: string, blocks: Partial<InsightBlock>[]) =>
    apiClient.put<BlocksResponse>(`/insights/${id}/blocks`, { blocks }).then(r => r.data),

  listRuns: (id: string, limit?: number, offset?: number) =>
    apiClient.get<RunsResponse>(`/insights/${id}/runs`, { params: { limit, offset } }).then(r => r.data),

  getRun: (insightId: string, runId: string) =>
    apiClient.get<RunResponse>(`/insights/${insightId}/runs/${runId}`).then(r => r.data),

  duplicate: (id: string) =>
    apiClient.post<{ success: boolean; insight_id: string }>(`/insights/${id}/duplicate`).then(r => r.data),

  // SSE stream URLs (used with fetch, not axios)
  getRunStreamUrl: (id: string) => `/insights/${id}/run`,
  getBlockRunStreamUrl: (id: string, blockId: string) => `/insights/${id}/blocks/${blockId}/run`,
}
