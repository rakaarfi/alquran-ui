import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { TajwidRule, Level } from '@/types/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { humanizeRuleName } from '@/lib/utils'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

export const Route = createFileRoute(
  '/_auth/dashboard/curriculums/$curriculumId/levels/$Lid/edit',
)({
  component: EditLevelPage,
})

const getAllTajwidRules = (): Promise<TajwidRule[]> =>
  authenticatedFetch('/rules')
const getLevelDetails = (levelId: string): Promise<Level> =>
  authenticatedFetch(`/levels/${levelId}`)
const updateLevel = ({
  levelId,
  payload,
}: {
  levelId: string
  payload: any
}): Promise<Level> => {
  return authenticatedFetch(`/levels/${levelId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

function EditLevelPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { curriculumId, Lid } = Route.useParams()

  const { data: allRules, isLoading: isLoadingRules } = useQuery({
    queryKey: ['allTajwidRules'],
    queryFn: getAllTajwidRules,
    staleTime: Infinity,
  })

  const { data: levelData, isLoading: isLoadingLevel } = useQuery({
    queryKey: ['level', Lid],
    queryFn: () => getLevelDetails(Lid),
  })

  const mutation = useMutation({
    mutationFn: updateLevel,
    onSuccess: (updatedLevel) => {
      queryClient.invalidateQueries({ queryKey: ['curriculum', curriculumId] })
      queryClient.invalidateQueries({ queryKey: ['level', Lid] })
      navigate({
        to: '/dashboard/curriculums/$curriculumId',
        params: { curriculumId },
      })
      toast.success(
        t('level.toast.updatedSuccess', { name: updatedLevel.name }),
      )
    },
    onError: (err) =>
      toast.error(t('level.toast.updatedError', { message: err.message })),
  })

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const rules = formData.getAll('rules').map(Number)

    const payload = {
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      level_order: parseInt(formData.get('level_order') as string),
      rules: rules,
    }
    mutation.mutate({ levelId: Lid, payload })
  }

  if (isLoadingRules || isLoadingLevel)
    return <div>{t('level.edit.loading')}</div>
  if (!levelData) return <div>{t('level.edit.notFound')}</div>

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>{t('level.edit.title')}</CardTitle>
        <CardDescription>
          {t('level.edit.description', { name: levelData.name })}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          id="edit-level-form"
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name">{t('level.new.nameLabel')}</Label>
              <Input
                id="name"
                name="name"
                required
                defaultValue={levelData.name}
                disabled={mutation.isPending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="level_order">{t('level.new.orderLabel')}</Label>
              <Input
                id="level_order"
                name="level_order"
                type="number"
                required
                defaultValue={levelData.level_order}
                disabled={mutation.isPending}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">
              {t('curriculum.edit.descriptionLabel')}
            </Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={levelData.description || ''}
              disabled={mutation.isPending}
            />
          </div>
          <div className="space-y-2">
            <Label>{t('level.new.rulesLabel')}</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4 border rounded-md max-h-96 overflow-y-auto">
              {allRules?.map((rule) => (
                <div key={rule.id} className="flex items-center gap-2">
                  <Checkbox
                    id={`rule-${rule.id}`}
                    name="rules"
                    value={rule.id.toString()}
                    defaultChecked={levelData.rules.includes(rule.id)}
                  />
                  <Label
                    htmlFor={`rule-${rule.id}`}
                    className="font-normal cursor-pointer"
                  >
                    {humanizeRuleName(rule.rule_name)}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        </form>
        {mutation.isError && (
          <p className="text-sm text-red-500 mt-4">{mutation.error.message}</p>
        )}
      </CardContent>
      <CardFooter>
        <Button
          type="submit"
          form="edit-level-form"
          disabled={mutation.isPending}
        >
          {mutation.isPending
            ? t('curriculum.edit.savingButton')
            : t('curriculum.edit.saveButton')}
        </Button>
      </CardFooter>
    </Card>
  )
}
