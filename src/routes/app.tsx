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
  const [stagedVerses, setStagedVerses] = useState<LearningUnit[]>([])
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [filterCollapsed, setFilterCollapsed] = useState(false)
  const [stagingCollapsed, setStagingCollapsed] = useState(false)
  const [disableAutoCollapse, setDisableAutoCollapse] = useState(false)
  const [hasResults, setHasResults] = useState(false)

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
  const hasFilters = includeParams.length > 0 || excludeParams.length > 0

  // Auto-collapse panels on page scroll (only in Scenario B: has filters + has results)
  useEffect(() => {
    if (!isDesktop || disableAutoCollapse || !hasFilters || !hasResults) return

    const handleScroll = () => {
      if (window.scrollY > 100) {
        setFilterCollapsed(true)
        setStagingCollapsed(true)
      }
    }

    window.addEventListener('scroll', handleScroll)
    
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [isDesktop, disableAutoCollapse, hasFilters, hasResults])

  const handleAddToStaging = (unit: LearningUnit) => {
    const alreadyExists = stagedVerses.find((v) => v.id === unit.id)
    if (alreadyExists) {
      toast.info('Verse is already in the staging area.')
      return
    }
    setStagedVerses((prev) => [...prev, unit])
    // Auto-expand staging area to show visual confirmation
    setStagingCollapsed(false)
    // Disable auto-collapse temporarily to prevent immediate re-collapse
    setDisableAutoCollapse(true)
    setTimeout(() => {
      setDisableAutoCollapse(false)
    }, 2000) // Re-enable after 2 seconds
    toast.success(
      `${unit.surah_name} [${unit.surah_number}:${unit.verse_number}] added to staging.`,
    )
  }

  const handleRemoveFromStaging = (unitId: number) => {
    setStagedVerses((prev) => prev.filter((v) => v.id !== unitId))
  }

  const handleClearStaging = () => {
    setStagedVerses([])
  }

  const handleResultsChange = (hasData: boolean) => {
    setHasResults(hasData)
  }

  const stagedVerseIds = useMemo(
    () => new Set(stagedVerses.map((v) => v.id)),
    [stagedVerses],
  )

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
    // Layout height constants for maintainability
    const HEADER_HEIGHT = 64 // 4rem (pt-16)
    const QUERYBUILDER_HEIGHT = 60 // min-h-[60px]
    const FOOTER_HEIGHT = 128 // Approximate footer height
    const LAYOUT_OFFSET = HEADER_HEIGHT + QUERYBUILDER_HEIGHT + FOOTER_HEIGHT // Total: 252px
    
    // KELAS DINAMIS UNTUK PANEL SAMPING
    const asideClasses = `sticky top-16 min-h-[calc(100vh-10rem)] flex flex-col bg-background`

    // KELAS DINAMIS UNTUK PANEL STAGING
    const stagingAsideClasses = `bg-background ${
        hasFilters ? 'sticky top-16 h-[calc(100vh-4rem)]' : ''
    }`.trim()
    
    return (
      <div className="flex flex-col w-full">
        {/* Page Title */}
        <div className="border-b px-6 py-4 bg-background">
          <h1 className="text-2xl font-bold">{t('app.title')}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t('app.subtitle')}</p>
        </div>

        <div 
          className="grid gap-px bg-border transition-all duration-300 ease-in-out"
          style={{
            gridTemplateColumns: session 
              ? `${filterCollapsed ? '60px' : '380px'} 1fr ${stagingCollapsed ? '60px' : '420px'}`
              : `${filterCollapsed ? '60px' : '380px'} 1fr`
          }}
        >
          {/* Panel 1: Filters (STICKY) */}
          <aside className={asideClasses}>
            {filterCollapsed ? (
              <div className="h-full flex flex-col items-center py-4 gap-4 bg-background animate-in fade-in duration-300">
                <button
                  onClick={() => setFilterCollapsed(false)}
                  className="p-2 hover:bg-muted rounded transition-colors"
                  title="Expand filters"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
                <div className="text-sm font-semibold" style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}>Filters</div>
                {hasFilters && (
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                    {includeParams.length + excludeParams.length}
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full overflow-y-auto animate-in fade-in duration-300">
              <div className="p-4 border-b min-h-[60px] flex items-center">
                <div className="flex items-center justify-between w-full">
                  <button
                    onClick={() => setFilterCollapsed(true)}
                    className="p-1 hover:bg-muted rounded transition-colors mr-2"
                    title="Collapse filters"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  {StrictModeToggle}
                  <Switch
                    id="strict-mode-toggle"
                    checked={isStrict}
                    onCheckedChange={setIsStrict}
                  />
                </div>
              </div>
              <div className="p-4">
                <FilterPanel
                  includeMap={filters.include}
                  excludeMap={filters.exclude}
                  onMapChange={setFilters}
                />
              </div>
              </div>
            )}
          </aside>

          {/* Panel 2: Results (MAIN SCROLLING CONTENT) */}
          <div className="col-span-1 bg-background">
            <QueryBuilder
              includeMap={filters.include}
              excludeMap={filters.exclude}
              onMapChange={setFilters}
            />
            <main className={`bg-muted/20 p-4 min-h-[calc(100vh-${LAYOUT_OFFSET}px)]`}>
              <ResultsPanel
                includeParams={includeParams}
                excludeParams={excludeParams}
                isStrict={isStrict}
                isDebouncing={isDebouncing}
                currentPage={currentPage}
                onPageChange={setCurrentPage}
                onStageVerse={handleAddToStaging}
                stagedVerseIds={stagedVerseIds}
                onResultsChange={handleResultsChange}
              />
            </main>
          </div>

          {/* Panel 3: Staging Area (STICKY) */}
          {session && (
            <StagingArea
              className={stagingAsideClasses}
              stagedVerses={stagedVerses}
              onRemove={handleRemoveFromStaging}
              onClear={handleClearStaging}
              collapsed={stagingCollapsed}
              onToggleCollapse={() => setStagingCollapsed(!stagingCollapsed)}
            />
          )}
        </div>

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
        <p className="text-xs text-muted-foreground mt-0.5">
          {t('app.subtitle')}
        </p>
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
      <OnboardingModal
        isOpen={showOnboarding}
        onClose={handleCloseOnboarding}
      />
    </div>
  )
}
