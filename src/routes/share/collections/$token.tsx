import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import type { Collection, VerseDetail } from '@/types/api'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { CopyIcon, CheckIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export const Route = createFileRoute('/share/collections/$token')({
  component: SharedCollectionPage,
})

const getSharedCollection = async (token: string): Promise<Collection> => {
  const { t } = useTranslation();
  const res = await fetch(`http://localhost:3000/public/collections/${token}`)
  if (!res.ok) {
    if (res.status === 404) {
      throw new Error(t('sharedCollectionPage.notFound'));
    }
    throw new Error(t('sharedCollectionPage.fetchFailed'));
  }
  return res.json()
}

function SharedVerseCard({ verse }: { verse: VerseDetail }) {
  const { t } = useTranslation()
  const [hasCopied, setHasCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(verse.text_uthmani).then(
      () => {
        setHasCopied(true)
        toast.success(t('verseCard.copySuccess'))
        setTimeout(() => setHasCopied(false), 2000)
      },
      (err) => {
        toast.error(t('verseCard.copyFailed'))
        console.error('Could not copy text: ', err)
      },
    )
  }

  return (
    <div className="border rounded-lg p-4 bg-card shadow-sm relative group">
      <div className="absolute top-2 right-2 flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
        <Button variant="outline" size="sm" onClick={handleCopy}>
          {hasCopied ? (
            <CheckIcon className="h-4 w-4 text-green-500" />
          ) : (
            <CopyIcon className="h-4 w-4" />
          )}
          <span className="ml-2">{t('common.copy')}</span>
        </Button>
      </div>
      <div className="mb-3 pb-2 border-b">
        <h4 className="font-semibold text-card-foreground">
          {verse.surah_name} [{verse.surah_id}:{verse.verse_number}]
        </h4>
      </div>
      <p
        className="text-2xl text-right font-arabic leading-loose-arabic my-4"
        dir="rtl"
        lang="ar"
      >
        {verse.text_uthmani}
      </p>
      <p className="text-sm italic text-muted-foreground border-l-2 pl-3">
        "{verse.translation_id}"
      </p>
    </div>
  )
}

function SharedCollectionPage() {
  const { t } = useTranslation();
  const { token } = Route.useParams()

  const {
    data: collection,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['sharedCollection', token],
    queryFn: () => getSharedCollection(token),
    retry: false,
  })

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 text-center">
        <p>{t('sharedCollectionPage.loading')}</p>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="container mx-auto p-6 text-center">
        <h1 className="text-2xl font-bold text-red-600">{t('common.error')}</h1>
        <p className="text-muted-foreground mt-2">{error.message}</p>
      </div>
    )
  }

  const verses = collection?.verses || []

  return (
    <div className="bg-background min-h-screen">
      <div className="container mx-auto p-4 sm:p-6 md:p-8 max-w-4xl">
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-foreground">
            {collection?.name}
          </h1>
          {collection?.description && (
            <p className="text-lg text-muted-foreground mt-2">
              {collection.description}
            </p>
          )}
        </header>

        <main className="space-y-4">
          {verses.map((verse) => (
            <SharedVerseCard key={verse.id} verse={verse} />
          ))}
        </main>
        <footer className="text-center mt-12 text-sm text-muted-foreground">
          <p>
            {t('sharedCollectionPage.footer')}{' '}
            <a href="/" className="underline hover:text-foreground">
              {t('sharedCollectionPage.appName')}
            </a>
          </p>
        </footer>
      </div>
    </div>
  )
}