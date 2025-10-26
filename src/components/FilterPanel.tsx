import { useQuery } from '@tanstack/react-query'
import type { RuleGroup } from '@/types/api'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import type { FilterMap } from './QueryBuilder'

// Type definitions that were used before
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
  // Data fetching logic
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

  const handleSelectionChange = (key: string, type: 'rule' | 'group', checked: boolean) => {
    onMapChange(prev => {
      const newInclude = new Map(prev.include);
      // Always remove from both maps first to handle toggling between include/exclude
      newInclude.delete(key);
      const newExclude = new Map(prev.exclude);
      newExclude.delete(key);

      if (checked) {
        newInclude.set(key, type); // Default to adding to 'include'
      }
      
      return { include: newInclude, exclude: newExclude };
    });
  };

  const isLoading = isLoadingGroups || isLoadingAllRules;
  const isError = isErrorGroups || isErrorAllRules;
  const error = errorGroups || errorAllRules;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold mb-4">Aturan Tajwid</h2>
        {isLoading && <p>Loading...</p>}
        {isError && <p className="text-red-500">Error: {error?.message}</p>}
        
        <Accordion type="multiple" className="w-full">
          {groupsData && groupsData.map((group) => {
            const isGroupSelected = includeMap.has(group.group_name);
            const someMembersSelected = !isGroupSelected && group.members.some(member => includeMap.has(member));
            
            let groupCheckedState: boolean | 'indeterminate' = false;
            if (isGroupSelected) {
              groupCheckedState = true;
            } else if (someMembersSelected) {
              groupCheckedState = 'indeterminate';
            }

            return (
              <AccordionItem value={group.group_name} key={group.id}>
                <AccordionTrigger>
                  <div className="flex items-center space-x-2 w-full" onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      id={`group-${group.group_name}`}
                      checked={groupCheckedState}
                      onCheckedChange={(checked) => 
                        handleSelectionChange(group.group_name, 'group', checked === true || checked === 'indeterminate')
                      }
                    />
                    <Label htmlFor={`group-${group.group_name}`} className="font-semibold cursor-pointer">
                      {group.group_name}
                    </Label>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="flex flex-col space-y-2 pl-8">
                    {group.members.map((ruleName) => (
                      <div key={ruleName} className="flex items-center space-x-2">
                        <Checkbox 
                          id={ruleName}
                          onCheckedChange={(checked) => 
                            handleSelectionChange(ruleName, 'rule', checked === true || checked === 'indeterminate')
                          }
                          checked={includeMap.has(ruleName) || isGroupSelected} // A member is checked if it's individually selected OR its group is selected
                          disabled={isGroupSelected} // Disable individual selection if the whole group is selected
                        />
                        <Label htmlFor={ruleName} className="font-normal cursor-pointer data-[disabled]:text-gray-400" data-disabled={isGroupSelected ? '' : undefined}>
                          {ruleName}
                        </Label>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            )
          })}
          
          {/* Individual Rules Section */}
          {individualRules.length > 0 && (
            <AccordionItem value="individual-rules">
              <AccordionTrigger>Lain-lain</AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col space-y-2 pl-4">
                  {individualRules.map((rule) => (
                    <div key={rule.rule_name} className="flex items-center space-x-2">
                      <Checkbox 
                        id={rule.rule_name}
                        onCheckedChange={(checked) => 
                          handleSelectionChange(rule.rule_name, 'rule', checked === true || checked === 'indeterminate')
                        }
                        checked={includeMap.has(rule.rule_name)}
                      />
                      <Label htmlFor={rule.rule_name} className="font-normal cursor-pointer">
                        {rule.rule_name}
                      </Label>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          )}
        </Accordion>
      </div>
    </div>
  )
}