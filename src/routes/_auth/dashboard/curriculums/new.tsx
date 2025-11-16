import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

export const Route = createFileRoute('/_auth/dashboard/curriculums/new')({
    component: NewCurriculumPage,
})

type NewCurriculumPayload = {
    name: string;
    description?: string;
}

const createCurriculum = (payload: NewCurriculumPayload) => {
    return authenticatedFetch('/curriculums', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

function NewCurriculumPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: createCurriculum,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['curriculums'] });
            navigate({ to: '/dashboard/curriculums' });
        },
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const payload: NewCurriculumPayload = {
            name: formData.get('name') as string,
            description: formData.get('description') as string,
        };
        mutation.mutate(payload);
    };

    return (
        <Card className="max-w-2xl mx-auto">
            <CardHeader>
                <CardTitle>{t('curriculum.new.title')}</CardTitle>
                <CardDescription>{t('curriculum.new.description')}</CardDescription>
            </CardHeader>
            <CardContent>
                <form id="new-curriculum-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">{t('curriculum.new.nameLabel')}</Label>
                        <Input
                            id="name"
                            name="name"
                            required
                            disabled={mutation.isPending}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">{t('curriculum.new.descriptionLabel')}</Label>
                        <Textarea
                            id="description"
                            name="description"
                            disabled={mutation.isPending}
                            rows={4}
                        />
                    </div>
                </form>
                {mutation.isError && (
                    <p className="text-sm text-red-500 mt-4">{mutation.error.message}</p>
                )}
            </CardContent>
            <CardFooter>
                <Button type="submit" form="new-curriculum-form" disabled={mutation.isPending}>
                    {mutation.isPending ? t('curriculum.new.savingButton') : t('curriculum.new.saveButton')}
                </Button>
            </CardFooter>
        </Card>
    )
}