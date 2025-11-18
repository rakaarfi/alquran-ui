import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { LearningUnit } from '@/types/api'
import { authenticatedFetch } from '@/api/client'
import { useTranslation } from 'react-i18next'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Loader2, Copy, Check, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import { Link } from '@tanstack/react-router'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface SaveToNewCollectionModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  stagedVerses: LearningUnit[]
  onSuccess: () => void
}

type NewCollectionPayload = { name: string; description?: string }
type NewCollectionResponse = { 
  id: number
  name: string
  share_token?: string | null
}
type BatchAddResponse = {
  added_count: number
  total_sent: number
  message: string
}

const createCollection = (
  payload: NewCollectionPayload,
): Promise<NewCollectionResponse> => {
  return authenticatedFetch('/collections', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

const getCollection = (collectionId: number): Promise<import('@/types/api').Collection> => {
  return authenticatedFetch(`/collections/${collectionId}`)
}

const enableSharing = (collectionId: number): Promise<{ share_token: string }> => {
  return authenticatedFetch(`/collections/${collectionId}/share`, { method: 'POST' })
}

const disableSharing = (collectionId: number): Promise<null> => {
  return authenticatedFetch(`/collections/${collectionId}/share`, { method: 'DELETE' })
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

export function SaveToNewCollectionModal({
  isOpen,
  onOpenChange,
  stagedVerses,
  onSuccess,
}: SaveToNewCollectionModalProps) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [savedCollection, setSavedCollection] = useState<import('@/types/api').Collection | null>(null)
  const [isGeneratingLink, setIsGeneratingLink] = useState(false)
  const [isDisablingLink, setIsDisablingLink] = useState(false)

  const batchAddMutation = useMutation({
    mutationFn: batchAddVersesToCollection,
    onSuccess: async (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['collections'] })
      queryClient.invalidateQueries({
        queryKey: ['collection', variables.collectionId.toString()],
      })
      
      // Fetch full collection data (no auto-generate, let user decide)
      const collectionData = await getCollection(variables.collectionId)
      setSavedCollection(collectionData)
      
      // Show success modal
      setShowSuccessModal(true)
      onOpenChange(false)
    },
    onError: (err) => {
      toast.error(`Step 2/2: Failed to add verses: ${err.message}`)
    },
  })

  const createCollectionMutation = useMutation({
    mutationFn: createCollection,
    onSuccess: (data) => {
      toast.info('Step 1/2: Collection created, now adding verses...')
      const verse_ids = stagedVerses.map((v) => v.verse_id)
      batchAddMutation.mutate({ collectionId: data.id, verse_ids })
    },
    onError: (err) => {
      toast.error(`Step 1/2: Failed to create collection: ${err.message}`)
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      toast.error('Collection name cannot be empty.')
      return
    }
    createCollectionMutation.mutate({ name: name.trim(), description })
  }

  const isLoading =
    createCollectionMutation.isPending || batchAddMutation.isPending

  const [copied, setCopied] = useState(false)
  const shareUrl = savedCollection?.share_token
    ? `${window.location.origin}/share/collections/${savedCollection.share_token}`
    : ''

  const handleCopyShareLink = () => {
    if (shareUrl) {
      navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      toast.success(t('stagingArea.successModal.linkCopied'))
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleCloseSuccessModal = () => {
    setShowSuccessModal(false)
    setSavedCollection(null)
    setName('')
    setDescription('')
    onSuccess()
  }

  const handleGenerateLink = async () => {
    if (!savedCollection) return
    
    setIsGeneratingLink(true)
    try {
      await enableSharing(savedCollection.id)
      const updatedCollection = await getCollection(savedCollection.id)
      setSavedCollection(updatedCollection)
      toast.success(t('stagingArea.successModal.linkGenerated'))
    } catch (err) {
      toast.error(t('stagingArea.successModal.linkGenerateFailed'))
      console.error(err)
    } finally {
      setIsGeneratingLink(false)
    }
  }

  const handleDisableLink = async () => {
    if (!savedCollection) return
    
    setIsDisablingLink(true)
    try {
      await disableSharing(savedCollection.id)
      const updatedCollection = await getCollection(savedCollection.id)
      setSavedCollection(updatedCollection)
      toast.success(t('stagingArea.successModal.linkDisabled'))
    } catch (err) {
      toast.error(t('stagingArea.successModal.linkDisableFailed'))
      console.error(err)
    } finally {
      setIsDisablingLink(false)
    }
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Save to a New Collection</DialogTitle>
          <DialogDescription>
            A new collection will be created with the {stagedVerses.length}{' '}
            verse(s) from your staging area.
          </DialogDescription>
        </DialogHeader>
        <form id="new-collection-modal-form" onSubmit={handleSubmit}>
          <div className="py-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="collection-name">Collection Name</Label>
              <Input
                id="collection-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={isLoading}
                placeholder="Enter collection name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="collection-description">
                Description (Optional)
              </Label>
              <Textarea
                id="collection-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isLoading}
                placeholder="Enter description"
                rows={3}
              />
            </div>


          </div>
        </form>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="new-collection-modal-form"
            disabled={isLoading || !name.trim()}
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create and Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

      {/* Success Modal with Share Link */}
      <AlertDialog 
        open={showSuccessModal} 
        onOpenChange={(open) => {
          if (!open) {
            handleCloseSuccessModal()
          }
        }}
      >
        <AlertDialogContent showCloseButton>
          <AlertDialogHeader>
            <AlertDialogTitle>✅ {t('stagingArea.successModal.savedTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {savedCollection && (
                <>
                  {t('stagingArea.successModal.savedDescription', { 
                    count: stagedVerses.length, 
                    name: savedCollection.name 
                  })}
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="py-4 space-y-3">
            <Label className="text-sm font-medium">{t('stagingArea.successModal.shareLabel')}</Label>
            
            {savedCollection?.share_token ? (
              <>
                <div className="flex items-center gap-2">
                  <Input 
                    value={shareUrl} 
                    readOnly 
                    className="text-xs font-mono"
                    onClick={(e) => e.currentTarget.select()}
                  />
                  <Button 
                    size="icon" 
                    variant="outline"
                    onClick={handleCopyShareLink}
                    title="Copy share link"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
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
                params={{ collectionId: savedCollection?.id.toString() || '' }}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                {t('stagingArea.successModal.viewCollection')}
              </Link>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
