import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { Curriculum } from '@/types/api'
import { PlusCircleIcon } from 'lucide-react'

export const Route = createFileRoute('/dashboard/curriculums/')({
    component: CurriculumsPage,
})

const getCurriculums = (): Promise<Curriculum[]> => {
    return authenticatedFetch('/curriculums');
}

function CurriculumsPage() {
    const { data: curriculums, isLoading, isError, error } = useQuery({
        queryKey: ['curriculums'],
        queryFn: getCurriculums,
    })

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">My Curriculums</h1>
                <Link to="/dashboard/curriculums/new">
                    <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
                        <PlusCircleIcon className="h-4 w-4" />
                        Create New
                    </button>
                </Link>
            </div>

            {isLoading && <p>Loading curriculums...</p>}
            {isError && <p className="text-red-500">Error: {error.message}</p>}

            {curriculums && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {curriculums.map(curr => (
                        <div key={curr.id} className="border rounded-lg bg-white shadow-sm overflow-hidden">
                            <div className="p-4 border-b">
                                <h3 className="text-lg font-semibold">{curr.name}</h3>
                                <p className="text-gray-600 text-sm mt-1">{curr.description || 'No description provided.'}</p>
                            </div>
                            <div className="p-4">
                                <p className="text-sm text-gray-500">
                                    Created: {new Date(curr.created_at).toLocaleDateString()}
                                </p>
                            </div>
                            <div className="p-4 border-t bg-gray-50">
                                <Link to="/dashboard/curriculums/$curriculumId" params={{ curriculumId: curr.id.toString() }}>
                                    <button className="text-sm border border-gray-300 rounded px-3 py-1 hover:bg-gray-100">
                                        View Details
                                    </button>
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}