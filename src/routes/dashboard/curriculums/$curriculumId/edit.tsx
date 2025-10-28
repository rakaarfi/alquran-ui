import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { Curriculum } from '@/types/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { toast } from 'sonner'

export const Route = createFileRoute('/dashboard/curriculums/$curriculumId/edit')({
  component: EditCurriculumPage,
})

const getCurriculumDetails = (id: string): Promise<Curriculum> => authenticatedFetch(`/curriculums/${id}`);
const updateCurriculum = ({ id, payload }: { id: string, payload: Partial<Curriculum> }): Promise<Curriculum> => {
    return authenticatedFetch(`/curriculums/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
    });
}

function EditCurriculumPage() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { curriculumId } = Route.useParams();

    const { data: curriculum, isLoading } = useQuery({
        queryKey: ['curriculum', curriculumId],
        queryFn: () => getCurriculumDetails(curriculumId),
    });

    const mutation = useMutation({
        mutationFn: updateCurriculum,
        onSuccess: (updatedData) => {
            queryClient.invalidateQueries({ queryKey: ['curriculums'] }); // Invalidate list
            queryClient.setQueryData(['curriculum', curriculumId], updatedData); // Update detail cache
            navigate({ to: '/dashboard/curriculums' });
            toast.success("Curriculum updated successfully!");
        },
        onError: (err) => toast.error(`Update failed: ${err.message}`),
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const payload = {
            name: formData.get('name') as string,
            description: formData.get('description') as string,
        };
        mutation.mutate({ id: curriculumId, payload });
    };

    if (isLoading) return <div>Loading curriculum...</div>
    if (!curriculum) return <div>Curriculum not found.</div>

    return (
        <Card className="max-w-2xl mx-auto">
            <CardHeader>
                <CardTitle>Edit Curriculum</CardTitle>
                <CardDescription>Update the details for your curriculum.</CardDescription>
            </CardHeader>
            <CardContent>
                <form id="edit-curriculum-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Curriculum Name</Label>
                        <Input id="name" name="name" required defaultValue={curriculum.name} disabled={mutation.isPending} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Description (Optional)</Label>
                        <Textarea id="description" name="description" defaultValue={curriculum.description || ''} disabled={mutation.isPending} />
                    </div>
                </form>
            </CardContent>
            <CardFooter>
                 <Button type="submit" form="edit-curriculum-form" disabled={mutation.isPending}>
                    {mutation.isPending ? 'Saving...' : 'Save Changes'}
                 </Button>
            </CardFooter>
        </Card>
    )
}