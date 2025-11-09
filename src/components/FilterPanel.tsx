import { useQuery } from '@tanstack/react-query'
import { useState, useMemo, useEffect } from 'react'
import type { RuleGroup } from '@/types/api'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  SegmentedControl,
  type ControlValue,
} from '@/components/ui/SegmentedControl'
import { humanizeRuleName } from '@/lib/utils'
import FilterPanelSkeleton from './FilterPanelSkeleton'
import { SearchIcon } from 'lucide-react'
import type { FilterMap, FilterItemType } from './QueryBuilder'
import { useTranslation } from 'react-i18next'

interface TajwidRule {
  id: number
  rule_name: string
}

async function fetchRuleGroups(): Promise<RuleGroup[]> {
  const res = await fetch('http://localhost:3000/api/v1/rule_groups')
  if (!res.ok) {
    throw new Error('Failed to fetch rule groups')
  }
  return res.json()
}

async function fetchAllRules(): Promise<TajwidRule[]> {
  const res = await fetch('http://localhost:3000/api/v1/rules')
  if (!res.ok) {
    throw new Error('Failed to fetch all rules')
  }
  return res.json()
}

interface FilterPanelProps {
  includeMap: FilterMap
  excludeMap: FilterMap
  onMapChange: React.Dispatch<
    React.SetStateAction<{ include: FilterMap; exclude: FilterMap }>
  >
}

export default function FilterPanel({
  includeMap,
  excludeMap,
  onMapChange,
}: FilterPanelProps) {
  const { t } = useTranslation()
  const { data: groupsData, isLoading: isLoadingGroups } = useQuery({
    queryKey: ['ruleGroups'],
    queryFn: fetchRuleGroups,
  })

  const { data: allRulesData, isLoading: isLoadingAllRules } = useQuery({
    queryKey: ['allRules'],
    queryFn: fetchAllRules,
  })

  const [searchTerm, setSearchTerm] = useState('')
  const [openAccordionItems, setOpenAccordionItems] = useState<string[]>([])

  const { filteredGroups, filteredIndividualRules } = useMemo(() => {
    if (!groupsData || !allRulesData) {
      return { filteredGroups: [], filteredIndividualRules: [] }
    }
    const normalizedSearchTerm = searchTerm.toLowerCase().trim()
    const rulesInGroups = new Set<string>()
    groupsData.forEach((group) =>
      group.members.forEach((member) => rulesInGroups.add(member)),
    )
    const individualRules = allRulesData.filter(
      (rule) => !rulesInGroups.has(rule.rule_name),
    )

    if (!normalizedSearchTerm) {
      return {
        filteredGroups: groupsData,
        filteredIndividualRules: individualRules,
      }
    }

    const filteredGroups = groupsData.filter(
      (group) =>
        humanizeRuleName(group.group_name)
          .toLowerCase()
          .includes(normalizedSearchTerm) ||
        group.members.some((member) =>
          humanizeRuleName(member).toLowerCase().includes(normalizedSearchTerm),
        ),
    )
    const filteredIndividualRules = individualRules.filter((rule) =>
      humanizeRuleName(rule.rule_name)
        .toLowerCase()
        .includes(normalizedSearchTerm),
    )
    return { filteredGroups, filteredIndividualRules }
  }, [searchTerm, groupsData, allRulesData])

  useEffect(() => {
    if (searchTerm) {
      const itemsToOpen = filteredGroups.map((g) => g.group_name)
      if (filteredIndividualRules.length > 0) {
        itemsToOpen.push('individual-rules')
      }
      setOpenAccordionItems(itemsToOpen)
    } else {
      setOpenAccordionItems([])
    }
  }, [searchTerm, filteredGroups, filteredIndividualRules])

  const handleSelectionChange = (
    key: string,
    type: FilterItemType,
    value: ControlValue,
  ) => {
    onMapChange((prev) => {
      const newInclude = new Map(prev.include)
      const newExclude = new Map(prev.exclude)
      newInclude.delete(key)
      newExclude.delete(key)
      if (value === 'include') newInclude.set(key, type)
      else if (value === 'exclude') newExclude.set(key, type)
      return { include: newInclude, exclude: newExclude }
    })
  }

  const getControlValue = (key: string): ControlValue => {
    if (includeMap.has(key)) return 'include'
    if (excludeMap.has(key)) return 'exclude'
    return 'none'
  }

  if (isLoadingGroups || isLoadingAllRules) return <FilterPanelSkeleton />

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">{t('filterPanel.title')}</h2>
      <div className="relative mb-4">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={t('filterPanel.searchPlaceholder')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      <Accordion
        type="multiple"
        className="w-full"
        value={openAccordionItems}
        onValueChange={setOpenAccordionItems}
      >
        {filteredGroups.map((group) => (
          <AccordionItem value={group.group_name} key={group.id}>
            <div className="flex items-center justify-between py-4 border-b">
              <AccordionTrigger className="p-0 flex-1 text-left">
                <Label className="font-semibold cursor-pointer">
                  {humanizeRuleName(group.group_name)}
                </Label>
              </AccordionTrigger>
              <SegmentedControl
                value={getControlValue(group.group_name)}
                onValueChange={(value) =>
                  handleSelectionChange(group.group_name, 'group', value)
                }
              />
            </div>
            <AccordionContent>
              <div className="flex flex-col space-y-3 pl-4 pt-2">
                {group.members.map((ruleName) => (
                  <div
                    key={ruleName}
                    className="flex items-center justify-between"
                  >
                    <Label htmlFor={ruleName} className="font-normal text-left">
                      {humanizeRuleName(ruleName)}
                    </Label>
                    <SegmentedControl
                      value={getControlValue(ruleName)}
                      onValueChange={(value) =>
                        handleSelectionChange(ruleName, 'rule', value)
                      }
                    />
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}

        {filteredIndividualRules.length > 0 && (
          <AccordionItem value="individual-rules">
            <AccordionTrigger>{t('filterPanel.others')}</AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-col space-y-3 pl-4 pt-2">
                {filteredIndividualRules.map((rule) => (
                  <div
                    key={rule.rule_name}
                    className="flex items-center justify-between"
                  >
                    <Label
                      htmlFor={rule.rule_name}
                      className="font-normal text-left"
                    >
                      {humanizeRuleName(rule.rule_name)}
                    </Label>
                    <SegmentedControl
                      value={getControlValue(rule.rule_name)}
                      onValueChange={(value) =>
                        handleSelectionChange(rule.rule_name, 'rule', value)
                      }
                    />
                  </div>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}
      </Accordion>

      {searchTerm &&
        filteredGroups.length === 0 &&
        filteredIndividualRules.length === 0 && (
          <p className="text-sm text-muted-foreground text-center mt-4">
            {t('filterPanel.noResults', { term: searchTerm })}
          </p>
        )}
    </div>
  )
}
