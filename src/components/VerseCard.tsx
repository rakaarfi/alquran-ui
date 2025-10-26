import type { LearningUnit } from '@/types/api'
import { Badge } from './ui/badge'

interface VerseCardProps {
  unit: LearningUnit
}

export default function VerseCard({ unit }: VerseCardProps) {
  return (
    <div className="border rounded-lg p-4 mb-4 bg-white shadow-sm">
      {/* --- NEW: Verse reference header --- */}
      <div className="mb-3 pb-2 border-b">
        <h4 className="font-semibold text-gray-800">
          {unit.surah_name} [{unit.surah_number}:{unit.verse_number}]
        </h4>
      </div>

      <p 
        className="text-2xl text-right font-serif leading-relaxed mb-4"
        dir="rtl"
        lang="ar"
      >
        {unit.text_snippet}
      </p>
      <div className="flex flex-wrap gap-2">
        {unit.rules.map((rule) => (
          <Badge key={rule} variant="secondary">
            {rule.replace(/_/g, ' ')}
          </Badge>
        ))}
      </div>
    </div>
  )
}