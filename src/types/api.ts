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
  // --- NEW PROPERTIES ---
  surah_number: number
  verse_number: number
  surah_name: string
}