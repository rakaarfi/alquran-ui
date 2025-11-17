import { Link, useLocation, useMatches } from '@tanstack/react-router'
import { ChevronRightIcon } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { Collection, Curriculum, Level } from '@/types/api'

// Helper function to humanize path segments
function humanize(str: string): string {
  // Handle special cases
  const specialCases: Record<string, string> = {
    dashboard: 'Dashboard',
    collections: 'My Collections',
    curriculums: 'My Curriculums',
    settings: 'Settings',
    new: 'New',
    edit: 'Edit',
    levels: 'Levels',
    'admin-users': 'User Management',
  }

  // Check if it's a special case
  if (specialCases[str]) {
    return specialCases[str]
  }

  // Check if it's an ID (number or UUID-like)
  if (/^\d+$/.test(str) || /^[a-f0-9-]{36}$/.test(str)) {
    return `#${str.slice(0, 8)}...` // Show shortened ID
  }

  // Default: capitalize first letter and replace hyphens/underscores
  return str
    .split(/[-_]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export function Breadcrumbs() {
  const location = useLocation()
  const pathname = location.pathname
  const matches = useMatches()
  
  // Extract IDs from pathname for fetching names
  const collectionIdMatch = pathname.match(/\/collections\/(\d+)/)
  const curriculumIdMatch = pathname.match(/\/curriculums\/(\d+)/)
  const levelIdMatch = pathname.match(/\/levels\/(\d+)/)
  
  const collectionId = collectionIdMatch?.[1]
  const curriculumId = curriculumIdMatch?.[1]
  const levelId = levelIdMatch?.[1]
  
  // Fetch collection name if on a collection page
  const { data: collection } = useQuery<Collection>({
    queryKey: ['collection', collectionId],
    queryFn: () => authenticatedFetch(`/collections/${collectionId}`),
    enabled: !!collectionId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
  
  // Fetch curriculum name if on a curriculum page
  const { data: curriculum } = useQuery<Curriculum>({
    queryKey: ['curriculum', curriculumId],
    queryFn: () => authenticatedFetch(`/curriculums/${curriculumId}`),
    enabled: !!curriculumId,
    staleTime: 5 * 60 * 1000,
  })
  
  // Fetch level name if on a level page
  const { data: level } = useQuery<Level>({
    queryKey: ['level', levelId],
    queryFn: () => authenticatedFetch(`/levels/${levelId}`),
    enabled: !!levelId,
    staleTime: 5 * 60 * 1000,
  })

  // Create a simple map with fetched names
  const routeDataMap = new Map<string, string>()
  
  // Add collection name if we have it
  if (collection?.name && collectionId) {
    const basePath = `/dashboard/collections/${collectionId}`
    routeDataMap.set(basePath, collection.name)
    routeDataMap.set(basePath + '/', collection.name)
  }
  
  // Add curriculum name if we have it
  if (curriculum?.name && curriculumId) {
    const basePath = `/dashboard/curriculums/${curriculumId}`
    routeDataMap.set(basePath, curriculum.name)
    routeDataMap.set(basePath + '/', curriculum.name)
  }
  
  // Add level name if we have it
  if (level?.name && levelId && curriculumId) {
    const basePath = `/dashboard/curriculums/${curriculumId}/levels/${levelId}`
    routeDataMap.set(basePath, level.name)
    routeDataMap.set(basePath + '/', level.name)
  }

  // Split path and filter out empty segments
  const segments = pathname.split('/').filter(Boolean)

  // Don't show breadcrumbs on root paths or single-level paths
  if (segments.length <= 1) {
    return null
  }

  // Define paths that should NOT be clickable (intermediate segments without routes)
  const isValidRoute = (path: string): boolean => {
    // These patterns represent valid routes that have index.tsx or can be navigated to
    const validPatterns = [
      /^\/dashboard$/,
      /^\/dashboard\/collections$/,
      /^\/dashboard\/curriculums$/,
      /^\/dashboard\/collections\/\d+$/,
      /^\/dashboard\/curriculums\/\d+$/,
      /^\/dashboard\/collections\/\d+\/edit$/,
      /^\/dashboard\/curriculums\/\d+\/edit$/,
      /^\/dashboard\/curriculums\/\d+\/levels\/new$/,
      /^\/dashboard\/curriculums\/\d+\/levels\/\d+\/edit$/,
      /^\/dashboard\/settings$/,
      /^\/dashboard\/admin-users$/,
    ]
    
    return validPatterns.some(pattern => pattern.test(path))
  }

  // Build breadcrumb items
  const breadcrumbs = segments.map((segment, index) => {
    const to = '/' + segments.slice(0, index + 1).join('/')
    const isLast = index === segments.length - 1

    // Try to get dynamic name - check both with and without trailing slash
    const dynamicName = routeDataMap.get(to) || routeDataMap.get(to + '/')
    
    let label = humanize(segment)

    // Override with dynamic name if available
    if (dynamicName) {
      label = dynamicName
    }

    return {
      label,
      to,
      isLast,
      isClickable: !isLast && isValidRoute(to), // Only clickable if valid route and not last
    }
  })

  return (
    <nav className="flex items-center space-x-2 text-sm mb-6 px-6 pt-6 bg-muted/30 py-3 border-b">
      {breadcrumbs.map((crumb, index) => (
        <div key={index} className="flex items-center space-x-2">
          {index > 0 && <ChevronRightIcon className="h-4 w-4 text-muted-foreground" />}
          {crumb.isLast ? (
            <span className="font-semibold text-foreground">{crumb.label}</span>
          ) : crumb.isClickable ? (
            <Link
              to={crumb.to}
              className="text-muted-foreground hover:text-foreground transition-colors font-medium"
            >
              {crumb.label}
            </Link>
          ) : (
            <span className="text-muted-foreground font-medium">{crumb.label}</span>
          )}
        </div>
      ))}
    </nav>
  )
}
