import { useState } from 'react'
import type { LearningUnit, Collection } from '@/types/api'
import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'
import StagingVerseCard from './StagingVerseCard'
import { cn } from '@/lib/utils'
import {
  PackageOpenIcon,
  PlusCircle,
  Trash2,
  FolderPlus,
  ChevronDown,
  Loader2,
  LogInIcon,
  InfoIcon,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'sonner'
import { SaveToNewCollectionModal } from './SaveToNewCollectionModal'
import { useTranslation } from 'react-i18next'

interface StagingAreaProps {
  stagedVerses: LearningUnit[]
  onRemove: (verseId: number) => void
  onClear: () => void
  className?: string
}

// API Functions
const getCollections = (): Promise<Collection[]> =>
  authenticatedFetch('/collections')

type BatchAddResponse = {
  message: string
  added_count: number
  total_sent: number
}

const batchAddVersesToCollection = ({
  collectionId,
  verse_ids,
}: {
  collectionId: number
  verse_ids: number[]
}): Promise<BatchAddResponse> => {
  return authenticatedFetch(`/collections/${collectionId}/verses/batch`, {
    method: 'POST',
    body: JSON.stringify({ verse_ids }),
  })
}

export default function StagingArea({
  stagedVerses,
  onRemove,
  onClear,
  className,
}: StagingAreaProps) {
  const { t } = useTranslation()
  const { session } = useAuth()
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const hasItems = stagedVerses.length > 0

  const { data: collections } = useQuery({
    queryKey: ['collections'],
    queryFn: getCollections,
    enabled: !!session && hasItems,
  })

  const addVersesMutation = useMutation({
    mutationFn: batchAddVersesToCollection,
    onSuccess: (data, variables) => {
      const collectionName =
        collections?.find((c) => c.id === variables.collectionId)?.name ||
        t('stagingArea.collection', 'collection')
      const total = data.total_sent
      const added = data.added_count
      const skipped = total - added
      if (skipped > 0) {
        toast.success(
          t(
            'stagingArea.addSuccessWithDuplicates',
            '{{added}} new verse(s) added to "{{name}}"! ({{skipped}} already existed)',
            { added, name: collectionName, skipped }
          )
        )
      } else {
        toast.success(
          t('stagingArea.addSuccess', '{{added}} verse(s) added to "{{name}}"!', {
            added,
            name: collectionName,
          })
        )
      }
      queryClient.invalidateQueries({
        queryKey: ['collection', variables.collectionId.toString()],
      })
      onClear()
    },
    onError: (err: Error) => {
      toast.error(
        t('stagingArea.addError', 'Failed to add verses: {{message}}', {
          message: err.message,
        })
      )
    },
  })

  const handleAddToCollection = (collectionId: number) => {
    const verse_ids = stagedVerses.map((v) => v.verse_id)
    addVersesMutation.mutate({ collectionId, verse_ids })
  }

  return (
    <aside className={cn("h-full w-full bg-muted/30 flex flex-col shrink-0 overflow-hidden", className)}>
      <div className="shrink-0 p-4 border-b min-h-[60px] flex justify-between items-center">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-bold">
            {t('stagingArea.title', 'Staging Area')} ({stagedVerses.length})
          </h3>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <InfoIcon className="h-4 w-4 text-muted-foreground cursor-help" />
              </TooltipTrigger>
              <TooltipContent>
                <p>{t('stagingArea.tooltip')}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        {hasItems && (
          <Button variant="ghost" size="sm" onClick={onClear} className="text-muted-foreground">
            <Trash2 className="h-4 w-4 mr-2" />
            {t('stagingArea.clearAll', 'Clear All')}
          </Button>
        )}
      </div>

      {hasItems ? (
        <>
          <div className="flex-grow overflow-y-auto p-4">
            <div className="space-y-3">
              {stagedVerses.map((verse) => (
                <StagingVerseCard
                  key={verse.id}
                  verse={verse}
                  onRemove={onRemove}
                />
              ))}
            </div>
          </div>
          {session ? (
            <div className="shrink-0 p-4 border-t space-y-2 bg-background">
              <p className="text-xs text-muted-foreground text-center mb-2">
                {t('stagingArea.savePrompt', 'Save staged verses into a collection.')}
              </p>
              <div className="flex gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="secondary"
                      className="flex-1"
                      disabled={addVersesMutation.isPending}
                    >
                      {addVersesMutation.isPending ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <FolderPlus className="h-4 w-4 mr-2" />
                      )}
                      {t('stagingArea.addToExisting', 'Add to Existing')}
                      <ChevronDown className="h-4 w-4 ml-auto" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-[350px]">
                    {collections && collections.length > 0 ? (
                      collections.map((collection) => (
                        <DropdownMenuItem
                          key={collection.id}
                          onClick={() => handleAddToCollection(collection.id)}
                        >
                          {collection.name}
                        </DropdownMenuItem>
                      ))
                    ) : (
                      <DropdownMenuItem disabled>
                        {t('stagingArea.noCollections', 'No collections available.')}
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>

                <Button
                  className="flex-1"
                  onClick={() => setIsModalOpen(true)}
                >
                  <PlusCircle className="h-4 w-4 mr-2" />
                  {t('stagingArea.saveAsNew', 'Save as New')}
                </Button>
              </div>
            </div>
          ) : (
            <div className="shrink-0 p-4 border-t space-y-2 bg-background text-center">
              <p className="text-sm font-semibold">
                {t('stagingArea.loginTitle', 'Login to Save Verses')}
              </p>
              <p className="text-xs text-muted-foreground">
                {t(
                  'stagingArea.loginPrompt',
                  'You have {{count}} verse(s) staged. Log in or create an account to save them to a permanent collection.',
                  { count: stagedVerses.length }
                )}
              </p>
              <Button className="w-full mt-2" asChild>
                <Link to="/login" search={{ redirect: '/app' }}>
                  <LogInIcon className="h-4 w-4 mr-2" />
                  {t('stagingArea.loginButton', 'Login or Register')}
                </Link>
              </Button>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="flex-grow flex flex-col justify-start items-center text-center p-6 pt-16 text-muted-foreground">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <PackageOpenIcon className="h-12 w-12 mb-4 cursor-help" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>{t('stagingArea.emptyTooltip')}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <h4 className="font-semibold">
              {t('stagingArea.emptyTitle', 'Your Staging Area is Empty')}
            </h4>
            <p className="text-sm mt-1">
              {t(
                'stagingArea.emptyDescription',
                "Click the '+' button on any verse from the search results to add it here."
              )}
            </p>
          </div>
          {session && (
            <div className="sticky bottom-0 shrink-0 p-4 border-t space-y-2 bg-background/50 backdrop-blur-sm text-center">
              <p className="text-xs text-muted-foreground">
                {t('stagingArea.emptyFooterHint', 'Add verses to save them into a collection.')}
              </p>
            </div>
          )}
        </>
      )}
      
      {hasItems && session && (
        <SaveToNewCollectionModal
          isOpen={isModalOpen}
          onOpenChange={setIsModalOpen}
          stagedVerses={stagedVerses}
          onSuccess={onClear}
        />
      )}
    </aside>
  )
}
