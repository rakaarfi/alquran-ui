import { useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { Collection, VerseDetail } from '@/types/api'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'
import {
  Trash2Icon,
  PencilIcon,
  XCircleIcon,
  DownloadIcon,
  MoreHorizontal,
  Share2Icon,
  CopyIcon,
  CheckIcon,
} from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import { humanizeRuleName } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import { EmptyStateWithGuide } from '@/components/EmptyStateWithGuide'
import { InfoCard } from '@/components/InfoCard'
import { ExportModal } from '@/components/ExportModal'
import { ShareModal } from '@/components/ShareModal'

export const Route = createFileRoute('/_auth/dashboard/collections/$collectionId/')({
  component: CollectionDetailPage,
})

const getCollectionDetails = (id: string): Promise<Collection> =>
  authenticatedFetch(`/collections/${id}`)
const deleteCollection = (id: string): Promise<null> =>
  authenticatedFetch(`/collections/${id}`, { method: 'DELETE' })
const removeVerseFromCollection = ({
  collectionId,
  verseId,
}: {
  collectionId: string
  verseId: number
}): Promise<null> => {
  return authenticatedFetch(`/collections/${collectionId}/verses/${verseId}`, {
    method: 'DELETE',
  })
}
const enableSharing = (id: string): Promise<{ share_token: string }> =>
  authenticatedFetch(`/collections/${id}/share`, { method: 'POST' })
const disableSharing = (id: string): Promise<null> =>
  authenticatedFetch(`/collections/${id}/share`, { method: 'DELETE' })

type DialogTarget =
  | { type: 'collection' }
  | { type: 'verse'; item: VerseDetail }

// Komponen kecil untuk kartu ayat dengan tombol copy
function CollectionVerseCard({
  verse,
  onDelete,
}: {
  verse: VerseDetail
  onDelete: () => void
}) {
  const [hasCopied, setHasCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(verse.text_uthmani).then(
      () => {
        setHasCopied(true)
        toast.success('Arabic text copied to clipboard!')
        setTimeout(() => setHasCopied(false), 2000)
      },
      (err) => {
        toast.error('Failed to copy text.')
        console.error('Could not copy text: ', err)
      },
    )
  }

  return (
    <div className="border rounded-lg p-4 bg-card shadow-sm relative group">
      <div className="absolute top-2 right-2 flex items-center opacity-0 group-hover:opacity-100 transition-opacity gap-1">
        <Button variant="outline" size="sm" onClick={handleCopy}>
          {hasCopied ? (
            <CheckIcon className="h-4 w-4 text-green-500" />
          ) : (
            <CopyIcon className="h-4 w-4" />
          )}
          <span className="ml-2">Copy</span>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-red-500 hover:bg-red-50 hover:text-red-600"
          onClick={onDelete}
        >
          <XCircleIcon className="h-5 w-5" />
        </Button>
      </div>
      <div className="mb-3 pb-2 border-b">
        <h4 className="font-semibold text-foreground">
          {verse.surah_name} [{verse.surah_id}:{verse.verse_number}]
        </h4>
      </div>
      <p
        className="text-2xl text-right font-arabic leading-loose-arabic my-4"
        dir="rtl"
        lang="ar"
      >
        {verse.text_uthmani}
      </p>
      <div className="flex flex-wrap gap-2">
        {verse.tajwid_rules.map((rule) => (
          <Badge key={rule} variant="secondary">
            {humanizeRuleName(rule)}
          </Badge>
        ))}
      </div>
    </div>
  )
}

function CollectionDetailPage() {
  const { t } = useTranslation()
  const { session } = useAuth()
  const { collectionId } = Route.useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [dialogTarget, setDialogTarget] = useState<DialogTarget | null>(null)
  const [isExportModalOpen, setIsExportModalOpen] = useState(false)
  const [isShareModalOpen, setIsShareModalOpen] = useState(false)

  const {
    data: collection,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['collection', collectionId],
    queryFn: () => getCollectionDetails(collectionId),
    enabled: !!session,
  })

  const { mutate: deleteCollectionMutate } = useMutation({
    mutationFn: deleteCollection,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections'] })
      toast.success(t('collection.toast.deletedSuccess'))
      setIsDeleteDialogOpen(false)
      navigate({ to: '/dashboard/collections' })
    },
    onError: (err) =>
      toast.error(`${t('collection.toast.deletedError')}: ${err.message}`),
  })

  const { mutate: removeVerseMutate } = useMutation({
    mutationFn: removeVerseFromCollection,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collection', collectionId] })
      toast.success(t('collection.toast.verseRemovedSuccess'))
      setIsDeleteDialogOpen(false)
    },
    onError: (err) =>
      toast.error(`${t('collection.toast.verseRemovedError')}: ${err.message}`),
  })

  const { mutate: enableShareMutate, isPending: isGeneratingLink } =
    useMutation({
      mutationFn: enableSharing,
      onSuccess: (data) => {
        queryClient.setQueryData(
          ['collection', collectionId],
          (oldData: Collection | undefined) =>
            oldData ? { ...oldData, share_token: data.share_token } : oldData,
        )
        toast.success('Public link has been generated!')
      },
      onError: (err) => toast.error(`Error: ${err.message}`),
    })

  const { mutate: disableShareMutate, isPending: isDisablingLink } =
    useMutation({
      mutationFn: disableSharing,
      onSuccess: () => {
        queryClient.setQueryData(
          ['collection', collectionId],
          (oldData: Collection | undefined) =>
            oldData ? { ...oldData, share_token: null } : oldData,
        )
        toast.info('Public link has been disabled.')
        setIsShareModalOpen(false)
      },
      onError: (err) => toast.error(`Error: ${err.message}`),
    })

  const openDeleteDialog = (target: DialogTarget) => {
    setDialogTarget(target)
    setIsDeleteDialogOpen(true)
  }

  if (isLoading) return <div>{t('collection.loading')}</div>
  if (isError)
    return (
      <p className="text-red-500">
        {t('collection.error', { message: error.message })}
      </p>
    )
  if (!collection) return <p>{t('collection.notFound')}</p>

  const verses = collection.verses || []
  const dialogDescription =
    dialogTarget?.type === 'collection'
      ? t('collection.deleteDialog.description.collection', {
          name: collection.name,
        })
      : dialogTarget?.type === 'verse'
        ? t('collection.deleteDialog.description.verse', {
            surah: dialogTarget.item.surah_name,
            verse: dialogTarget.item.verse_number,
          })
        : ''

  return (
    <>
      <div className="space-y-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold">{collection.name}</h1>
            <p className="text-lg text-muted-foreground mt-1">
              {collection.description}
            </p>
          </div>
          <div className="flex gap-2">
            {session?.isVerified && (
              <Button
                variant="outline"
                onClick={() => setIsShareModalOpen(true)}
              >
                <Share2Icon className="mr-2 h-4 w-4" />
                Share
              </Button>
            )}
            <Button onClick={() => setIsExportModalOpen(true)}>
              <DownloadIcon className="mr-2 h-4 w-4" />
              Export
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link
                    to="/dashboard/collections/$collectionId/edit"
                    params={{ collectionId }}
                  >
                    <PencilIcon className="mr-2 h-4 w-4" />
                    <span>{t('collection.actions.edit')}</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => openDeleteDialog({ type: 'collection' })}
                  className="text-red-600 focus:text-red-600"
                >
                  <Trash2Icon className="mr-2 h-4 w-4" />
                  <span>{t('collection.actions.delete')}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="space-y-4">
          {verses.length > 0 && (
            <>
              <InfoCard />
              <h2 className="text-2xl font-semibold border-b pb-2 !mt-6">
                {t('collection.versesTitle', { count: verses.length })}
              </h2>
            </>
          )}

          {verses.length > 0 ? (
            <div className="space-y-4">
              {verses.map((verse) => (
                <CollectionVerseCard
                  key={verse.id}
                  verse={verse}
                  onDelete={() =>
                    openDeleteDialog({ type: 'verse', item: verse })
                  }
                />
              ))}
            </div>
          ) : (
            <EmptyStateWithGuide />
          )}
        </div>
      </div>

      {isExportModalOpen && (
        <ExportModal
          isOpen={isExportModalOpen}
          onOpenChange={setIsExportModalOpen}
          collectionId={parseInt(collectionId)}
          collectionName={collection.name}
        />
      )}
      {isShareModalOpen && (
        <ShareModal
          isOpen={isShareModalOpen}
          onOpenChange={setIsShareModalOpen}
          collectionName={collection.name}
          shareToken={collection.share_token || null}
          onGenerateLink={() => enableShareMutate(collectionId)}
          onDisableLink={() => disableShareMutate(collectionId)}
          isGenerating={isGeneratingLink}
          isDisabling={isDisablingLink}
        />
      )}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('collection.deleteDialog.title')}
            </AlertDialogTitle>
            <AlertDialogDescription>{dialogDescription}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (dialogTarget?.type === 'collection') {
                  deleteCollectionMutate(collectionId)
                } else if (dialogTarget?.type === 'verse') {
                  removeVerseMutate({
                    collectionId,
                    verseId: dialogTarget.item.id,
                  })
                }
              }}
              className="bg-red-500 hover:bg-red-600"
            >
              {t('collection.deleteDialog.confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
