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
  Copy,
  ExternalLink,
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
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
  collapsed?: boolean
  onToggleCollapse?: () => void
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

const getCollection = (collectionId: number): Promise<Collection> => {
  return authenticatedFetch(`/collections/${collectionId}`)
}

const enableSharing = (collectionId: number): Promise<{ share_token: string }> => {
  return authenticatedFetch(`/collections/${collectionId}/share`, { method: 'POST' })
}

const disableSharing = (collectionId: number): Promise<null> => {
  return authenticatedFetch(`/collections/${collectionId}/share`, { method: 'DELETE' })
}

export default function StagingArea({
  stagedVerses,
  onRemove,
  onClear,
  className,
  collapsed = false,
  onToggleCollapse,
}: StagingAreaProps) {
  const { t } = useTranslation()
  const { session } = useAuth()
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [successData, setSuccessData] = useState<{
    collectionId: number
    collectionName: string
    addedCount: number
    totalSent: number
    shareToken?: string | null
  } | null>(null)
  const [isGeneratingLink, setIsGeneratingLink] = useState(false)
  const [isDisablingLink, setIsDisablingLink] = useState(false)
  const hasItems = stagedVerses.length > 0

  const { data: collections } = useQuery({
    queryKey: ['collections'],
    queryFn: getCollections,
    enabled: !!session && hasItems,
  })

  const addVersesMutation = useMutation({
    mutationFn: batchAddVersesToCollection,
    onSuccess: async (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['collections'] })
      queryClient.invalidateQueries({
        queryKey: ['collection', variables.collectionId.toString()],
      })
      
      // Fetch collection data (don't auto-generate for existing collections for security)
      const collectionData = await getCollection(variables.collectionId)
      
      // Show success modal with share link
      setSuccessData({
        collectionId: variables.collectionId,
        collectionName: collectionData.name,
        addedCount: data.added_count,
        totalSent: data.total_sent,
        shareToken: collectionData.share_token,
      })
      setShowSuccessModal(true)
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

  const handleGenerateLink = async () => {
    if (!successData) return
    
    setIsGeneratingLink(true)
    try {
      await enableSharing(successData.collectionId)
      const updatedCollection = await getCollection(successData.collectionId)
      setSuccessData({
        ...successData,
        shareToken: updatedCollection.share_token,
      })
      toast.success(t('stagingArea.successModal.linkGenerated'))
    } catch (err) {
      toast.error(t('stagingArea.successModal.linkGenerateFailed'))
      console.error(err)
    } finally {
      setIsGeneratingLink(false)
    }
  }

  const handleDisableLink = async () => {
    if (!successData) return
    
    setIsDisablingLink(true)
    try {
      await disableSharing(successData.collectionId)
      setSuccessData({
        ...successData,
        shareToken: null,
      })
      toast.success(t('stagingArea.successModal.linkDisabled'))
    } catch (err) {
      toast.error(t('stagingArea.successModal.linkDisableFailed'))
      console.error(err)
    } finally {
      setIsDisablingLink(false)
    }
  }

  if (collapsed) {
    return (
      <aside className={cn("h-full w-full bg-muted/30 flex flex-col items-center py-4 gap-4 shrink-0 overflow-hidden animate-in fade-in duration-300", className)}>
        <button
          onClick={onToggleCollapse}
          className="p-2 hover:bg-muted rounded transition-colors"
          title="Expand staging area"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="text-sm font-semibold" style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}>
          Staging
        </div>
        {hasItems && (
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-xs font-bold">
            {stagedVerses.length}
          </div>
        )}
        {session && hasItems && (
          <Button
            size="sm"
            onClick={() => {
              // TODO: Open save modal or quick save
              console.log('Quick save from collapsed state')
            }}
            className="mt-auto"
            title="Save to collection"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
            </svg>
          </Button>
        )}
      </aside>
    )
  }

  return (
    <aside className={cn("h-full w-full bg-muted/30 flex flex-col shrink-0 overflow-hidden animate-in fade-in duration-300", className)}>
      <div className="shrink-0 p-4 border-b min-h-[60px] flex justify-between items-center">
        <div className="flex items-center gap-2">
          {onToggleCollapse && (
            <button
              onClick={onToggleCollapse}
              className="p-2 hover:bg-muted rounded-md transition-colors"
              title="Collapse staging area"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}
          <h3 className="text-lg font-bold">
            {t('stagingArea.title', 'Staging Area')}
          </h3>
          {stagedVerses.length > 0 && (
            <span className="text-xs text-muted-foreground">
              ({stagedVerses.length} verse{stagedVerses.length !== 1 ? 's' : ''})
            </span>
          )}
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
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-muted-foreground">
                <Trash2 className="h-4 w-4 mr-2" />
                {t('stagingArea.clearAll', 'Clear All')}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear all staged verses?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will remove {stagedVerses.length} verse{stagedVerses.length !== 1 ? 's' : ''} from your staging area. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={onClear} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Clear All
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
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
          <div className="flex-grow flex flex-col justify-center items-center text-center p-6">
            <PackageOpenIcon className="h-16 w-16 mb-4 text-muted-foreground opacity-50" />
            <h4 className="font-semibold text-lg mb-2">
              {t('stagingArea.emptyTitle', 'No Verses Staged')}
            </h4>
            <p className="text-sm text-muted-foreground max-w-[320px]">
              {t(
                'stagingArea.emptyDescription',
                "Click the '+ Add' button on any verse from the search results to start building your collection"
              )}
            </p>
          </div>
          {session && (
            <div className="sticky bottom-0 shrink-0 p-4 border-t space-y-2 bg-background text-center">
              <p className="text-xs text-muted-foreground">
                {t('stagingArea.emptyFooterHint', 'Add verses to save them into a collection')}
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

      {/* Success Modal for Add to Existing */}
      {successData && (
        <AlertDialog 
          open={showSuccessModal} 
          onOpenChange={(open) => {
            setShowSuccessModal(open)
            if (!open) {
              setSuccessData(null)
              onClear()
            }
          }}
        >
          <AlertDialogContent showCloseButton>
            <AlertDialogHeader>
              <AlertDialogTitle>✅ {t('stagingArea.successModal.addedTitle')}</AlertDialogTitle>
              <AlertDialogDescription>
                {successData.totalSent - successData.addedCount > 0 ? (
                  <>
                    {t('stagingArea.successModal.addedWithDuplicates', {
                      added: successData.addedCount,
                      name: successData.collectionName,
                      skipped: successData.totalSent - successData.addedCount
                    })}
                  </>
                ) : (
                  <>
                    {t('stagingArea.successModal.addedDescription', {
                      count: successData.addedCount,
                      name: successData.collectionName
                    })}
                  </>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>

            <div className="py-4 space-y-3">
              <Label className="text-sm font-medium">{t('stagingArea.successModal.shareLabel')}</Label>
              
              {successData.shareToken ? (
                <>
                  <div className="flex items-center gap-2">
                    <Input 
                      value={`${window.location.origin}/share/collections/${successData.shareToken}`} 
                      readOnly 
                      className="text-xs font-mono"
                      onClick={(e) => e.currentTarget.select()}
                    />
                    <Button 
                      size="icon" 
                      variant="outline"
                      onClick={() => {
                        const url = `${window.location.origin}/share/collections/${successData.shareToken}`
                        navigator.clipboard.writeText(url)
                        toast.success(t('stagingArea.successModal.linkCopied'))
                      }}
                      title="Copy share link"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t('stagingArea.successModal.shareDescription')}
                  </p>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleDisableLink}
                    disabled={isDisablingLink}
                  >
                    {isDisablingLink && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {t('stagingArea.successModal.disableLink')}
                  </Button>
                </>
              ) : (
                <>
                  <div className="text-center py-4 text-muted-foreground">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="48"
                      height="48"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="mx-auto mb-2"
                    >
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    </svg>
                    <p className="text-sm">{t('stagingArea.successModal.noLinkYet')}</p>
                    <p className="text-xs mt-1">
                      {t('stagingArea.successModal.noLinkDescription')}
                    </p>
                  </div>
                  <Button
                    onClick={handleGenerateLink}
                    disabled={isGeneratingLink}
                    className="w-full"
                  >
                    {isGeneratingLink && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {t('stagingArea.successModal.generateLink')}
                  </Button>
                </>
              )}
            </div>

            <AlertDialogFooter>
              <Button 
                variant="outline"
                asChild
              >
                <Link 
                  to="/dashboard/collections/$collectionId" 
                  params={{ collectionId: successData.collectionId.toString() }}
                  onClick={() => {
                    setShowSuccessModal(false)
                    setSuccessData(null)
                    onClear()
                  }}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  {t('stagingArea.successModal.viewCollection')}
                </Link>
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </aside>
  )
}
