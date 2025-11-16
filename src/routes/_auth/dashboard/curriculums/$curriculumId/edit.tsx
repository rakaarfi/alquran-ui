import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { Curriculum } from '@/types/api'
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
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

export const Route = createFileRoute(
  '/_auth/dashboard/curriculums/$curriculumId/edit',
)({
  component: EditCurriculumPage,
})

const getCurriculumDetails = (id: string): Promise<Curriculum> =>
  authenticatedFetch(`/curriculums/${id}`)
const updateCurriculum = ({
  id,
  payload,
}: {
  id: string
  payload: Partial<Curriculum>
}): Promise<Curriculum> => {
  return authenticatedFetch(`/curriculums/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

function EditCurriculumPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { curriculumId } = Route.useParams()

  const { data: curriculum, isLoading } = useQuery({
    queryKey: ['curriculum', curriculumId],
    queryFn: () => getCurriculumDetails(curriculumId),
  })

  const mutation = useMutation({
    mutationFn: updateCurriculum,
    onSuccess: (updatedData) => {
      queryClient.invalidateQueries({ queryKey: ['curriculums'] })
      queryClient.setQueryData(['curriculum', curriculumId], updatedData)
      navigate({ to: '/dashboard/curriculums' })
      toast.success(t('curriculum.edit.toast.success'))
    },
    onError: (err) =>
      toast.error(t('curriculum.edit.toast.error', { message: err.message })),
  })

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const payload = {
      name: formData.get('name') as string,
      description: formData.get('description') as string,
    }
    mutation.mutate({ id: curriculumId, payload })
  }

  if (isLoading) return <div>{t('curriculum.loading')}</div>
  if (!curriculum) return <div>{t('curriculum.notFound')}</div>

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{t('curriculum.edit.title')}</CardTitle>
        <CardDescription>{t('curriculum.edit.description')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          id="edit-curriculum-form"
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="name">{t('curriculum.edit.nameLabel')}</Label>
            <Input
              id="name"
              name="name"
              required
              defaultValue={curriculum.name}
              disabled={mutation.isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">
              {t('curriculum.edit.descriptionLabel')}
            </Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={curriculum.description || ''}
              disabled={mutation.isPending}
            />
          </div>
        </form>
      </CardContent>
      <CardFooter>
        <Button
          type="submit"
          form="edit-curriculum-form"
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
