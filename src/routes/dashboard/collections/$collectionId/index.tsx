import { useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { Collection, VerseDetail } from '@/types/api'
import { Button } from '@/components/ui/button'
import { toast } from "sonner"
import { useTranslation } from 'react-i18next'
import { Trash2Icon, PencilIcon, XCircleIcon } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from '@/components/ui/badge'
import { humanizeRuleName } from '@/lib/utils'

export const Route = createFileRoute('/dashboard/collections/$collectionId/')({
  component: CollectionDetailPage,
})

// --- Fetcher Functions ---
const getCollectionDetails = (id: string): Promise<Collection> => authenticatedFetch(`/collections/${id}`);
const deleteCollection = (id: string): Promise<null> => authenticatedFetch(`/collections/${id}`, { method: 'DELETE' });
const removeVerseFromCollection = ({ collectionId, verseId }: { collectionId: string, verseId: number }): Promise<null> => {
  return authenticatedFetch(`/collections/${collectionId}/verses/${verseId}`, { method: 'DELETE' });
}

// --- Tipe untuk State Dialog ---
type DialogTarget = 
  | { type: 'collection' }
  | { type: 'verse'; item: VerseDetail };

function CollectionDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { collectionId } = Route.useParams();
  const queryClient = useQueryClient();

  // --- REFAKTOR STATE DIALOG ---
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [dialogTarget, setDialogTarget] = useState<DialogTarget | null>(null);

  // --- Queries ---
  const { data: collection, isLoading, isError, error } = useQuery({
    queryKey: ['collection', collectionId],
    queryFn: () => getCollectionDetails(collectionId),
  });

  // --- Mutations ---
  const deleteCollectionMutation = useMutation({
    mutationFn: deleteCollection,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections'] });
      toast.success(t('collection.toast.deletedSuccess'));
      navigate({ to: '/dashboard/collections' });
    },
    onError: (err) => toast.error(`${t('collection.toast.deletedError')}: ${err.message}`),
    onSettled: () => setIsDialogOpen(false),
  });

  const removeVerseMutation = useMutation({
    mutationFn: removeVerseFromCollection,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collection', collectionId] });
      toast.success(t('collection.toast.verseRemovedSuccess'));
    },
    onError: (err) => toast.error(`${t('collection.toast.verseRemovedError')}: ${err.message}`),
    onSettled: () => setIsDialogOpen(false),
  });
  
  // --- Helper Functions to open dialog ---
  const openDeleteCollectionDialog = () => {
    setDialogTarget({ type: 'collection' });
    setIsDialogOpen(true);
  }

  const openRemoveVerseDialog = (verse: VerseDetail) => {
    setDialogTarget({ type: 'verse', item: verse });
    setIsDialogOpen(true);
  }

  // --- Render Logic ---
  if (isLoading) return <div>{t('collection.loading')}</div>
  if (isError) return <p className="text-red-500">{t('collection.error', { message: error.message })}</p>
  if (!collection) return <p>{t('collection.notFound')}</p>

  const verses = collection.verses || [];
  
  const dialogDescription = dialogTarget?.type === 'collection'
    ? t('collection.deleteDialog.description.collection', { name: collection.name })
    : dialogTarget?.type === 'verse'
    ? t('collection.deleteDialog.description.verse', { surah: dialogTarget.item.surah_name, verse: dialogTarget.item.verse_number })
    : '';

  return (
    <>
      <div className="space-y-6">
        <div className="flex justify-between items-start">
            <div>
                <h1 className="text-3xl font-bold">{collection.name}</h1>
                <p className="text-lg text-gray-600 mt-1">{collection.description}</p>
            </div>
            <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled>
                    <PencilIcon className="mr-2 h-4 w-4" />{t('collection.actions.edit')}
                </Button>
                <Button variant="destructive" size="sm" onClick={openDeleteCollectionDialog}>
                    <Trash2Icon className="mr-2 h-4 w-4" />{t('collection.actions.delete')}
                </Button>
            </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-2xl font-semibold border-b pb-2">
            {t('collection.versesTitle', { count: verses.length })}
          </h2>
          
          {verses.length > 0 ? (
            <div className="space-y-4">
              {verses.map(verse => (
                <div key={verse.id} className="border rounded-lg p-4 bg-white shadow-sm relative group">
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-red-500 hover:bg-red-50 hover:text-red-600"
                      onClick={() => openRemoveVerseDialog(verse)}
                    >
                      <XCircleIcon className="h-5 w-5" />
                    </Button>
                  </div>
                  <div className="mb-3 pb-2 border-b">
                    <h4 className="font-semibold text-gray-800">{verse.surah_name} [{verse.surah_id}:{verse.verse_number}]</h4>
                  </div>
                  <p className="text-2xl text-right font-serif leading-relaxed mb-4" dir="rtl" lang="ar">
                    {verse.text_uthmani}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {verse.tajwid_rules.map(rule => (
                      <Badge key={rule} variant="secondary">{humanizeRuleName(rule)}</Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
                <h3 className="text-lg font-semibold">{t('collection.detail.empty.title')}</h3>
                <p className="text-gray-500 mt-2">{t('collection.detail.empty.description')}</p>
                <Button asChild className="mt-4" variant="outline">
                    <Link to="/">{t('collection.detail.empty.cta')}</Link>
                </Button>
            </div>
          )}
        </div>
      </div>

      {/* --- Dialog dengan Logika Baru --- */}
      <AlertDialog 
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('collection.deleteDialog.title')}</AlertDialogTitle>
            <AlertDialogDescription>
              {dialogDescription}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('collection.deleteDialog.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (dialogTarget?.type === 'collection') {
                  deleteCollectionMutation.mutate(collectionId);
                } else if (dialogTarget?.type === 'verse') {
                  removeVerseMutation.mutate({ collectionId, verseId: dialogTarget.item.id });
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