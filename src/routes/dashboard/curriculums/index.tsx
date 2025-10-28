import { useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { Curriculum } from '@/types/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { PlusCircleIcon, MoreHorizontal, PencilIcon, Trash2Icon } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { toast } from 'sonner'

export const Route = createFileRoute('/dashboard/curriculums/')({
  component: CurriculumsPage,
})

const getCurriculums = (): Promise<Curriculum[]> => authenticatedFetch('/curriculums');
// --- PERBAIKAN #1: Fungsi mutasi sekarang menerima seluruh objek Curriculum ---
const deleteCurriculum = (curriculum: Curriculum): Promise<null> => authenticatedFetch(`/curriculums/${curriculum.id}`, { method: 'DELETE' });

function CurriculumsPage() {
    const queryClient = useQueryClient();
    const [itemToDelete, setItemToDelete] = useState<Curriculum | null>(null);

    const { data: curriculums, isLoading, isError, error } = useQuery({
        queryKey: ['curriculums'],
        queryFn: getCurriculums,
    });

    const deleteMutation = useMutation({
        mutationFn: deleteCurriculum,
        // --- PERBAIKAN #2: onSuccess sekarang menerima data yang diteruskan ke mutate ---
        onSuccess: (data, deletedCurriculum) => {
            queryClient.invalidateQueries({ queryKey: ['curriculums'] });
            // Gunakan 'deletedCurriculum.name' yang diteruskan, bukan state 'itemToDelete'
            toast.success(`Curriculum "${deletedCurriculum.name}" was deleted.`);
            setItemToDelete(null);
        },
        onError: (err) => {
            toast.error(`Deletion failed: ${err.message}`);
            setItemToDelete(null);
        }
    });

    return (
        <>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">My Curriculums</h1>
                <Button asChild>
                    <Link to="/dashboard/curriculums/new">
                        <PlusCircleIcon className="mr-2 h-4 w-4" />
                        Create New
                    </Link>
                </Button>
            </div>

            {isLoading && <p>Loading curriculums...</p>}
            {isError && <p className="text-red-500">Error: {error.message}</p>}

            {curriculums && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {curriculums.map(curr => (
                        <Card key={curr.id}>
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <CardTitle className="pr-4">{curr.name}</CardTitle>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="-mt-2 -mr-2">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuItem asChild>
                                                <Link to="/dashboard/curriculums/$curriculumId/edit" params={{ curriculumId: curr.id.toString() }}>
                                                    <PencilIcon className="mr-2 h-4 w-4" />
                                                    <span>Edit</span>
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => setItemToDelete(curr)} className="text-red-600">
                                                <Trash2Icon className="mr-2 h-4 w-4" />
                                                <span>Delete</span>
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                                <CardDescription>{curr.description || 'No description provided.'}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-gray-500">
                                    Created: {new Date(curr.created_at).toLocaleDateString()}
                                </p>
                            </CardContent>
                            <CardFooter>
                                <Button asChild className="w-full">
                                    <Link to="/dashboard/curriculums/$curriculumId" params={{ curriculumId: curr.id.toString() }}>
                                        View Details
                                    </Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}

            <AlertDialog open={!!itemToDelete} onOpenChange={(open) => !open && setItemToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete the curriculum <span className="font-bold">"{itemToDelete?.name}"</span> and all its associated levels. This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        {/* --- PERBAIKAN #3: Teruskan seluruh objek 'itemToDelete' ke mutate --- */}
                        <AlertDialogAction onClick={() => itemToDelete && deleteMutation.mutate(itemToDelete)} className="bg-red-500 hover:bg-red-600">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}