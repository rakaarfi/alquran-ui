import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'

export const Route = createFileRoute('/dashboard/curriculums/new')({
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
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: createCurriculum,
        onSuccess: () => {
            // Invalidate query 'curriculums' agar daftar diperbarui otomatis
            queryClient.invalidateQueries({ queryKey: ['curriculums'] });
            // Redirect kembali ke halaman daftar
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
        <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-md">
            <div className="mb-6">
                <h1 className="text-2xl font-bold">Create New Curriculum</h1>
                <p className="text-gray-600">Fill in the details for your new curriculum.</p>
            </div>
            <div>
                <form id="new-curriculum-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Curriculum Name</label>
                        <input
                            id="name"
                            name="name"
                            required
                            disabled={mutation.isPending}
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description (Optional)</label>
                        <textarea
                            id="description"
                            name="description"
                            disabled={mutation.isPending}
                            rows={4}
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                </form>
                {mutation.isError && (
                    <p className="text-sm text-red-500 mt-4">{mutation.error.message}</p>
                )}
            </div>
            <div className="mt-6">
                <button type="submit" form="new-curriculum-form" disabled={mutation.isPending} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50">
                    {mutation.isPending ? 'Saving...' : 'Save Curriculum'}
                </button>
            </div>
        </div>
    )
}