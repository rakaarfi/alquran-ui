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
    onSuccess: (_, deletedLevelId) => {
      queryClient.invalidateQueries({ queryKey: ['curriculum', curriculumId] })
      toast.success(
        `Level "${levelToDelete?.name}" has been successfully deleted.`,
      )
      setLevelToDelete(null)
    },
    onError: (err) => {
      toast.error(`Failed to delete level: ${err.message}`)
      setLevelToDelete(null)
    },
  })

  const ruleIdToNameMap = new Map<number, string>()
  if (allRules) {
    allRules.forEach((rule) => ruleIdToNameMap.set(rule.id, rule.rule_name))
  }

  if (isLoading) return <div>Loading details...</div>
  if (isError) return <p className="text-red-500">Error: {error.message}</p>
  if (!curriculum) return <p>Curriculum not found.</p>

  return (
    <>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">{curriculum.name}</h1>
          <p className="text-lg text-gray-600 mt-1">{curriculum.description}</p>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center border-b pb-2">
            <h2 className="text-2xl font-semibold">Levels</h2>
            <Button asChild>
              <Link
                to="/dashboard/curriculums/$curriculumId/levels/new"
                params={{ curriculumId }}
              >
                <PlusCircleIcon className="mr-2 h-4 w-4" />
                Add New Level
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
                        Level {level.level_order}: {level.name}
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
                    <h4 className="font-semibold mb-2">Targeted Rules:</h4>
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
                      <p className="text-sm text-gray-500">
                        No specific rules targeted for this level.
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <p>No levels have been added to this curriculum yet.</p>
          )}
        </div>
      </div>

      <AlertDialog
        open={!!levelToDelete}
        onOpenChange={(open) => !open && setLevelToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              level <span className="font-bold">"{levelToDelete?.name}"</span>.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (levelToDelete) {
                  deleteMutation.mutate(levelToDelete.id)
                }
              }}
              className="bg-red-500 hover:bg-red-600"
            >
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
