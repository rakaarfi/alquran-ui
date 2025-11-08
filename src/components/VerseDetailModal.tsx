import { useQuery } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { VerseDetail } from '@/types/api'
import { DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { humanizeRuleName } from '@/lib/utils'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useTranslation } from 'react-i18next'

interface VerseDetailModalProps {
  verseId: number
}

const getVerseDetails = (id: number): Promise<VerseDetail> => {
  return fetch(`http://localhost:3000/api/v1/verses/${id}`).then((res) =>
    res.json(),
  )
}

export default function VerseDetailModal({ verseId }: VerseDetailModalProps) {
  const { t } = useTranslation()
  const {
    data: verse,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['verseDetail', verseId],
    queryFn: () => getVerseDetails(verseId),
    enabled: !!verseId,
  })

  if (isLoading) {
    return (
      <div className="space-y-4 p-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-12 w-full mt-4" />
        <Skeleton className="h-8 w-full mt-2" />
        <div className="flex flex-wrap gap-2 mt-4">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
      </div>
    )
  }

  if (isError)
    return (
      <p className="text-red-500">
        {t('common.errorWithMessage', { message: error.message })}
      </p>
    )
  if (!verse) return <p>{t('resultsPanel.detailsNotFound')}</p>

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {verse.surah_name} [{verse.surah_id}:{verse.verse_number}]
        </DialogTitle>
      </DialogHeader>
      <div className="space-y-6 py-4">
        <p
          className="text-3xl text-right font-arabic leading-loose-arabic"
          dir="rtl"
          lang="ar"
        >
          {verse.text_uthmani}
        </p>

        <Tabs defaultValue="id" className="w-full">
          <TabsList>
            <TabsTrigger value="id">
              {t('verseDetailModal.translationTabs.indonesia')}
            </TabsTrigger>
            <TabsTrigger value="en">
              {t('verseDetailModal.translationTabs.english')}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="id" className="border-t pt-4">
            <p className="text-lg italic text-foreground">
              "{verse.translation_id}"
            </p>
          </TabsContent>
          <TabsContent value="en" className="border-t pt-4">
            <p className="text-lg italic text-foreground">
              "{verse.translation_en}"
            </p>
          </TabsContent>
        </Tabs>

        <div>
          <h4 className="font-semibold mb-2">
            {t('verseDetailModal.rulesLabel')}
          </h4>
          <div className="flex flex-wrap gap-2">
            {verse.tajwid_rules.length > 0 ? (
              verse.tajwid_rules.map((rule) => (
                <Badge key={rule} variant="secondary">
                  {humanizeRuleName(rule)}
                </Badge>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                {t('verseDetailModal.noRules')}
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
