import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { Collection } from '@/types/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/card'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

export const Route = createFileRoute('/_auth/dashboard/collections/$collectionId/edit')({
  component: EditCollectionPage,
})

// --- API Functions ---
const getCollectionDetails = (id: string): Promise<Collection> => authenticatedFetch(`/collections/${id}`);
const updateCollection = ({ id, payload }: { id: string, payload: Partial<Collection> }): Promise<Collection> => {
    return authenticatedFetch(`/collections/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

function EditCollectionPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { collectionId } = Route.useParams();

    const { data: collection, isLoading } = useQuery({
        queryKey: ['collection', collectionId],
        queryFn: () => getCollectionDetails(collectionId),
        // Kita hanya perlu data awal, jadi tidak perlu sering refetch
        staleTime: 5 * 60 * 1000, 
    });

    const mutation = useMutation({
        mutationFn: updateCollection,
        onSuccess: (updatedData) => {
            // Update cache detail secara manual untuk data instan
            queryClient.setQueryData(['collection', collectionId], updatedData);
            // Invalidate daftar koleksi agar diperbarui di halaman utama
            queryClient.invalidateQueries({ queryKey: ['collections'] });
            
            toast.success(t('collection.toast.updatedSuccess'));
            navigate({ to: '/dashboard/collections/$collectionId', params: { collectionId } });
        },
        onError: (err) => toast.error(`${t('collection.toast.updatedError')}: ${err.message}`),
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const payload = {
            name: formData.get('name') as string,
            description: formData.get('description') as string,
        };
        mutation.mutate({ id: collectionId, payload });
    };

    if (isLoading) return <div>{t('collection.loading')}</div>
    if (!collection) return <div>{t('collection.notFound')}</div>

    return (
        <Card className="max-w-2xl mx-auto">
            <CardHeader>
                <CardTitle>{t('collection.edit.title')}</CardTitle>
                <CardDescription>{t('collection.edit.description')}</CardDescription>
            </CardHeader>
            <form id="edit-collection-form" onSubmit={handleSubmit}>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">{t('collection.new.nameLabel')}</Label>
                        <Input 
                            id="name" 
                            name="name" 
                            required 
                            defaultValue={collection.name} 
                            disabled={mutation.isPending} 
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">{t('collection.new.descriptionLabel')}</Label>
                        <Textarea 
                            id="description" 
                            name="description" 
                            defaultValue={collection.description || ''} 
                            disabled={mutation.isPending} 
                        />
                    </div>
                </CardContent>
                <CardFooter>
                    <Button type="submit" form="edit-collection-form" disabled={mutation.isPending}>
                        {mutation.isPending ? t('collection.edit.savingButton') : t('collection.edit.saveButton')}
                    </Button>
                </CardFooter>
            </form>
        </Card>
    )
}