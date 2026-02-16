export interface ToolBlock {
  type: 'thinking' | 'thinking_delta' | 'tool_call' | 'tool_result' | 'chart_data' | 'stream_context' | 'stream_teaser'
  content?: string
  tool?: string
  input?: Record<string, any>
  output?: string
  step_index?: number
  step_title?: string
  status?: 'executing' | 'completed' | 'error'
  duration_ms?: number
  row_count?: number
  chart_config?: ChartConfig
}

export interface ChartConfig {
  chart_type: string
  title: string
  subtitle?: string
  data: Record<string, any>[]
  x_key?: string
  y_keys?: string[]
  colors?: string[]
  show_data_labels?: boolean
  y_labels?: Record<string, string>
}

export interface TokenBreakdown {
  system_prompt: number
  kb_context: number
  local_references?: number
  tools: number
  conversation: number
  estimated_total: number
}

export interface StreamMetadata {
  model?: string
  tokens_input?: number
  tokens_output?: number
  suggestions?: string[]
  token_breakdown?: TokenBreakdown
}

export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  model?: string
  tokens_input?: number
  tokens_output?: number
  created_at: string
  tool_blocks?: ToolBlock[]
  metadata?: StreamMetadata
  charts?: ChartConfig[]
}

export interface Conversation {
  id: string
  title: string
  model_config_id?: string
  is_archived: boolean
  created_at: string
  updated_at: string
  messages?: Message[]
}

export interface FileUpload {
  id: string
  file_name: string
  file_type: string
  file_size: number
  upload_url: string
  download_url: string
}

export interface PulseAnomaly {
  metric: string
  current: number
  baseline: number
  deviation: number
  severity: 'critical' | 'warning'
  direction: 'up' | 'down'
  message: string
}

export interface UserPulse {
  user_name: string
  last_visit: string | null
  stats: {
    orders: number
    revenue: number
    aov: number
    orders_change: number
    revenue_change: number
    aov_change: number
  } | null
  anomalies: PulseAnomaly[]
  suggestions: string[]
}
