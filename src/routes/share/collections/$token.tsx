import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import type { Collection } from '@/types/api'
import { Badge } from '@/components/ui/badge'
import { humanizeRuleName } from '@/lib/utils'

export const Route = createFileRoute('/share/collections/$token')({
  component: SharedCollectionPage,
})

// Endpoint ini publik, jadi kita bisa menggunakan `fetch` biasa.
const getSharedCollection = async (token: string): Promise<Collection> => {
  const res = await fetch(`http://localhost:3000/public/collections/${token}`)
  if (!res.ok) {
    if (res.status === 404) {
      throw new Error("Collection not found. The link may be invalid or has been disabled.");
    }
    throw new Error('Failed to fetch collection data')
  }
  return res.json()
}

function SharedCollectionPage() {
  const { token } = Route.useParams()

  const { data: collection, isLoading, isError, error } = useQuery({
    queryKey: ['sharedCollection', token],
    queryFn: () => getSharedCollection(token),
    retry: false, // Jangan coba lagi jika 404
  })

  if (isLoading) {
    return (
        <div className="container mx-auto p-6 text-center">
            <p>Loading collection...</p>
        </div>
    )
  }

  if (isError) {
    return (
        <div className="container mx-auto p-6 text-center">
            <h1 className="text-2xl font-bold text-red-600">Error</h1>
            <p className="text-gray-600 mt-2">{error.message}</p>
        </div>
    )
  }
  
  const verses = collection?.verses || [];

  return (
    <div className="bg-gray-50 min-h-screen">
        <div className="container mx-auto p-4 sm:p-6 md:p-8 max-w-4xl">
            <header className="mb-8 text-center">
                <h1 className="text-4xl font-bold text-gray-800">{collection?.name}</h1>
                {collection?.description && (
                    <p className="text-lg text-gray-600 mt-2">{collection.description}</p>
                )}
            </header>

            <main className="space-y-4">
                {verses.map(verse => (
                    <div key={verse.id} className="border rounded-lg p-4 bg-white shadow-sm">
                        <div className="mb-3 pb-2 border-b">
                            <h4 className="font-semibold text-gray-800">
                                {verse.surah_name} [{verse.surah_id}:{verse.verse_number}]
                            </h4>
                        </div>
                        <p className="text-2xl text-right font-arabic leading-relaxed my-4" dir="rtl" lang="ar">
                            {verse.text_uthmani}
                        </p>
                        <p className="text-sm italic text-gray-600 border-l-2 pl-3">
                           "{verse.translation_id}"
                        </p>
                    </div>
                ))}
            </main>
            <footer className="text-center mt-12 text-sm text-gray-400">
                <p>
                    Shared from <a href="/" className="underline hover:text-gray-600">Al-Quran Tajwid Filter</a>
                </p>
            </footer>
        </div>
    </div>
  )
}