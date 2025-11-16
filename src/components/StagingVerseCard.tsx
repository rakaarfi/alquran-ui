import type { LearningUnit } from '@/types/api'
import { Button } from '@/components/ui/button'
import { XIcon } from 'lucide-react'

interface StagingVerseCardProps {
  verse: LearningUnit
  onRemove: (verseId: number) => void
}

export default function StagingVerseCard({
  verse,
  onRemove,
}: StagingVerseCardProps) {
  return (
    <div className="p-3 rounded-md border bg-background flex justify-between items-center">
      <div>
        <p className="text-sm font-semibold">
          {verse.surah_name} [{verse.surah_number}:{verse.verse_number}]
        </p>
        <p className="text-xs text-muted-foreground truncate max-w-[250px]">
          {verse.text_snippet}
        </p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 text-muted-foreground hover:bg-destructive/10 hover:text-destructive shrink-0"
        onClick={() => onRemove(verse.id)}
      >
        <XIcon className="h-4 w-4" />
      </Button>
    </div>
  )
}
