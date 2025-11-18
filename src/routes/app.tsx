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
import Footer from '@/components/Footer'

export const Route = createFileRoute('/app')({
  component: AppPage,
})

function AppPage() {
  const { t } = useTranslation()
  const { session } = useAuth()
  
  // Core state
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
  
  // Collapse state (minimal implementation)
  const [filterCollapsed, setFilterCollapsed] = useState(false)
  const [stagingCollapsed, setStagingCollapsed] = useState(false)

  // Onboarding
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

  // Debounce indicator
  useEffect(() => {
    setIsDebouncing(true)
    const timer = setTimeout(() => setIsDebouncing(false), 500)
    return () => clearTimeout(timer)
  }, [filters])

  // Filter params
  const { includeParams, excludeParams } = useMemo(() => {
    return {
      includeParams: Array.from(debouncedFilters.include.keys()),
      excludeParams: Array.from(debouncedFilters.exclude.keys()),
    }
  }, [debouncedFilters])

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1)
  }, [includeParams, excludeParams, isStrict])

  const isDesktop = useMediaQuery('(min-width: 1024px)')
  
  // Filter count for badge
  const filterCount = includeParams.length + excludeParams.length

  // Staging handlers
  const handleAddToStaging = (unit: LearningUnit) => {
    const alreadyExists = stagedVerses.find((v) => v.id === unit.id)
    if (alreadyExists) {
      toast.info('Verse is already in the staging area.')
      return
    }
    setStagedVerses((prev) => [...prev, unit])
    // Auto-expand staging area to show visual confirmation
    setStagingCollapsed(false)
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

  const stagedVerseIds = useMemo(
    () => new Set(stagedVerses.map((v) => v.id)),
    [stagedVerses],
  )

  // Strict mode toggle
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
          <p className="max-w-xs">{t('options.strictModeTooltip')}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )

  // Mobile view
  if (!isDesktop) {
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

        <OnboardingModal isOpen={showOnboarding} onClose={handleCloseOnboarding} />
      </div>
    )
  }

  // Desktop view - COMPLETE REWRITE WITH PURE FLEXBOX
  return (
    <div className="fixed inset-0 flex flex-col bg-background overflow-hidden pt-16">
      
      {/* Header Bar - Fixed height */}
      <div className="h-20 border-b px-6 flex items-center shrink-0 bg-background">
        <div>
          <h1 className="text-2xl font-bold">{t('app.title')}</h1>
          <p className="text-sm text-muted-foreground">{t('app.subtitle')}</p>
        </div>
      </div>

      {/* Main Content Area - Takes remaining space */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Filter Panel - Fixed width, scrollable, collapsible */}
        <aside className={`border-r flex flex-col shrink-0 bg-background transition-all duration-300 ${filterCollapsed ? 'w-16' : 'w-96'}`}>
          {filterCollapsed ? (
            // Collapsed: Show expand button with rotated text and badge
            <button
              onClick={() => setFilterCollapsed(false)}
              className="h-full flex flex-col items-center justify-center gap-4 hover:bg-muted transition-colors px-2"
              title={`Expand Filters (${filterCount} active)`}
            >
              {/* Expand icon */}
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              
              {/* Rotated text */}
              <span 
                className="text-sm font-medium text-muted-foreground shrink-0"
                style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
              >
                Filter
              </span>
              
              {/* Badge with count */}
              {filterCount > 0 && (
                <div className="px-2 py-1 bg-primary text-primary-foreground text-xs font-semibold rounded-full min-w-[24px] text-center">
                  {filterCount}
                </div>
              )}
            </button>
          ) : (
            <>
              {/* Filter Header */}
              <div className="p-4 border-b min-h-[60px] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  {StrictModeToggle}
                  <Switch
                    id="strict-mode-toggle"
                    checked={isStrict}
                    onCheckedChange={setIsStrict}
                  />
                </div>
                <button
                  onClick={() => setFilterCollapsed(true)}
                  className="p-1 hover:bg-muted rounded transition-colors"
                  title="Collapse Filters"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
              </div>
              
              {/* Filter Content - Scrollable */}
              <div className="flex-1 overflow-y-auto p-4">
                <FilterPanel
                  includeMap={filters.include}
                  excludeMap={filters.exclude}
                  onMapChange={setFilters}
                />
              </div>
            </>
          )}
        </aside>

        {/* Results Panel - Takes remaining space, scrollable */}
        <main className="flex-1 flex flex-col overflow-hidden bg-background">
          {/* Query Builder */}
          <div className="shrink-0">
            <QueryBuilder
              includeMap={filters.include}
              excludeMap={filters.exclude}
              onMapChange={setFilters}
            />
          </div>
          
          {/* Results Content - Scrollable */}
          <div className="flex-1 overflow-y-auto bg-muted/20 p-4">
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
          </div>
        </main>

        {/* Staging Panel - Fixed width, scrollable, collapsible (only when logged in) */}
        {session && (
          <aside className={`border-l shrink-0 bg-background transition-all duration-300 ${stagingCollapsed ? 'w-16' : 'w-[420px]'}`}>
            {stagingCollapsed ? (
              // Collapsed: Show expand button with rotated text and badge
              <button
                onClick={() => setStagingCollapsed(false)}
                className="h-full w-full flex flex-col items-center justify-center gap-4 hover:bg-muted transition-colors px-2"
                title={`Expand Staging Area (${stagedVerses.length} verses)`}
              >
                {/* Expand icon */}
                <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                
                {/* Rotated text */}
                <span 
                  className="text-sm font-medium text-muted-foreground shrink-0"
                  style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                >
                  Staging
                </span>
                
                {/* Badge with count */}
                {stagedVerses.length > 0 && (
                  <div className="px-2 py-1 bg-primary text-primary-foreground text-xs font-semibold rounded-full min-w-[24px] text-center">
                    {stagedVerses.length}
                  </div>
                )}
              </button>
            ) : (
              <div className="h-full flex flex-col">
                {/* Collapse button in staging header */}
                <div className="p-4 border-b min-h-[60px] flex items-center justify-between shrink-0">
                  <h3 className="font-semibold">Staging Area</h3>
                  <button
                    onClick={() => setStagingCollapsed(true)}
                    className="p-1 hover:bg-muted rounded transition-colors"
                    title="Collapse Staging Area"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
                <div className="flex-1 overflow-hidden">
                  <StagingArea
                    stagedVerses={stagedVerses}
                    onRemove={handleRemoveFromStaging}
                    onClear={handleClearStaging}
                  />
                </div>
              </div>
            )}
          </aside>
        )}
        
      </div>

      {/* Footer - Shared component */}
      <div className="shrink-0">
        <Footer />
      </div>

      <OnboardingModal isOpen={showOnboarding} onClose={handleCloseOnboarding} />
    </div>
  )
}
