import { createFileRoute } from '@tanstack/react-router'
import { useState, useMemo, useEffect } from 'react'
import type { LearningUnit } from '@/types/api'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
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
import StagingArea from '@/components/StagingArea'
import { OnboardingModal } from '@/components/OnboardingModal'

export const Route = createFileRoute('/app')({
  component: AppPage,
})

function AppPage() {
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

  // State for the new Staging Area
  const [stagedVerses, setStagedVerses] = useState<LearningUnit[]>([])

  // State for onboarding modal
  const [showOnboarding, setShowOnboarding] = useState(false)

  // Show onboarding modal on first visit (with delay)
  useEffect(() => {
    const hasSeenOnboarding = localStorage.getItem('hasSeenOnboarding')
    if (!hasSeenOnboarding) {
      const timer = setTimeout(() => {
        setShowOnboarding(true)
      }, 800)
      return () => clearTimeout(timer)
    }
  }, [])

  const handleCloseOnboarding = () => {
    localStorage.setItem('hasSeenOnboarding', 'true')
    setShowOnboarding(false)
  }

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

  const isDesktop = useMediaQuery('(min-width: 1024px)')

  // Check if there are any filters selected
  const hasFilters = includeParams.length > 0 || excludeParams.length > 0

  // Handlers for Staging Area
  const handleAddToStaging = (unit: LearningUnit) => {
    // Check if verse already exists before updating state
    const alreadyExists = stagedVerses.find((v) => v.id === unit.id)
    if (alreadyExists) {
      toast.info("Verse is already in the staging area.")
      return
    }
    
    // Add to staging
    setStagedVerses((prev) => [...prev, unit])
    toast.success(`${unit.surah_name} [${unit.surah_number}:${unit.verse_number}] added to staging.`)
  }
  const handleRemoveFromStaging = (unitId: number) => {
    setStagedVerses((prev) => prev.filter((v) => v.id !== unitId))
  }
  const handleClearStaging = () => {
    setStagedVerses([])
  }

  const stagedVerseIds = useMemo(() => new Set(stagedVerses.map(v => v.id)), [stagedVerses])

  const StrictModeToggle = (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center space-x-2">
            <Label htmlFor="strict-mode-toggle">
              {t('options.strictMode')}
            </Label>
            <InfoIcon className="h-4 w-4 text-muted-foreground" />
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
      <div className="flex flex-col w-full overflow-hidden">
        {/* Page Title */}
        <div className="border-b px-6 py-4 bg-background">
          <h1 className="text-2xl font-bold">{t('app.title')}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t('app.subtitle')}</p>
        </div>

        {/* Main Content Grid */}
        <div 
          className={`h-[calc(100vh-120px)] grid ${
            session 
              ? 'grid-cols-[380px_1fr_420px]' 
              : 'grid-cols-[380px_1fr]'
          }`}
        >
          {/* Panel 1: Filters */}
          <aside className="h-full overflow-y-auto flex flex-col shrink-0 border-r">
          <div className="p-4 border-b min-h-[60px] flex items-center">
            <div className="flex items-center justify-between w-full">
              {StrictModeToggle}
              <Switch
                id="strict-mode-toggle"
                checked={isStrict}
                onCheckedChange={setIsStrict}
              />
            </div>
          </div>
          <div className="flex-grow p-4">
            <FilterPanel
              includeMap={filters.include}
              excludeMap={filters.exclude}
              onMapChange={setFilters}
            />
          </div>
          </aside>

          {/* Panel 2: Results */}
          <div className="h-full flex flex-col overflow-hidden">
            <QueryBuilder
              includeMap={filters.include}
              excludeMap={filters.exclude}
              onMapChange={setFilters}
            />
          <main className={`flex-1 bg-muted/20 p-4 ${hasFilters ? 'overflow-y-auto' : ''}`}>
            <ResultsPanel
              includeParams={includeParams}
              excludeParams={excludeParams}
              isStrict={isStrict}
              isDebouncing={isDebouncing}
              currentPage={currentPage}
              onPageChange={setCurrentPage}
              onStageVerse={handleAddToStaging}
              stagedVerseIds={stagedVerseIds}
            />
          </main>
          </div>

          {/* Panel 3: Staging Area - Only for logged in users */}
          {session && (
          <StagingArea
            stagedVerses={stagedVerses}
            onRemove={handleRemoveFromStaging}
            onClear={handleClearStaging}
          />
          )}
        </div>

        {/* Onboarding Modal */}
        <OnboardingModal isOpen={showOnboarding} onClose={handleCloseOnboarding} />
      </div>
    )
  }

  // Mobile View
  return (
    <div>
      {/* Page Title - Mobile */}
      <div className="border-b px-4 py-3 bg-background">
        <h1 className="text-xl font-bold">{t('app.title')}</h1>
        <p className="text-xs text-muted-foreground mt-0.5">{t('app.subtitle')}</p>
      </div>

      <MobileFilterSheet
        filters={filters}
        setFilters={setFilters}
        isStrict={isStrict}
        setIsStrict={setIsStrict}
      />
      <main className="bg-muted/20 p-4 min-h-[calc(100vh-4rem)]">
        <ResultsPanel
          includeParams={includeParams}
          excludeParams={excludeParams}
          isStrict={isStrict}
          isDebouncing={isDebouncing}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          onStageVerse={handleAddToStaging}
          stagedVerseIds={stagedVerseIds}
        />
      </main>

      {/* Onboarding Modal */}
      <OnboardingModal isOpen={showOnboarding} onClose={handleCloseOnboarding} />
    </div>
  )
}
