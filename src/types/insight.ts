// Block types
export type BlockType = 'text' | 'sql' | 'parameter' | 'divider' | 'prompt' | 'chart' | 'kpi'

// Insight status
export type InsightStatus = 'draft' | 'published'

// Run trigger types
export type TriggerType = 'manual' | 'scheduled' | 'chat_promotion'

// Run status
export type RunStatus = 'running' | 'completed' | 'failed'

// Block execution status
export type BlockExecStatus = 'pending' | 'running' | 'completed' | 'error'

// Parameter presets
export type DatePreset = 'today' | 'yesterday' | 'last_7_days' | 'last_30_days' | 'this_month' | 'last_month' | 'custom'

export interface ParameterConfig {
  param_name: string
  param_type: 'date_range' | 'text' | 'number'
  preset?: DatePreset
  default_value?: string
  label?: string
}

export interface ChartBlockConfig {
  source_block_id: string
  chart_type: string
  title: string
  x_key: string
  y_keys: string[]
  colors?: string[]
}

export interface KPIBlockConfig {
  source_block_id: string
  kpis: { label: string; value_column: string; format?: string; comparison_column?: string }[]
}

export interface PromptBlockConfig {
  source_block_id?: string
}

export interface InsightBlock {
  id: string
  type: BlockType
  position: number
  content: string
  config: ParameterConfig | ChartBlockConfig | KPIBlockConfig | PromptBlockConfig | Record<string, any>
  source_block_id?: string
  query_name: string
  is_visible_published: boolean
  is_critical: boolean
}

export interface Insight {
  id: string
  title: string
  description: string
  status: InsightStatus
  config_id: string
  cron_expression: string
  cron_preset: string
  permission_tags: string[]
  source_conversation_id: string
  created_by: string
  last_run_at: string | null
  last_run_status: string
  created_at: string
  updated_at: string
  blocks?: InsightBlock[]
  latest_run?: InsightRun | null
}

export interface BlockRunOutput {
  block_type: string
  status: BlockExecStatus
  output: Record<string, any>
  error_message: string
  sql_executed: string
  tokens_input: number
  tokens_output: number
  duration_ms: number
}

export interface InsightRun {
  id: string
  run_number: number
  trigger_type: TriggerType
  triggered_by: string
  status: RunStatus
  parameters_used: Record<string, string>
  tokens_input: number
  tokens_output: number
  started_at: string
  completed_at: string | null
  duration_ms: number
  block_outputs?: Record<string, BlockRunOutput>
}

// SSE event types
export type InsightSSEEvent =
  | { type: 'run_started'; run_id: string; run_number: number; total_blocks: number }
  | { type: 'block_started'; block_id: string; block_type: string; position: number }
  | { type: 'block_completed'; block_id: string; block_type: string; output: Record<string, any>; duration_ms: number; sql_executed?: string }
  | { type: 'block_failed'; block_id: string; block_type: string; error: string; duration_ms: number }
  | { type: 'run_completed'; run_id: string; status: RunStatus; duration_ms: number; tokens_input: number; tokens_output: number }
  | { type: 'error'; message: string }

// Block execution state (for editor UI)
export interface BlockExecutionState {
  status: BlockExecStatus
  output?: Record<string, any>
  error?: string
  duration_ms?: number
  sql_executed?: string
}

// ── Insights v3: Functions, Feed, Social, Actions ──

export interface Function {
  id: string
  name: string
  short_name: string
  icon: string
  description: string
  position: number
  is_active: boolean
}

export type ContextScope = 'JIFFY' | 'NB' | 'BOTH'

export type PostType = 'daily_summary' | 'daily_summary_draft' | 'shared_report' | 'shared_chat' | 'cross_post' | 'action_update' | 'metric_alert' | 'manual'

export type ReactionType = 'upvote' | 'fire' | 'eyes' | 'flag'

export interface Post {
  id: string
  post_type: PostType
  content: string
  source_type: string
  source_id: string
  author_id: string
  author_name: string
  function_id: string
  context_scope: ContextScope
  is_pinned: boolean
  created_at: string
  updated_at: string
  reactions: Record<ReactionType, { count: number; reacted: boolean }>
  comment_count: number
}

export interface Reaction {
  id: string
  target_type: string
  target_id: string
  user_id: string
  user_name: string
  reaction: ReactionType
  created_at: string
}

export interface Comment {
  id: string
  target_type: string
  target_id: string
  user_id: string
  user_name: string
  content: string
  mentions: string[]
  created_at: string
  updated_at: string
}

export type ActionStatus = 'open' | 'acknowledged' | 'in_progress' | 'resolved' | 'wont_fix'
export type ActionPriority = 'low' | 'medium' | 'high' | 'critical'

export interface ActionItem {
  id: string
  title: string
  description: string
  source_type: string
  source_id: string
  created_by: string
  creator_name: string
  assigned_to: string
  assignee_name: string
  status: ActionStatus
  priority: ActionPriority
  due_date: string | null
  resolution_note: string
  function_id: string
  context_scope: ContextScope
  created_at: string
  updated_at: string
  resolved_at: string | null
  comment_count: number
}

export interface Notification {
  id: string
  user_id: string
  type: string
  title: string
  target_type: string
  target_id: string
  actor_id: string
  is_read: boolean
  created_at: string
}
