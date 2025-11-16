import { useState } from 'react'
import type { LearningUnit } from '@/types/api'
import { Badge } from './ui/badge'
import { humanizeRuleName } from '@/lib/utils'
import { Button } from './ui/button'
import { PlusIcon, CopyIcon, CheckIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useAuth } from '@/context/AuthContext'

interface VerseCardProps {
  unit: LearningUnit
  activeFilters: string[]
  onStageVerse: (unit: LearningUnit) => void
  isStaged: boolean
  onClick: () => void
}

export default function VerseCard({
  unit,
  activeFilters,
  onStageVerse,
  isStaged,
  onClick,
}: VerseCardProps) {
  const { t } = useTranslation()
  const { session } = useAuth()
  const activeFilterSet = new Set(activeFilters)
  const [hasCopied, setHasCopied] = useState(false)
  const isDesktop = useMediaQuery('(min-width: 1024px)')

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation() // Prevent triggering the main card's onClick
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

  const handleStageClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    onStageVerse(unit)
  }

  return (
    <div
      onClick={onClick}
      className="border rounded-lg p-4 mb-4 bg-card shadow-sm hover:shadow-md transition-all relative cursor-pointer"
    >
      <div className="absolute top-2 right-2 flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={handleCopy}>
          {hasCopied ? (
            <CheckIcon className="h-4 w-4 text-green-500" />
          ) : (
            <CopyIcon className="h-4 w-4" />
          )}
          <span className="ml-2 hidden sm:inline">{t('common.copy')}</span>
        </Button>
        {isDesktop && session && (
          <Button
            variant={isStaged ? 'default' : 'ghost'}
            size="sm"
            onClick={handleStageClick}
          >
            {isStaged ? (
              <CheckIcon className="h-4 w-4 mr-2" />
            ) : (
              <PlusIcon className="h-4 w-4 mr-2" />
            )}
            {isStaged ? t('verseCard.added', 'Added') : t('verseCard.add', 'Add')}
          </Button>
        )}
      </div>

      <div>
        <div className="mb-3 pb-2 border-b pr-48">
          <h4 className="font-semibold text-card-foreground">
            {unit.surah_name} [{unit.verse_number}:{unit.surah_number}]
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
            const isActive = activeFilterSet.has(rule)
            return (
              <Badge
                key={rule}
                variant={isActive ? 'default' : 'secondary'}
                className={
                  isActive ? 'bg-primary/90 text-primary-foreground' : ''
                }
              >
                {humanizeRuleName(rule)}
              </Badge>
            )
          })}
        </div>
      </div>
    </div>
  )
}
