export interface RuleGroup {
  id: number
  group_name: string
  description: string
  members: string[]
}

export interface LearningUnit {
  id: number
  verse_id: number
  text_snippet: string
  rules: string[]
  surah_number: number
  verse_number: number
  surah_name: string
}

// --- NEW TYPES FOR PAGINATION ---
export interface PaginationMeta {
  total_items: number
  total_pages: number
  current_page: number
  per_page: number
}

export interface PaginatedApiResponse {
  data: LearningUnit[]
  meta: PaginationMeta
}

export interface Curriculum {
  id: number;
  user_id: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
  levels?: Level[];
}

export interface Level {
  id: number;
  curriculum_id: number;
  name: string;
  description?: string;
  level_order: number;
  created_at: string;
  updated_at: string;
  rules: number[];
}

export interface TajwidRule {
  id: number;
  rule_name: string;
}