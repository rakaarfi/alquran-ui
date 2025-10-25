import type { LearningUnit } from '@/types/api'
import { Badge } from './ui/badge'

interface VerseCardProps {
  unit: LearningUnit
}

export default function VerseCard({ unit }: VerseCardProps) {
  return (
    <div className="border rounded-lg p-4 mb-4 bg-white shadow-sm">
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