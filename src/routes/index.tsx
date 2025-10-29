import { createFileRoute } from '@tanstack/react-router'
import { useState, useMemo, useEffect } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { Collection } from '@/types/api'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'sonner'
import FilterPanel from '@/components/FilterPanel'
import ResultsPanel from '@/components/ResultsPanel'
import QueryBuilder, { type FilterMap } from '@/components/QueryBuilder'
import MobileFilterSheet from '@/components/MobileFilterSheet'
import { useDebounce } from '@/hooks/useDebounce'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { useTranslation } from 'react-i18next'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { InfoIcon } from 'lucide-react'
import { UpgradeModal } from '@/components/UpgradeModal'

export const Route = createFileRoute('/')({
  component: Index,
})

const getCollections = (): Promise<Collection[]> =>
  authenticatedFetch('/collections')

type AddVerseResponse = {
  status?: string
  message?: string
} | null

const addVerseToCollection = ({
  collectionId,
  verseId,
}: {
  collectionId: number
  verseId: number
}): Promise<AddVerseResponse> => {
  return authenticatedFetch(`/collections/${collectionId}/verses`, {
    method: 'POST',
    body: JSON.stringify({ verse_id: verseId }),
  })
}

function Index() {
  const { t } = useTranslation()
  const { session } = useAuth()
  const [filters, setFilters] = useState<{
    include: FilterMap
    exclude: FilterMap
  }>({
    include: new Map(),
    exclude: new Map(),
  })
  const [isStrict, setIsStrict] = useState(false)
  const [isDebouncing, setIsDebouncing] = useState(false)
  const debouncedFilters = useDebounce(filters, 500)
  const [currentPage, setCurrentPage] = useState(1)
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false)

  const { data: collections } = useQuery({
    queryKey: ['collections'],
    queryFn: getCollections,
    enabled: !!session,
    staleTime: 5 * 60 * 1000,
  })

  const addToCollectionMutation = useMutation({
    mutationFn: addVerseToCollection,
    onSuccess: (data) => {
      if (data?.status === 'exists') {
        toast.info(t('verseCard.toast.alreadyExists'))
      } else {
        toast.success(t('verseCard.toast.addedSuccess'))
      }
    },
    onError: (err) => {
      // PERUBAHAN LOGIKA UTAMA ADA DI SINI
      // Coba parse pesan error untuk mendapatkan error_code
      try {
        const errorData = JSON.parse(err.message)
        if (errorData.error_code === 'VERSE_LIMIT_REACHED') {
          setIsUpgradeModalOpen(true)
          return
        }
      } catch (e) {
        // Jika pesan bukan JSON, lanjutkan ke toast error biasa
      }
      toast.error(`${t('verseCard.toast.addedError')}: ${err.message}`)
    },
  })

  useEffect(() => {
    setIsDebouncing(true)
    const timer = setTimeout(() => setIsDebouncing(false), 500)
    return () => clearTimeout(timer)
  }, [filters])

  const { includeParams, excludeParams } = useMemo(() => {
    return {
      includeParams: Array.from(debouncedFilters.include.keys()),
      excludeParams: Array.from(debouncedFilters.exclude.keys()),
    }
  }, [debouncedFilters])

  useEffect(() => {
    setCurrentPage(1)
  }, [includeParams, excludeParams, isStrict])

  const isDesktop = useMediaQuery('(min-width: 768px)')

  const StrictModeToggle = (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center space-x-2">
            <Label htmlFor="strict-mode-toggle">
              {t('options.strictMode')}
            </Label>
            <InfoIcon className="h-4 w-4 text-gray-400" />
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>{t('options.strictModeTooltip')}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )

  if (isDesktop) {
    return (
      <>
        <div className="flex flex-row" style={{ height: 'calc(100vh - 4rem)' }}>
          <aside className="w-[380px] border-r bg-gray-50 overflow-y-auto flex flex-col shrink-0">
            <div className="p-4 border-b">
              <div className="flex items-center justify-between">
                {StrictModeToggle}
                <Switch
                  id="strict-mode-toggle"
                  checked={isStrict}
                  onCheckedChange={setIsStrict}
                />
              </div>
            </div>
            <div className="flex-grow overflow-y-auto p-4">
              <FilterPanel
                includeMap={filters.include}
                excludeMap={filters.exclude}
                onMapChange={setFilters}
              />
            </div>
          </aside>
          <div className="flex-grow flex flex-col">
            <QueryBuilder
              includeMap={filters.include}
              excludeMap={filters.exclude}
              onMapChange={setFilters}
            />
            <main className="flex-grow overflow-y-auto bg-gray-100 p-4 scrollbar-gutter-stable">
              <ResultsPanel
                includeParams={includeParams}
                excludeParams={excludeParams}
                isStrict={isStrict}
                isDebouncing={isDebouncing}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
                collections={session ? collections : undefined}
                onAddToCollection={addToCollectionMutation.mutate}
                isAddingToCollection={addToCollectionMutation.isPending}
              />
            </main>
          </div>
        </div>
        <UpgradeModal
          isOpen={isUpgradeModalOpen}
          onOpenChange={setIsUpgradeModalOpen}
          featureName={t('freemium.features.verses')}
        />
      </>
    )
  }

  // Mobile View
  return (
    <>
      <div>
        <MobileFilterSheet
          filters={filters}
          setFilters={setFilters}
          isStrict={isStrict}
          setIsStrict={setIsStrict}
        />
        <main className="bg-gray-100 p-4 scrollbar-gutter-stable">
          <ResultsPanel
            includeParams={includeParams}
            excludeParams={excludeParams}
            isStrict={isStrict}
            isDebouncing={isDebouncing}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            collections={session ? collections : undefined}
            onAddToCollection={addToCollectionMutation.mutate}
            isAddingToCollection={addToCollectionMutation.isPending}
          />
        </main>
      </div>
      <UpgradeModal
        isOpen={isUpgradeModalOpen}
        onOpenChange={setIsUpgradeModalOpen}
        featureName={t('freemium.features.verses')}
      />
    </>
  )
}
