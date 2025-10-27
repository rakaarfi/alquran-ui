import { useQuery } from '@tanstack/react-query'
import type { RuleGroup } from '@/types/api'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Label } from '@/components/ui/label'
import { SegmentedControl, type ControlValue } from '@/components/ui/SegmentedControl'
import { humanizeRuleName } from '@/lib/utils' // <-- TAMBAHKAN IMPORT INI
import FilterPanelSkeleton from './FilterPanelSkeleton' // <-- TAMBAHKAN IMPORT INI
import type { FilterMap, FilterItemType } from './QueryBuilder'

interface TajwidRule {
  id: number
  rule_name: string
}

// Fetch functions
async function fetchRuleGroups(): Promise<RuleGroup[]> {
  const res = await fetch('http://localhost:3000/api/v1/rule_groups')
  if (!res.ok) { throw new Error('Failed to fetch rule groups') }
  return res.json()
}

async function fetchAllRules(): Promise<TajwidRule[]> {
  const res = await fetch('http://localhost:3000/api/v1/rules')
  if (!res.ok) { throw new Error('Failed to fetch all rules') }
  return res.json()
}

interface FilterPanelProps {
  includeMap: FilterMap
  excludeMap: FilterMap
  onMapChange: React.Dispatch<React.SetStateAction<{ include: FilterMap; exclude: FilterMap }>>
}

export default function FilterPanel({ includeMap, excludeMap, onMapChange }: FilterPanelProps) {
  const { data: groupsData, isLoading: isLoadingGroups, isError: isErrorGroups, error: errorGroups } = useQuery({
    queryKey: ['ruleGroups'],
    queryFn: fetchRuleGroups,
  })

  const { data: allRulesData, isLoading: isLoadingAllRules, isError: isErrorAllRules, error: errorAllRules } = useQuery({
    queryKey: ['allRules'],
    queryFn: fetchAllRules,
  })

  // Data Processing Logic
  let individualRules: TajwidRule[] = []
  if (groupsData && allRulesData) {
    const rulesInGroups = new Set<string>()
    groupsData.forEach(group => {
      group.members.forEach(member => rulesInGroups.add(member))
    })
    
    individualRules = allRulesData.filter(rule => !rulesInGroups.has(rule.rule_name))
  }

  const handleSelectionChange = (key: string, type: FilterItemType, value: ControlValue) => {
    onMapChange(prev => {
      const newInclude = new Map(prev.include);
      const newExclude = new Map(prev.exclude);

      // Always remove the key from both maps first for a clean state change
      newInclude.delete(key);
      newExclude.delete(key);

      if (value === 'include') {
        newInclude.set(key, type);
      } else if (value === 'exclude') {
        newExclude.set(key, type);
      }
      // If value is 'none', it's already removed.

      return { include: newInclude, exclude: newExclude };
    });
  };

  const getControlValue = (key: string): ControlValue => {
    if (includeMap.has(key)) return 'include';
    if (excludeMap.has(key)) return 'exclude';
    return 'none';
  }

  const isLoading = isLoadingGroups || isLoadingAllRules;
  const isError = isErrorGroups || isErrorAllRules;
  const error = errorGroups || errorAllRules;

  // --- NEW: Early return for loading state ---
  if (isLoading) {
    return <FilterPanelSkeleton />
  }

  // --- NEW: Early return for error state ---
  if (isError) {
    return <p className="text-red-500">Error loading filters: {error?.message}</p>
  }
  
  return (
    <div>
      <h2 className="text-lg font-bold mb-4">Aturan Tajwid</h2>
      <Accordion type="multiple" className="w-full">
        {groupsData && groupsData.map((group) => (
          <AccordionItem value={group.group_name} key={group.id}>
            <AccordionTrigger>
              <div className="flex items-center justify-between w-full pr-2">
                <Label className="font-semibold cursor-pointer">
                  {humanizeRuleName(group.group_name)}
                </Label>
                <SegmentedControl
                  value={getControlValue(group.group_name)}
                  onValueChange={(value) => handleSelectionChange(group.group_name, 'group', value)}
                />
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-col space-y-3 pl-4 pt-2">
                {group.members.map((ruleName) => (
                  <div key={ruleName} className="flex items-center justify-between">
                    <Label htmlFor={ruleName} className="font-normal">
                      {humanizeRuleName(ruleName)}
                    </Label>
                    <SegmentedControl
                      value={getControlValue(ruleName)}
                      onValueChange={(value) => handleSelectionChange(ruleName, 'rule', value)}
                    />
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
        
        {/* Individual Rules Section */}
        {individualRules.length > 0 && (
          <AccordionItem value="individual-rules">
            <AccordionTrigger>Lain-lain</AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-col space-y-3 pl-4 pt-2">
                {individualRules.map((rule) => (
                  <div key={rule.rule_name} className="flex items-center justify-between">
                    <Label htmlFor={rule.rule_name} className="font-normal">
                      {humanizeRuleName(rule.rule_name)}
                    </Label>
                    <SegmentedControl
                      value={getControlValue(rule.rule_name)}
                      onValueChange={(value) => handleSelectionChange(rule.rule_name, 'rule', value)}
                    />
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}
      </Accordion>
    </div>
  )
}