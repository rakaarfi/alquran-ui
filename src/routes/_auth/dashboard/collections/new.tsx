import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

export const Route = createFileRoute('/_auth/dashboard/collections/new')({
    component: NewCollectionPage,
})

type NewCollectionPayload = {
    name: string;
    description?: string;
}

const createCollection = (payload: NewCollectionPayload) => {
    return authenticatedFetch('/collections', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

function NewCollectionPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: createCollection,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['collections'] });
            toast.success(t('collection.toast.createdSuccess'));
            navigate({ to: '/dashboard/collections' });
        },
        onError: (err) => {
            toast.error(`${t('collection.toast.createdError')}: ${err.message}`);
        }
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const payload: NewCollectionPayload = {
            name: formData.get('name') as string,
            description: formData.get('description') as string,
        };
        mutation.mutate(payload);
    };

    return (
        <Card className="max-w-2xl mx-auto">
            <CardHeader>
                <CardTitle>{t('collection.new.title')}</CardTitle>
                <CardDescription>{t('collection.new.description')}</CardDescription>
            </CardHeader>
            <form id="new-collection-form" onSubmit={handleSubmit}>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">{t('collection.new.nameLabel')}</Label>
                        <Input
                            id="name"
                            name="name"
                            required
                            disabled={mutation.isPending}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">{t('collection.new.descriptionLabel')}</Label>
                        <Textarea
                            id="description"
                            name="description"
                            disabled={mutation.isPending}
                            rows={3}
                        />
                    </div>
                </CardContent>
                <CardFooter>
                    <Button type="submit" disabled={mutation.isPending}>
                        {mutation.isPending ? t('collection.new.savingButton') : t('collection.new.saveButton')}
                    </Button>
                </CardFooter>
            </form>
        </Card>
    )
}