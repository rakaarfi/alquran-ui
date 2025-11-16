import type { LearningUnit } from '@/types/api'
import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'
import StagingVerseCard from './StagingVerseCard'
import { ScrollArea } from '@/components/ui/scroll-area'
import { PackageOpenIcon, PlusCircle, Trash2 } from 'lucide-react'

interface StagingAreaProps {
  stagedVerses: LearningUnit[]
  onRemove: (verseId: number) => void
  onClear: () => void
}

export default function StagingArea({
  stagedVerses,
  onRemove,
  onClear,
}: StagingAreaProps) {
  const hasItems = stagedVerses.length > 0

  return (
    <aside className="w-[420px] border-l bg-muted/30 flex flex-col shrink-0">
      <div className="p-4 border-b flex justify-between items-center">
        <h3 className="text-lg font-bold">Staging Area ({stagedVerses.length})</h3>
        {hasItems && (
          <Button variant="ghost" size="sm" onClick={onClear} className="text-muted-foreground">
            <Trash2 className="h-4 w-4 mr-2" />
            Clear All
          </Button>
        )}
      </div>

      {hasItems ? (
        <>
          <ScrollArea className="flex-grow p-4">
            <div className="space-y-3">
              {stagedVerses.map((verse) => (
                <StagingVerseCard
                  key={verse.id}
                  verse={verse}
                  onRemove={onRemove}
                />
              ))}
            </div>
          </ScrollArea>
          <div className="p-4 border-t space-y-2 bg-background">
             <p className="text-xs text-muted-foreground text-center mb-2">
              Save staged verses into a collection.
            </p>
            <Button className="w-full" asChild>
                <Link to="/dashboard/collections/new">
                    <PlusCircle className="h-4 w-4 mr-2" />
                    Save as New Collection
                </Link>
            </Button>
            {/* TODO: Add "Add to Existing Collection" functionality */}
          </div>
        </>
      ) : (
        <div className="flex-grow flex flex-col items-center justify-center text-center p-6 text-muted-foreground">
          <PackageOpenIcon className="h-12 w-12 mb-4" />
          <h4 className="font-semibold">Your Staging Area is Empty</h4>
          <p className="text-sm mt-1">
            Click the '+' button on any verse from the search results to add it here.
          </p>
        </div>
      )}
    </aside>
  )
}
