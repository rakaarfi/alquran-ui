import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import type { PaginatedApiResponse, Collection, RuleGroup } from '@/types/api'
import VerseCard from './VerseCard'
import VerseCardSkeleton from './VerseCardSkeleton'
import EmptyState from './EmptyState'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import VerseDetailModal from './VerseDetailModal'
import { useTranslation } from 'react-i18next'

interface ResultsPanelProps {
  includeParams: string[]
  excludeParams: string[]
  isStrict: boolean
  isDebouncing: boolean
  currentPage: number
  onPageChange: (page: number) => void
  collections: Collection[] | undefined
  onAddToCollection: ({
    collectionId,
    verseId,
  }: {
    collectionId: number
    verseId: number
  }) => void
  isAddingToCollection: boolean
}

async function fetchRuleGroups(): Promise<RuleGroup[]> {
  const res = await fetch('http://localhost:3000/api/v1/rule_groups')
  if (!res.ok) { throw new Error('Failed to fetch rule groups') }
  return res.json()
}

async function fetchFilteredVerses({
  includeParams,
  excludeParams,
  isStrict,
  currentPage,
}: Omit<
  ResultsPanelProps,
  'onPageChange' | 'isDebouncing'
>): Promise<PaginatedApiResponse> {
  if (includeParams.length === 0 && excludeParams.length === 0) {
    return {
      data: [],
      meta: { total_items: 0, total_pages: 0, current_page: 1, per_page: 10 },
    }
  }

  const params = new URLSearchParams()
  if (includeParams.length > 0)
    params.append('include', includeParams.join(','))
  if (excludeParams.length > 0)
    params.append('exclude', excludeParams.join(','))
  if (isStrict) params.append('mode', 'strict')
  params.append('page', currentPage.toString())
  params.append('limit', '10')

  const res = await fetch(
    `http://localhost:3000/api/v1/filter?${params.toString()}`,
  )
  if (!res.ok) {
    throw new Error('Network response was not ok')
  }
  return res.json()
}

export default function ResultsPanel({
  includeParams,
  excludeParams,
  isStrict,
  isDebouncing,
  currentPage,
  onPageChange,
  collections,
  onAddToCollection,
  isAddingToCollection,
}: ResultsPanelProps) {
  const { t } = useTranslation()
  const [selectedVerseId, setSelectedVerseId] = useState<number | null>(null)

  // Fetch rule groups for proper badge highlighting
  const { data: groupsData } = useQuery({
    queryKey: ['ruleGroups'],
    queryFn: fetchRuleGroups,
    staleTime: Infinity, // Groups rarely change
  })

  // Create a map of group_name -> members for fast lookup
  const groupMembersMap = useMemo(() => {
    const map = new Map<string, Set<string>>()
    groupsData?.forEach(group => {
      map.set(group.group_name, new Set(group.members))
    })
    return map
  }, [groupsData])

  // Expand includeParams to include all member rules from groups
  const expandedActiveFilters = useMemo(() => {
    const filters = new Set<string>()
    includeParams.forEach(param => {
      filters.add(param) // Add the filter itself (could be group or rule)
      const members = groupMembersMap.get(param)
      if (members) {
        // If it's a group, add all its members
        members.forEach(member => filters.add(member))
      }
    })
    return Array.from(filters)
  }, [includeParams, groupMembersMap])

  const { data, isError, error, isFetching } = useQuery({
    queryKey: [
      'filteredVerses',
      { includeParams, excludeParams, isStrict, currentPage },
    ],
    queryFn: () =>
      fetchFilteredVerses({
        includeParams,
        excludeParams,
        isStrict,
        currentPage,
      }),
    placeholderData: (prevData) => prevData,
  })

  const hasActiveFilter = includeParams.length > 0 || excludeParams.length > 0

  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= (data?.meta.total_pages ?? 0)) {
      onPageChange(newPage)
    }
  }

  const renderContent = () => {
    if (isError)
      return (
        <p className="text-red-500">
          {t('common.errorWithMessage', { message: error.message })}
        </p>
      )
    if (isDebouncing || (isFetching && !data)) {
      return (
        <div>
          <h3 className="text-lg font-bold mb-4">
            <Skeleton className="h-7 w-48" />
          </h3>
          <VerseCardSkeleton />
          <VerseCardSkeleton />
          <VerseCardSkeleton />
        </div>
      )
    }
    if (!hasActiveFilter) return <EmptyState type="initial" />
    if (data?.data.length === 0) return <EmptyState type="no-results" />

    if (data?.data) {
      return (
        <div>
          <h3 className="text-lg font-bold mb-4">
            {t('resultsPanel.found', { count: data.meta.total_items })}
          </h3>
          {data.data.map((unit) => (
            <VerseCard
              key={unit.id}
              unit={unit}
              activeFilters={expandedActiveFilters}
              collections={collections}
              onAddToCollection={onAddToCollection}
              isAddingToCollection={isAddingToCollection}
              onClick={() => setSelectedVerseId(unit.verse_id)}
            />
          ))}

          {data.meta.total_pages > 1 && (
            <div className="mt-6">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault()
                        handlePageChange(currentPage - 1)
                      }}
                      className={
                        currentPage === 1
                          ? 'pointer-events-none opacity-50'
                          : ''
                      }
                    />
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationLink href="#" isActive>
                      {currentPage}
                    </PaginationLink>
                  </PaginationItem>
                  {data.meta.total_pages > currentPage && (
                    <PaginationItem>
                      <PaginationLink
                        href="#"
                        onClick={(e) => {
                          e.preventDefault()
                          handlePageChange(currentPage + 1)
                        }}
                      >
                        {currentPage + 1}
                      </PaginationLink>
                    </PaginationItem>
                  )}
                  {data.meta.total_pages > currentPage + 2 && (
                    <PaginationItem>
                      <PaginationEllipsis />
                    </PaginationItem>
                  )}
                  {data.meta.total_pages > currentPage + 1 &&
                    data.meta.total_pages !== currentPage + 1 && (
                      <PaginationItem>
                        <PaginationLink
                          href="#"
                          onClick={(e) => {
                            e.preventDefault()
                            handlePageChange(data.meta.total_pages)
                          }}
                        >
                          {data.meta.total_pages}
                        </PaginationLink>
                      </PaginationItem>
                    )}
                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={(e) => {
                        e.preventDefault()
                        handlePageChange(currentPage + 1)
                      }}
                      className={
                        currentPage === data.meta.total_pages
                          ? 'pointer-events-none opacity-50'
                          : ''
                      }
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </div>
      )
    }
    return null
  }

  return (
    <>
      {renderContent()}
      <Dialog
        open={!!selectedVerseId}
        onOpenChange={(open) => !open && setSelectedVerseId(null)}
      >
        <DialogContent className="sm:max-w-3xl">
          {selectedVerseId && <VerseDetailModal verseId={selectedVerseId} />}
        </DialogContent>
      </Dialog>
    </>
  )
}
