import { useState } from 'react' // Tambahkan useState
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
// Tambahkan ikon baru
import {
  PlusCircleIcon,
  FolderPlusIcon,
  CopyIcon,
  CheckIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from '@tanstack/react-router'
import { toast } from 'sonner' // Tambahkan toast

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
  const [hasCopied, setHasCopied] = useState(false) // State untuk feedback copy

  const canAddToCollection = collections !== undefined

  const handleCopy = () => {
    navigator.clipboard.writeText(unit.text_snippet).then(
      () => {
        setHasCopied(true)
        toast.success('Arabic text copied to clipboard!')
        setTimeout(() => setHasCopied(false), 2000) // Reset ikon setelah 2 detik
      },
      (err) => {
        toast.error('Failed to copy text.')
        console.error('Could not copy text: ', err)
      },
    )
  }

  return (
    <div className="border rounded-lg p-4 mb-4 bg-white shadow-sm hover:shadow-md transition-all relative">
      <div className="absolute top-2 right-2 flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={handleCopy}>
          {hasCopied ? (
            <CheckIcon className="h-4 w-4 text-green-500" />
          ) : (
            <CopyIcon className="h-4 w-4" />
          )}
          <span className="ml-2">Copy</span>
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
          {/* Tambah padding kanan untuk ruang tombol */}
          <h4 className="font-semibold text-gray-800">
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
            const isActive =
              activeFilterSet.has(rule) ||
              unit.rules.some((r) => activeFilterSet.has(r.split('_')[0]))

            return (
              <Badge key={rule} variant={isActive ? 'default' : 'secondary'}>
                {humanizeRuleName(rule)}
              </Badge>
            )
          })}
        </div>
      </div>
    </div>
  )
}
