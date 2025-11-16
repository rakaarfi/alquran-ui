import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { TajwidRule } from '@/types/api'
import { humanizeRuleName } from '@/lib/utils'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'

export const Route = createFileRoute(
  '/_auth/dashboard/curriculums/$curriculumId/levels/new',
)({
  component: NewLevelPage,
})

const getAllTajwidRules = (): Promise<TajwidRule[]> => {
  return authenticatedFetch('/rules')
}

const createLevel = (payload: any) => {
  return authenticatedFetch('/levels', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

function NewLevelPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { curriculumId } = Route.useParams()

  const { data: allRules, isLoading: isLoadingRules } = useQuery({
    queryKey: ['allTajwidRules'],
    queryFn: getAllTajwidRules,
    staleTime: Infinity,
  })

  const mutation = useMutation({
    mutationFn: createLevel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['curriculum', curriculumId] })
      navigate({
        to: '/dashboard/curriculums/$curriculumId',
        params: { curriculumId },
      })
    },
  })

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const rules = formData.getAll('rules').map(Number)

    const payload = {
      curriculum_id: parseInt(curriculumId),
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      level_order: parseInt(formData.get('level_order') as string),
      rules: rules,
    }
    mutation.mutate(payload)
  }

  if (isLoadingRules) {
    return <div>{t('level.new.loading')}</div>
  }

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>{t('level.new.title')}</CardTitle>
        <CardDescription>
          {t('level.new.description', { name: curriculumId })}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form id="new-level-form" onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name">{t('level.new.nameLabel')}</Label>
              <Input
                id="name"
                name="name"
                required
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
                disabled={mutation.isPending}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">
              {t('curriculum.new.descriptionLabel')}
            </Label>
            <Textarea
              id="description"
              name="description"
              disabled={mutation.isPending}
              rows={4}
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
          form="new-level-form"
          disabled={mutation.isPending}
        >
          {mutation.isPending
            ? t('level.new.savingButton')
            : t('level.new.saveButton')}
        </Button>
      </CardFooter>
    </Card>
  )
}
