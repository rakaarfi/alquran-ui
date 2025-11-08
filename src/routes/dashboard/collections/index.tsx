import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { Collection } from '@/types/api'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  PlusCircleIcon,
  MoreHorizontal,
  PencilIcon,
  Trash2Icon,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

export const Route = createFileRoute('/dashboard/collections/')({
  component: CollectionsPage,
})

const getCollections = (): Promise<Collection[]> =>
  authenticatedFetch('/collections')

function CollectionsPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [itemToDelete, setItemToDelete] = useState<Collection | null>(null)

  const {
    data: collections,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['collections'],
    queryFn: getCollections,
  })

  const deleteMutation = useMutation({
    mutationFn: (collectionId: number): Promise<null> =>
      authenticatedFetch(`/collections/${collectionId}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collections'] })
      toast.success(t('collection.toast.deletedSuccess'))
      setItemToDelete(null)
    },
    onError: (err) => {
      toast.error(t('collection.toast.deletedError', { message: err.message }))
      setItemToDelete(null)
    },
  })

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('collection.title')}</h1>
        {/* Tombol Create New sekarang sederhana dan selalu aktif */}
        <Button asChild>
          <Link to="/dashboard/collections/new">
            <PlusCircleIcon className="mr-2 h-4 w-4" />
            {t('collection.createNew')}
          </Link>
        </Button>
      </div>

      {isLoading && <p>{t('collection.loading')}</p>}
      {isError && (
        <p className="text-red-500">
          {t('collection.error', { message: error.message })}
        </p>
      )}

      {collections && collections.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((coll) => (
            <Card key={coll.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="pr-4">{coll.name}</CardTitle>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="-mt-2 -mr-2"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link
                          to="/dashboard/collections/$collectionId/edit"
                          params={{ collectionId: coll.id.toString() }}
                        >
                          <PencilIcon className="mr-2 h-4 w-4" />
                          <span>{t('collection.actions.edit')}</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setItemToDelete(coll)}
                        className="text-red-600 focus:text-red-600"
                      >
                        <Trash2Icon className="mr-2 h-4 w-4" />
                        <span>{t('collection.actions.delete')}</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <CardDescription>
                  {coll.description || t('collection.noDescription')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-500">
                  {t('collection.created')}:{' '}
                  {new Date(coll.created_at).toLocaleDateString()}
                </p>
              </CardContent>
              <CardFooter>
                <Button asChild className="w-full">
                  <Link
                    to="/dashboard/collections/$collectionId"
                    params={{ collectionId: coll.id.toString() }}
                  >
                    {t('collection.viewDetails')}
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {collections && collections.length === 0 && (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <h3 className="text-lg font-semibold">
            {t('collection.empty.title')}
          </h3>
          <p className="text-gray-500 mt-2">
            {t('collection.empty.description')}
          </p>
          <Button asChild className="mt-4">
            <Link to="/dashboard/collections/new">
              {t('collection.empty.cta')}
            </Link>
          </Button>
        </div>
      )}

      <AlertDialog
        open={!!itemToDelete}
        onOpenChange={(open) => !open && setItemToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('collection.deleteDialog.title')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('collection.deleteDialog.description.collection', {
                name: itemToDelete?.name,
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {t('collection.deleteDialog.cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                itemToDelete && deleteMutation.mutate(itemToDelete.id)
              }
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
