import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { TajwidRule } from '@/types/api'
import { humanizeRuleName } from '@/lib/utils'

export const Route = createFileRoute('/dashboard/curriculums/$curriculumId/levels/new')({
  component: NewLevelPage,
})

// Fetcher untuk mendapatkan semua aturan tajwid
const getAllTajwidRules = (): Promise<TajwidRule[]> => {
    return authenticatedFetch('/rules');
}

const createLevel = (payload: any) => {
    return authenticatedFetch('/levels', {
        method: 'POST',
        body: JSON.stringify(payload),
    });
}

function NewLevelPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { curriculumId } = Route.useParams();

  // Ambil semua aturan untuk ditampilkan sebagai checkbox
  const { data: allRules, isLoading: isLoadingRules } = useQuery({
    queryKey: ['allTajwidRules'],
    queryFn: getAllTajwidRules,
    staleTime: Infinity, // Data ini sangat statis
  });

  const mutation = useMutation({
    mutationFn: createLevel,
    onSuccess: () => {
        // Invalidate query untuk detail kurikulum spesifik ini
        queryClient.invalidateQueries({ queryKey: ['curriculum', curriculumId] });
        navigate({ to: '/dashboard/curriculums/$curriculumId', params: { curriculumId } });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const rules = formData.getAll('rules').map(Number); // Ambil semua checkbox 'rules' dan ubah ke angka

    const payload = {
        curriculum_id: parseInt(curriculumId),
        name: formData.get('name') as string,
        description: formData.get('description') as string,
        level_order: parseInt(formData.get('level_order') as string),
        rules: rules,
    };
    mutation.mutate(payload);
  };
  
  if (isLoadingRules) {
    return <div>Loading rules...</div>
  }

  return (
    <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-md">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Add New Level</h1>
        <p className="text-gray-600">
          Adding a new level to curriculum <span className="font-bold">{curriculumId}</span>.
        </p>
      </div>
      <div>
        <form id="new-level-form" onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">Level Name</label>
              <input 
                id="name" 
                name="name" 
                required 
                disabled={mutation.isPending}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="level_order" className="block text-sm font-medium text-gray-700">Level Order</label>
              <input 
                id="level_order" 
                name="level_order" 
                type="number" 
                required 
                disabled={mutation.isPending}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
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
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Select Tajwid Rules</label>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4 border rounded-md max-h-96 overflow-y-auto">
                {allRules?.map(rule => (
                    <div key={rule.id} className="flex items-center gap-2">
                        <input 
                          type="checkbox" 
                          id={`rule-${rule.id}`} 
                          name="rules" 
                          value={rule.id} 
                          className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                        />
                        <label 
                          htmlFor={`rule-${rule.id}`} 
                          className="font-normal cursor-pointer text-sm"
                        >
                            {humanizeRuleName(rule.rule_name)}
                        </label>
                    </div>
                ))}
            </div>
          </div>
        </form>
        {mutation.isError && (
          <p className="text-sm text-red-500 mt-4">{mutation.error.message}</p>
        )}
      </div>
      <div className="mt-6">
        <button 
          type="submit" 
          form="new-level-form" 
          disabled={mutation.isPending}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {mutation.isPending ? 'Saving...' : 'Save Level'}
        </button>
      </div>
    </div>
  )
}