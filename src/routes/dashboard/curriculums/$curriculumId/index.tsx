import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { Curriculum, Level, TajwidRule } from '@/types/api'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { humanizeRuleName } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { PlusCircleIcon, Trash2Icon, PencilIcon } from 'lucide-react'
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

export const Route = createFileRoute('/dashboard/curriculums/$curriculumId/')({
  component: CurriculumDetailPage,
})

const getCurriculumDetails = (id: string): Promise<Curriculum> =>
  authenticatedFetch(`/curriculums/${id}`)
const getAllTajwidRules = (): Promise<TajwidRule[]> =>
  authenticatedFetch('/rules')
const deleteLevel = (levelId: number): Promise<null> =>
  authenticatedFetch(`/levels/${levelId}`, { method: 'DELETE' })

function CurriculumDetailPage() {
  const { t } = useTranslation()
  const { curriculumId } = Route.useParams()
  const queryClient = useQueryClient()
  const [levelToDelete, setLevelToDelete] = useState<Level | null>(null)

  const {
    data: curriculum,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['curriculum', curriculumId],
    queryFn: () => getCurriculumDetails(curriculumId),
  })

  const { data: allRules } = useQuery({
    queryKey: ['allTajwidRules'],
    queryFn: getAllTajwidRules,
    staleTime: Infinity,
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
          <p className="text-lg text-muted-foreground mt-1">{curriculum.description}</p>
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

          {curriculum.levels && curriculum.levels.length > 0 ? (
            <div className="space-y-4">
              {curriculum.levels.map((level) => (
                <Card key={level.id}>
                  <CardHeader className="flex flex-row justify-between items-start">
                    <div>
                      <CardTitle>
                        {t('level.cardTitle', {
                          order: level.level_order,
                          name: level.name,
                        })}
                      </CardTitle>
                      {level.description && (
                        <CardDescription>{level.description}</CardDescription>
                      )}
                    </div>
                    <div className="flex items-center">
                      <Button asChild variant="ghost" size="icon">
                        <Link
                          to="/dashboard/curriculums/$curriculumId/levels/$Lid/edit"
                          params={{ curriculumId, Lid: level.id.toString() }}
                        >
                          <PencilIcon className="h-4 w-4 text-blue-500" />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setLevelToDelete(level)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2Icon className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <h4 className="font-semibold mb-2">
                      {t('level.rulesLabel')}
                    </h4>
                    {level.rules.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {level.rules.map((ruleId) => (
                          <Badge key={ruleId} variant="secondary">
                            {humanizeRuleName(
                              ruleIdToNameMap.get(ruleId) ||
                                `Rule ID: ${ruleId}`,
                            )}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        {t('level.noRules')}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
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
