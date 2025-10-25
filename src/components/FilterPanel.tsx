// frontend-tanstack/src/components/FilterPanel.tsx

import { useQuery } from '@tanstack/react-query'
import { Dispatch, SetStateAction } from 'react'
import type { RuleGroup } from '@/types/api'

// Shadcn UI Components
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

// API fetching function (remains the same)
async function fetchRuleGroups(): Promise<RuleGroup[]> {
  const res = await fetch('http://localhost:3000/api/v1/rule_groups')
  if (!res.ok) {
    throw new Error('Network response was not ok')
  }
  return res.json()
}

// Tambahkan props baru ke komponen
interface FilterPanelProps {
  selectedRules: Set<string>
  onSelectionChange: Dispatch<SetStateAction<Set<string>>>
}

export default function FilterPanel({ selectedRules, onSelectionChange }: FilterPanelProps) {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['ruleGroups'],
    queryFn: fetchRuleGroups,
  })

  const handleCheckboxChange = (ruleName: string, checked: boolean | 'indeterminate') => {
    // Gunakan onSelectionChange dari props
    onSelectionChange(prev => {
      const newSet = new Set(prev)
      if (checked) {
        newSet.add(ruleName)
      } else {
        newSet.delete(ruleName)
      }
      return newSet
    })
  }

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">Filter Aturan Tajwid</h2>
      
      {isLoading && <p>Loading filter options...</p>}

      {isError && <p className="text-red-500">Error: {error.message}</p>}

      {data && (
        <Accordion type="multiple" className="w-full">
          {data.map((group) => (
            <AccordionItem value={group.group_name} key={group.id}>
              <AccordionTrigger>{group.group_name}</AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col space-y-2 pl-4">
                  {group.members.map((ruleName) => (
                    <div key={ruleName} className="flex items-center space-x-2">
                      <Checkbox 
                        id={ruleName}
                        onCheckedChange={(checked) => handleCheckboxChange(ruleName, checked)}
                        checked={selectedRules.has(ruleName)}
                      />
                      <Label htmlFor={ruleName} className="font-normal cursor-pointer">
                        {ruleName}
                      </Label>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  )
}