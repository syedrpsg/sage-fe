export interface UserObservation {
  id: string
  content: string
  observation_type: 'ai_generated' | 'user_confirmed' | 'user_rejected'
  confidence: number
  is_confirmed: boolean
  created_at: string | null
  updated_at: string | null
}

export interface UserProfile {
  top_topics: string[]
  top_entities: string[]
  top_metrics: string[]
  question_type_distribution: Record<string, number>
  archetype: string
  archetype_confidence: number
  archetype_reasoning: string
  archetype_description: string
  decision_patterns: {
    topic_distribution?: Record<string, number>
    question_types?: Record<string, number>
  }
  total_conversations: number
  total_messages: number
  updated_at: string | null
}

export interface ProfileResponse {
  success: boolean
  profile: UserProfile | null
  observations: UserObservation[]
  activity_count: number
  min_messages_required: number
}
