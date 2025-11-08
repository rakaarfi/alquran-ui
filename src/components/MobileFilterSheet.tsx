import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Button } from './ui/button'
import { FilterIcon, InfoIcon } from 'lucide-react'
import FilterPanel from './FilterPanel'
import QueryBuilder, { type FilterMap } from './QueryBuilder'
import { Dispatch, SetStateAction } from 'react'
import { Switch } from './ui/switch'
import { Label } from './ui/label'
import { useTranslation } from 'react-i18next'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

interface MobileFilterSheetProps {
  filters: { include: FilterMap; exclude: FilterMap }
  setFilters: Dispatch<
    SetStateAction<{ include: FilterMap; exclude: FilterMap }>
  >
  isStrict: boolean
  setIsStrict: Dispatch<SetStateAction<boolean>>
}

export default function MobileFilterSheet({
  filters,
  setFilters,
  isStrict,
  setIsStrict,
}: MobileFilterSheetProps) {
  const { t } = useTranslation()

  const StrictModeToggle = (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center space-x-2">
            <Label htmlFor="strict-mode-mobile">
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

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button className="fixed bottom-4 right-4 z-20 shadow-lg rounded-full h-14 w-14">
          <FilterIcon className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:w-[540px] flex flex-col">
        <SheetHeader>
          <SheetTitle>{t('mobileFilterSheet.title')}</SheetTitle>
        </SheetHeader>
        <div className="flex-grow overflow-y-auto">
          <QueryBuilder
            includeMap={filters.include}
            excludeMap={filters.exclude}
            onMapChange={setFilters}
          />
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              {StrictModeToggle}
              <Switch
                id="strict-mode-mobile"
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
      </SheetContent>
    </Sheet>
  )
}
