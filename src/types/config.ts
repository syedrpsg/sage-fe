export interface AIConfig {
  id: string
  name: string
  description: string
  model_provider: string
  model_id: string
  system_prompt: string
  temperature: number
  max_tokens: number
  knowledge_base_ids: string[]
  local_reference_ids: string[]
  is_default: boolean
  is_active: boolean
  created_at: string
  updated_at: string
  context_mode: 'all' | 'user'
  context_messages: number
  enabled_tools: string[]
  permission_tags: string[]
}

export interface AvailableConfig {
  id: string
  name: string
  description: string
  model_id: string
  is_default: boolean
}

export interface ToolDefinition {
  id: string
  name: string
  description: string
}

export interface BedrockModel {
  model_id: string
  model_arn: string
  model_name: string
  provider_name: string
  input_modalities: string[]
  output_modalities: string[]
  response_streaming_supported: boolean
  inference_types_supported: string[]
  model_lifecycle_status: string
  refreshed_at: string | null
}

export type AvailableModel = BedrockModel

export interface KnowledgeBase {
  id: string
  name: string
  description: string
  status: string
}

export interface SystemPromptEntry {
  config_id: string
  config_name: string
  system_prompt: string
  model_id: string
  is_default: boolean
  is_active: boolean
}

export interface ModelCacheStats {
  total_models: number
  last_refresh: string | null
  provider_count: number
}

export interface LocalReference {
  id: string
  name: string
  description: string
  entry_count: number
  embedding_model: string
  embedding_status: 'pending' | 'processing' | 'ready' | 'error' | 'stale'
  created_by: string
  created_at: string
  updated_at: string
}

export interface LocalReferenceEntry {
  id: string
  position: number
  content: string
  metadata: string
  created_at: string
  updated_at: string
}
