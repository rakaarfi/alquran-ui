import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { Collection } from '@/types/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { PlusCircleIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export const Route = createFileRoute('/dashboard/collections/')({
  component: CollectionsPage,
})

const getCollections = (): Promise<Collection[]> => authenticatedFetch('/collections');

function CollectionsPage() {
    const { t } = useTranslation();

    const { data: collections, isLoading, isError, error } = useQuery({
        queryKey: ['collections'],
        queryFn: getCollections,
    });

    return (
        <>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">{t('collection.title')}</h1>
                <Button asChild>
                    <Link to="/dashboard/collections/new">
                        <PlusCircleIcon className="mr-2 h-4 w-4" />
                        {t('collection.createNew')}
                    </Link>
                </Button>
            </div>

            {isLoading && <p>{t('collection.loading')}</p>}
            {isError && <p className="text-red-500">{t('collection.error', { message: error.message })}</p>}

            {collections && collections.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {collections.map(coll => (
                        <Card key={coll.id}>
                            <CardHeader>
                                <CardTitle className="pr-4">{coll.name}</CardTitle>
                                <CardDescription>{coll.description || t('collection.noDescription')}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-gray-500">
                                    {t('collection.created')}: {new Date(coll.created_at).toLocaleDateString()}
                                </p>
                            </CardContent>
                            <CardFooter>
                                <Button asChild className="w-full">
                                    <Link to="/dashboard/collections/$collectionId" params={{ collectionId: coll.id.toString() }}>
                                        {t('collection.viewDetails')}
                                    </Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
             {collections && collections.length === 0 && (
                <div className="text-center py-12 border-2 border-dashed rounded-lg">
                    <h3 className="text-lg font-semibold">{t('collection.empty.title')}</h3>
                    <p className="text-gray-500 mt-2">{t('collection.empty.description')}</p>
                    <Button asChild className="mt-4">
                        <Link to="/dashboard/collections/new">{t('collection.empty.cta')}</Link>
                    </Button>
                </div>
            )}
        </>
    )
}