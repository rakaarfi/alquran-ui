import { useState } from 'react'
import type { LearningUnit, Collection } from '@/types/api'
import { Badge } from './ui/badge'
import { humanizeRuleName } from '@/lib/utils'
import { Button } from './ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu'
import {
  PlusCircleIcon,
  FolderPlusIcon,
  CopyIcon,
  CheckIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from '@tanstack/react-router'
import { toast } from 'sonner'

interface VerseCardProps {
  unit: LearningUnit
  activeFilters: string[]
  collections: Collection[] | undefined
  onAddToCollection: (args: { collectionId: number; verseId: number }) => void
  isAddingToCollection: boolean
  onClick: () => void
}

export default function VerseCard({
  unit,
  activeFilters,
  collections,
  onAddToCollection,
  isAddingToCollection,
  onClick,
}: VerseCardProps) {
  const { t } = useTranslation()
  const activeFilterSet = new Set(activeFilters)
  const [hasCopied, setHasCopied] = useState(false)

  const canAddToCollection = collections !== undefined

  const handleCopy = () => {
    navigator.clipboard.writeText(unit.text_snippet).then(
      () => {
        setHasCopied(true)
        toast.success(t('verseCard.copySuccess'))
        setTimeout(() => setHasCopied(false), 2000)
      },
      (err) => {
        toast.error(t('verseCard.copyFailed'))
        console.error('Could not copy text: ', err)
      },
    )
  }

  return (
    <div className="border rounded-lg p-4 mb-4 bg-card shadow-sm hover:shadow-md transition-all relative">
      <div className="absolute top-2 right-2 flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={handleCopy}>
          {hasCopied ? (
            <CheckIcon className="h-4 w-4 text-green-500" />
          ) : (
            <CopyIcon className="h-4 w-4" />
          )}
          <span className="ml-2">{t('common.copy')}</span>
        </Button>
        {canAddToCollection && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <PlusCircleIcon className="h-4 w-4 mr-2" />
                {t('verseCard.addToCollection')}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {collections && collections.length > 0 ? (
                collections.map((collection) => (
                  <DropdownMenuItem
                    key={collection.id}
                    onClick={() =>
                      onAddToCollection({
                        collectionId: collection.id,
                        verseId: unit.verse_id,
                      })
                    }
                    disabled={isAddingToCollection}
                  >
                    <FolderPlusIcon className="h-4 w-4 mr-2" />
                    {collection.name}
                  </DropdownMenuItem>
                ))
              ) : (
                <DropdownMenuItem asChild>
                  <Link
                    to="/dashboard/collections/new"
                    className="cursor-pointer"
                  >
                    {t('verseCard.createCollectionPrompt')}
                  </Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <div onClick={onClick} className="cursor-pointer">
        <div className="mb-3 pb-2 border-b pr-48">
          {' '}
          <h4 className="font-semibold text-card-foreground">
            {unit.surah_name} [{unit.surah_number}:{unit.verse_number}]
          </h4>
        </div>

        <p
          className="text-2xl text-right font-arabic leading-loose-arabic my-4"
          dir="rtl"
          lang="ar"
        >
          {unit.text_snippet}
        </p>
        <div className="flex flex-wrap gap-2">
          {unit.rules.map((rule) => {
            // Check if this rule is in the active filters (already expanded by ResultsPanel)
            const isActive = activeFilterSet.has(rule)

            return (
              <Badge key={rule} variant="secondary" className={isActive ? 'bg-primary/10 border-primary/30' : ''}>
                {humanizeRuleName(rule)}
              </Badge>
            )
          })}
        </div>
      </div>
    </div>
  )
}
