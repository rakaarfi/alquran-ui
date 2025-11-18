import { Dispatch, SetStateAction } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { XIcon, RotateCcw } from 'lucide-react'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { humanizeRuleName } from '@/lib/utils'
import { useTranslation } from 'react-i18next'

export type FilterItemType = 'rule' | 'group'
export type FilterMap = Map<string, FilterItemType>

interface QueryBuilderProps {
  includeMap: FilterMap
  excludeMap: FilterMap
  onMapChange: Dispatch<
    SetStateAction<{ include: FilterMap; exclude: FilterMap }>
  >
  isLoading?: boolean
}

export default function QueryBuilder({
  includeMap,
  excludeMap,
  onMapChange,
  isLoading = false,
}: QueryBuilderProps) {
  const { t } = useTranslation()
  const handleRemove = (mapType: 'include' | 'exclude', key: string) => {
    onMapChange((prev) => {
      const newMap = new Map(prev[mapType])
      newMap.delete(key)
      return { ...prev, [mapType]: newMap }
    })
  }

  const handleToggle = (key: string, type: FilterItemType) => {
    onMapChange((prev) => {
      const newInclude = new Map(prev.include)
      const newExclude = new Map(prev.exclude)

      if (newInclude.has(key)) {
        newInclude.delete(key)
        newExclude.set(key, type)
      } else {
        newExclude.delete(key)
        newInclude.set(key, type)
      }
      return { include: newInclude, exclude: newExclude }
    })
  }

  const handleReset = () => {
    onMapChange({ include: new Map(), exclude: new Map() })
  }

  const hasFilters = includeMap.size > 0 || excludeMap.size > 0

  return (
    <div className="relative p-4 border-b min-h-[60px] flex items-center justify-between gap-4 transition-all duration-200">
      {isLoading && (
        <div className="absolute top-2 right-2">
          <svg className="w-4 h-4 animate-spin text-muted-foreground" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      )}
      <div className="flex-grow">
        {!hasFilters && (
          <p className="text-sm text-muted-foreground">
            {t('queryBuilder.placeholder')}
          </p>
        )}
        {hasFilters && (
          <div className="flex flex-wrap items-center gap-2">
            {Array.from(includeMap.entries()).map(([key, type]) => (
              <Badge
                key={key}
                variant="secondary"
                className="p-2 text-sm flex items-center gap-2 border border-green-500/30 bg-green-500/10"
              >
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-1 h-auto"
                        onClick={() => handleToggle(key, type)}
                      >
                        {t('queryBuilder.include')}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{t('queryBuilder.includeTooltip')}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <span className="font-normal">
                  {type === 'group'
                    ? t('queryBuilder.groupPrefix', {
                        name: humanizeRuleName(key),
                      })
                    : humanizeRuleName(key)}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="p-1 h-auto w-auto"
                  onClick={() => handleRemove('include', key)}
                >
                  <XIcon className="h-4 w-4" />
                </Button>
              </Badge>
            ))}
            {excludeMap.size > 0 && includeMap.size > 0 && (
              <span className="font-bold">{t('queryBuilder.and')}</span>
            )}
            {Array.from(excludeMap.entries()).map(([key, type]) => (
              <Badge
                key={key}
                variant="secondary"
                className="p-2 text-sm flex items-center gap-2 border border-red-500/30 bg-red-500/10"
              >
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-1 h-auto"
                        onClick={() => handleToggle(key, type)}
                      >
                        {t('queryBuilder.exclude')}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{t('queryBuilder.excludeTooltip')}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
                <span className="font-normal">
                  {type === 'group'
                    ? t('queryBuilder.groupPrefix', {
                        name: humanizeRuleName(key),
                      })
                    : humanizeRuleName(key)}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="p-1 h-auto w-auto"
                  onClick={() => handleRemove('exclude', key)}
                >
                  <XIcon className="h-4 w-4" />
                </Button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      {hasFilters && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleReset}
                className="shrink-0"
              >
                <RotateCcw className="h-4 w-4" />
                <span className="sr-only">
                  {t('queryBuilder.resetTooltip')}
                </span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{t('options.resetFilters')}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
    </div>
  )
}
