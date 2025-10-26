import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "./ui/button"
import { FilterIcon } from "lucide-react"
import FilterPanel from "./FilterPanel"
import QueryBuilder, { type FilterMap } from "./QueryBuilder"
import { Dispatch, SetStateAction } from "react"
import { Switch } from "./ui/switch"
import { Label } from "./ui/label"

interface MobileFilterSheetProps {
  filters: { include: FilterMap; exclude: FilterMap }
  setFilters: Dispatch<SetStateAction<{ include: FilterMap; exclude: FilterMap }>>
  isStrict: boolean
  setIsStrict: Dispatch<SetStateAction<boolean>>
}

export default function MobileFilterSheet({ filters, setFilters, isStrict, setIsStrict }: MobileFilterSheetProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button className="fixed bottom-4 right-4 z-20 shadow-lg rounded-full h-14 w-14">
          <FilterIcon className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:w-[540px] flex flex-col">
        <SheetHeader>
          <SheetTitle>Filter & Opsi</SheetTitle>
        </SheetHeader>
        <div className="flex-grow overflow-y-auto">
          <div className="p-4 border-b">
            <QueryBuilder 
              includeMap={filters.include}
              excludeMap={filters.exclude}
              onMapChange={setFilters}
            />
          </div>
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              <Label htmlFor="strict-mode-mobile">Mode Strict (Kecocokan Tepat)</Label>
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