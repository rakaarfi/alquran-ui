import { useState, useEffect } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { Curriculum, Level, TajwidRule } from '@/types/api'
import { Button } from '@/components/ui/button'
import { PlusCircleIcon } from 'lucide-react'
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
import {
  DndContext,
  closestCenter,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { SortableLevelCard } from '@/components/curriculum/SortableLevelCard'

export const Route = createFileRoute('/_auth/dashboard/curriculums/$curriculumId/')({
  component: CurriculumDetailPage,
})

const getCurriculumDetails = (id: string): Promise<Curriculum> =>
  authenticatedFetch(`/curriculums/${id}`)
const getAllTajwidRules = (): Promise<TajwidRule[]> =>
  authenticatedFetch('/rules')
const deleteLevel = (levelId: number): Promise<null> =>
  authenticatedFetch(`/levels/${levelId}`, { method: 'DELETE' })

// --- FUNGSI MUTATION BARU ---
const reorderLevels = ({
  curriculumId,
  level_ids,
}: {
  curriculumId: string
  level_ids: number[]
}): Promise<null> => {
  return authenticatedFetch(`/curriculums/${curriculumId}/reorder-levels`, {
    method: 'PUT',
    body: JSON.stringify({ level_ids }),
  })
}

function CurriculumDetailPage() {
  const { t } = useTranslation()
  const { curriculumId } = Route.useParams()
  const queryClient = useQueryClient()
  const [levelToDelete, setLevelToDelete] = useState<Level | null>(null)
  const [levels, setLevels] = useState<Level[]>([])

  const {
    data: curriculum,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['curriculum', curriculumId],
    queryFn: () => getCurriculumDetails(curriculumId),
  })

  useEffect(() => {
    if (curriculum?.levels) {
      setLevels(curriculum.levels)
    }
  }, [curriculum])

  const { data: allRules } = useQuery({
    queryKey: ['allTajwidRules'],
    queryFn: getAllTajwidRules,
    staleTime: Infinity,
  })

  const reorderMutation = useMutation({
    mutationFn: reorderLevels,
    onSuccess: () => {
      toast.success('Levels reordered successfully!')
      queryClient.invalidateQueries({ queryKey: ['curriculum', curriculumId] })
    },
    onError: (err, variables) => {
      toast.error(`Failed to reorder: ${err.message}`)
      // Rollback optimistic update on error by refetching
      queryClient.invalidateQueries({ queryKey: ['curriculum', curriculumId] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteLevel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['curriculum', curriculumId] })
      toast.success(
        t('level.toast.deletedSuccess', { name: levelToDelete?.name }),
      )
      setLevelToDelete(null)
    },
    onError: (err) => {
      toast.error(t('level.toast.deletedError', { message: err.message }))
      setLevelToDelete(null)
    },
  })

  const ruleIdToNameMap = new Map<number, string>()
  if (allRules) {
    allRules.forEach((rule) => ruleIdToNameMap.set(rule.id, rule.rule_name))
  }

  // Gunakan sensor untuk kontrol drag yang lebih baik
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Mulai drag setelah mouse bergerak 8px
      },
    }),
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      const oldIndex = levels.findIndex((l) => l.id === active.id)
      const newIndex = levels.findIndex((l) => l.id === over.id)

      // Perbarui UI secara optimis
      const newLevels = arrayMove(levels, oldIndex, newIndex).map(
        (level, index) => ({
          ...level,
          level_order: index + 1,
        }),
      )
      setLevels(newLevels)

      // Kirim perubahan ke backend
      const level_ids = newLevels.map((l) => l.id)
      reorderMutation.mutate({ curriculumId, level_ids })
    }
  }

  if (isLoading) return <div>{t('curriculum.loadingDetails')}</div>
  if (isError)
    return (
      <p className="text-red-500">
        {t('common.errorWithMessage', { message: error.message })}
      </p>
    )
  if (!curriculum) return <p>{t('curriculum.notFound')}</p>

  return (
    <>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">{curriculum.name}</h1>
          <p className="text-lg text-muted-foreground mt-1">
            {curriculum.description}
          </p>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center border-b pb-2">
            <h2 className="text-2xl font-semibold">
              {t('curriculum.detail.levelsTitle')}
            </h2>
            <Button asChild>
              <Link
                to="/dashboard/curriculums/$curriculumId/levels/new"
                params={{ curriculumId }}
              >
                <PlusCircleIcon className="mr-2 h-4 w-4" />
                {t('curriculum.detail.addNewLevel')}
              </Link>
            </Button>
          </div>

          {levels.length > 0 ? (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={levels.map((l) => l.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-4">
                  {levels.map((level) => (
                    <SortableLevelCard
                      key={level.id}
                      level={level}
                      ruleIdToNameMap={ruleIdToNameMap}
                      curriculumId={curriculumId}
                      onDelete={setLevelToDelete}
                      isDeleting={deleteMutation.isPending}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          ) : (
            <p>{t('curriculum.detail.noLevels')}</p>
          )}
        </div>
      </div>

      <AlertDialog
        open={!!levelToDelete}
        onOpenChange={(open) => !open && setLevelToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('level.deleteDialog.title')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('level.deleteDialog.description', {
                name: levelToDelete?.name,
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (levelToDelete) {
                  deleteMutation.mutate(levelToDelete.id)
                }
              }}
              className="bg-red-500 hover:bg-red-600"
            >
              {t('level.deleteDialog.confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
