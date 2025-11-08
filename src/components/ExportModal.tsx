import { useState, useRef, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { Collection, VerseDetail } from '@/types/api'
import { toast } from 'sonner'
import { useDebounce } from '@/hooks/useDebounce'
import { useTranslation } from 'react-i18next'
import {
  Trash2Icon,
  PencilIcon,
  XCircleIcon,
  DownloadIcon,
  MoreHorizontal,
  Share2Icon,
  InfoIcon,
  Loader2,
  EyeIcon,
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
import { ShareModal } from '@/components/ShareModal'

export const Route = createFileRoute('/dashboard/collections/$collectionId/')({
  component: CollectionDetailPage,
})

// --- API Functions ---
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
            <p className="text-lg text-gray-600 mt-1">
              {collection.description}
            </p>
          </div>
          <div className="flex gap-2">
            {/* PERBAIKAN: Tombol Share sekarang tersedia untuk semua pengguna terverifikasi */}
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
                <div
                  key={verse.id}
                  className="border rounded-lg p-4 bg-white shadow-sm relative group"
                >
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-500 hover:bg-red-50 hover:text-red-600"
                      onClick={() =>
                        openDeleteDialog({ type: 'verse', item: verse })
                      }
                    >
                      <XCircleIcon className="h-5 w-5" />
                    </Button>
                  </div>
                  <div className="mb-3 pb-2 border-b">
                    <h4 className="font-semibold text-gray-800">
                      {verse.surah_name} [{verse.surah_id}:{verse.verse_number}]
                    </h4>
                  </div>
                  <p
                    className="text-2xl text-right font-arabic leading-relaxed mb-4"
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
interface ExportModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  collectionId: number
  collectionName: string
}

type ExportOptions = {
  custom_header: string
  show_translation: boolean
  translation_language: 'id' | 'en'
}

// Fungsi fetch yang disederhanakan
const fetchPdfBlob = async (collectionId: number, options: ExportOptions) => {
  const response = await fetch(
    `http://localhost:3000/api/v1/collections/${collectionId}/export`,
    {
      method: 'POST',
      credentials: 'include', // <-- INI KUNCINYA
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(options),
    },
  )

  if (!response.ok) {
    const errorData = await response
      .json()
      .catch(() => ({ message: 'An unknown error occurred' }))
    throw new Error(errorData.message || 'Failed to generate PDF')
  }
  return response.blob()
}

export function ExportModal({
  isOpen,
  onOpenChange,
  collectionId,
  collectionName,
}: ExportModalProps) {
  const [options, setOptions] = useState<ExportOptions>({
    custom_header: '',
    show_translation: true,
    translation_language: 'id',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null)
  const objectUrlRef = useRef<string | null>(null)
  const debouncedOptions = useDebounce(options, 700) // Tambahkan debounce sedikit lebih lama

  const generateAndHandlePdf = async (
    currentOpts: ExportOptions,
    action: 'preview' | 'download',
  ) => {
    setIsLoading(true)
    setPdfBlob(null) // Reset blob saat memulai
    try {
      const blob = await fetchPdfBlob(collectionId, currentOpts)
      setPdfBlob(blob)

      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current)
      }

      const newUrl = URL.createObjectURL(blob)
      objectUrlRef.current = newUrl

      if (action === 'preview') {
        window.open(newUrl, '_blank')
      } else if (action === 'download') {
        const link = document.createElement('a')
        link.href = newUrl
        const safeFilename =
          collectionName.replace(/[^a-z0-9]/gi, '_').toLowerCase() ||
          'collection'
        link.setAttribute('download', `${safeFilename}.pdf`)
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        // Tidak perlu revoke di sini karena mungkin user ingin klik preview lagi
      }
    } catch (error: any) {
      toast.error('PDF Generation Failed', { description: error.message })
      setPdfBlob(null)
    } finally {
      setIsLoading(false)
    }
  }

  // Auto-update preview dinonaktifkan untuk UX yang lebih baik
  // Pengguna sekarang harus mengklik tombol "Preview" secara eksplisit.
  useEffect(() => {
    // Cleanup URL saat modal ditutup
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current)
      }
    }
  }, [])

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Export Collection: {collectionName}</DialogTitle>
          <DialogDescription>
            Configure your export options below.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="header">Custom Header (Optional)</Label>
            <Input
              id="header"
              placeholder="e.g., 'Ujian Tahsin Kelas A'"
              value={options.custom_header}
              onChange={(e) =>
                setOptions((prev) => ({
                  ...prev,
                  custom_header: e.target.value,
                }))
              }
            />
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg border bg-background">
            <Label
              htmlFor="translation-toggle"
              className="flex items-center gap-2"
            >
              <InfoIcon className="h-4 w-4 text-muted-foreground" /> Include
              Translation
            </Label>
            <Switch
              id="translation-toggle"
              checked={options.show_translation}
              onCheckedChange={(checked) =>
                setOptions((prev) => ({ ...prev, show_translation: checked }))
              }
            />
          </div>
          {options.show_translation && (
            <div className="p-4 rounded-lg border bg-background space-y-3">
              <Label>Translation Language</Label>
              <RadioGroup
                value={options.translation_language}
                onValueChange={(value: 'id' | 'en') =>
                  setOptions((prev) => ({
                    ...prev,
                    translation_language: value,
                  }))
                }
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="id" id="lang-id" />
                  <Label htmlFor="lang-id">Indonesia</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="en" id="lang-en" />
                  <Label htmlFor="lang-en">English</Label>
                </div>
              </RadioGroup>
            </div>
          )}
        </div>

        <DialogFooter className="mt-auto pt-4 border-t">
          <Button
            variant="outline"
            onClick={() => generateAndHandlePdf(options, 'preview')}
            disabled={isLoading}
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <EyeIcon className="mr-2 h-4 w-4" />
            Preview
          </Button>
          <Button
            onClick={() => generateAndHandlePdf(options, 'download')}
            disabled={isLoading}
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <DownloadIcon className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
