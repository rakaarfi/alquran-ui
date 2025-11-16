import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { Curriculum } from '@/types/api'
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

export const Route = createFileRoute('/_auth/dashboard/curriculums/')({
  component: CurriculumsPage,
})

const getCurriculums = (): Promise<Curriculum[]> =>
  authenticatedFetch('/curriculums')
const deleteCurriculum = (curriculum: Curriculum): Promise<null> =>
  authenticatedFetch(`/curriculums/${curriculum.id}`, { method: 'DELETE' })

function CurriculumsPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [itemToDelete, setItemToDelete] = useState<Curriculum | null>(null)

  const {
    data: curriculums,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['curriculums'],
    queryFn: getCurriculums,
  })

  const deleteMutation = useMutation({
    mutationFn: deleteCurriculum,
    onSuccess: (_, deletedCurriculum) => {
      queryClient.invalidateQueries({ queryKey: ['curriculums'] })
      toast.success(
        t('curriculum.deleteDialog.success', { name: deletedCurriculum.name }),
      )
      setItemToDelete(null)
    },
    onError: (err) => {
      toast.error(t('curriculum.deleteDialog.error', { message: err.message }))
      setItemToDelete(null)
    },
  })

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{t('curriculum.title')}</h1>
        <Button asChild>
          <Link to="/dashboard/curriculums/new">
            <PlusCircleIcon className="mr-2 h-4 w-4" />
            {t('curriculum.createNew')}
          </Link>
        </Button>
      </div>

      {isLoading && <p>{t('curriculum.loading')}</p>}
      {isError && (
        <p className="text-red-500">
          {t('curriculum.error', { message: error.message })}
        </p>
      )}

      {curriculums && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {curriculums.map((curr) => (
            <Card key={curr.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="pr-4">{curr.name}</CardTitle>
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
                    <DropdownMenuContent>
                      <DropdownMenuItem asChild>
                        <Link
                          to="/dashboard/curriculums/$curriculumId/edit"
                          params={{ curriculumId: curr.id.toString() }}
                        >
                          <PencilIcon className="mr-2 h-4 w-4" />
                          <span>{t('curriculum.actions.edit')}</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setItemToDelete(curr)}
                        className="text-red-600 focus:text-red-600 focus:bg-red-50"
                      >
                        <Trash2Icon className="mr-2 h-4 w-4" />
                        <span>{t('curriculum.actions.delete')}</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <CardDescription>
                  {curr.description || t('curriculum.noDescription')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {t('curriculum.created')}:{' '}
                  {new Date(curr.created_at).toLocaleDateString()}
                </p>
              </CardContent>
              <CardFooter>
                <Button asChild className="w-full">
                  <Link
                    to="/dashboard/curriculums/$curriculumId"
                    params={{ curriculumId: curr.id.toString() }}
                  >
                    {t('curriculum.viewDetails')}
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog
        open={!!itemToDelete}
        onOpenChange={(open) => !open && setItemToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('curriculum.deleteDialog.title')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('curriculum.deleteDialog.description', {
                name: itemToDelete?.name,
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {t('curriculum.deleteDialog.cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                itemToDelete && deleteMutation.mutate(itemToDelete)
              }
              className="bg-red-500 hover:bg-red-600"
            >
              {t('curriculum.deleteDialog.confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
