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
export interface Collection {
  id: number
  user_id: string
  name: string
  description?: string
  created_at: string
  updated_at: string
  share_token?: string | null
  verses?: VerseDetail[]
}

export interface Curriculum {
  id: number
  user_id: string
  name: string
  description?: string
  created_at: string
  updated_at: string
  levels?: Level[]
}

export interface Level {
  id: number
  curriculum_id: number
  name: string
  description?: string
  level_order: number
  created_at: string
  updated_at: string
  rules: number[]
}

export interface TajwidRule {
  id: number
  rule_name: string
}

export interface VerseDetail {
  id: number
  surah_id: number
  verse_number: number
  text_uthmani: string
  translation_id: string
  translation_en: string
  surah_name: string
  surah_arabic_name: string
  tajwid_rules: string[]
}

// Tipe baru untuk data pengguna dari Supabase GoTrue Client
export interface SupabaseUser {
  id: string
  app_metadata: {
    provider?: string
    providers?: string[]
    role?: 'free' | 'pro' | 'admin'
  }
  user_metadata: Record<string, any>
  aud: string
  confirmation_sent_at?: string
  recovery_sent_at?: string
  email_change_sent_at?: string
  new_email?: string
  invited_at?: string
  action_link?: string
  email?: string
  phone?: string
  created_at: string
  confirmed_at?: string
  email_confirmed_at?: string
  phone_confirmed_at?: string
  last_sign_in_at?: string
  role?: string
  updated_at?: string
}
