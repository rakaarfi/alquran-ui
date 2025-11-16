import { useQuery } from '@tanstack/react-query'
import { useState, useMemo, useEffect } from 'react'
import type { RuleGroup } from '@/types/api'
import { publicFetch } from '@/api/client'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { humanizeRuleName, cn } from '@/lib/utils'
import FilterPanelSkeleton from './FilterPanelSkeleton'
import { SearchIcon, XIcon, InfoIcon } from 'lucide-react'
import type { FilterMap, FilterItemType } from './QueryBuilder'
import { useTranslation } from 'react-i18next'

interface TajwidRule {
  id: number
  rule_name: string
}

async function fetchRuleGroups(): Promise<RuleGroup[]> {
  return publicFetch('/rule_groups')
}

async function fetchAllRules(): Promise<TajwidRule[]> {
  return publicFetch('/rules')
}

interface FilterPanelProps {
  includeMap: FilterMap
  excludeMap: FilterMap
  onMapChange: React.Dispatch<
    React.SetStateAction<{ include: FilterMap; exclude: FilterMap }>
  >
}

// Reusable FilterItem component
function FilterItem({
  id,
  label,
  type,
  isIncluded,
  isExcluded,
  onToggleInclude,
  onToggleExclude,
}: {
  id: string
  label: string
  type: FilterItemType
  isIncluded: boolean
  isExcluded: boolean
  onToggleInclude: () => void
  onToggleExclude: () => void
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <Label
        htmlFor={`check-${id}`}
        className="flex items-center gap-3 flex-1 cursor-pointer min-w-0"
      >
        <Checkbox
          id={`check-${id}`}
          checked={isIncluded}
          onCheckedChange={onToggleInclude}
          disabled={isExcluded}
          className={cn(
            isIncluded && 'border-green-600 data-[state=checked]:bg-green-600',
          )}
        />
        <span
          className={cn(
            'text-sm transition-colors truncate',
            isIncluded && 'text-green-600 dark:text-green-400 font-medium',
            isExcluded && 'text-red-600 dark:text-red-400 line-through',
          )}
        >
          {label}
        </span>
      </Label>
      <Button
        variant={isExcluded ? 'destructive' : 'ghost'}
        size="icon"
        className="h-8 w-8 shrink-0"
        onClick={onToggleExclude}
        disabled={isIncluded}
        title={isExcluded ? 'Remove exclusion' : 'Exclude this rule'}
      >
        <XIcon className="h-4 w-4" />
      </Button>
    </div>
  )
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
  const [showHelp, setShowHelp] = useState(false)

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

  const handleToggle = (
    mapType: 'include' | 'exclude',
    key: string,
    type: FilterItemType,
  ) => {
    onMapChange((prev) => {
      const newInclude = new Map(prev.include)
      const newExclude = new Map(prev.exclude)

      const targetMap = mapType === 'include' ? newInclude : newExclude
      const oppositeMap = mapType === 'include' ? newExclude : newInclude

      // Mutual exclusivity: remove from opposite map
      oppositeMap.delete(key)

      // Toggle in target map
      if (targetMap.has(key)) {
        targetMap.delete(key)
      } else {
        targetMap.set(key, type)
      }

      return { include: newInclude, exclude: newExclude }
    })
  }

  if (isLoadingGroups || isLoadingAllRules) return <FilterPanelSkeleton />

  return (
    <div>
      <h2 className="text-lg font-bold mb-4">{t('filterPanel.title')}</h2>

      {/* Collapsible Help Section */}
      <div className="mb-4">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start text-muted-foreground hover:text-foreground -ml-2"
          onClick={() => setShowHelp(!showHelp)}
        >
          <InfoIcon className="h-4 w-4 mr-2" />
          {showHelp
            ? t('filterPanel.hideHelp', 'Hide filtering tips')
            : t('filterPanel.showHelp', 'Show filtering tips')}
        </Button>

        {showHelp && (
          <div className="mt-2 p-3 bg-muted/50 rounded-md text-sm border">
            <div className="flex items-start gap-2">
              <div className="text-muted-foreground space-y-2">
                <p className="font-medium text-foreground">
                  {t('filterPanel.howItWorksTitle', 'How filtering works:')}
                </p>
                <ul className="space-y-1.5 text-xs leading-relaxed">
                  <li>
                    • <strong>{t('filterPanel.groupExplain', 'Checking a group')}:</strong>{' '}
                    {t(
                      'filterPanel.groupDescription',
                      'Shows verses with at least one rule from that group',
                    )}
                    <br />
                    <span className="text-muted-foreground/80 italic text-[11px] ml-2">
                      {t(
                        'filterPanel.groupExample',
                        'Example: "Idghaam" shows any type of Idghaam',
                      )}
                    </span>
                  </li>
                  <li>
                    • <strong>{t('filterPanel.multipleExplain', 'Checking multiple items')}:</strong>{' '}
                    {t(
                      'filterPanel.multipleDescription',
                      'Shows only verses that have all of them',
                    )}
                    <br />
                    <span className="text-muted-foreground/80 italic text-[11px] ml-2">
                      {t(
                        'filterPanel.multipleExample',
                        'Example: "Idghaam" + "Qalqalah" shows verses with both',
                      )}
                    </span>
                  </li>
                  <li>
                    • <strong>{t('filterPanel.excludeExplain', 'Exclude (X button)')}:</strong>{' '}
                    {t('filterPanel.excludeDescription', 'Removes verses that contain that rule')}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder={t('filterPanel.searchPlaceholder')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Accordion with Groups */}
      <Accordion
        type="multiple"
        className="w-full"
        value={openAccordionItems}
        onValueChange={setOpenAccordionItems}
      >
        {filteredGroups.map((group) => (
          <AccordionItem value={group.group_name} key={group.id}>
            {/* Group Header with Filters */}
            <div className="flex items-center gap-2 border-b py-1">
              <AccordionTrigger className="flex-1 py-3 hover:no-underline">
                <span className="font-semibold text-left">
                  {humanizeRuleName(group.group_name)}
                </span>
              </AccordionTrigger>

              {/* Group-level filter controls */}
              <div className="flex items-center gap-1 pr-1">
                <Checkbox
                  checked={includeMap.has(group.group_name)}
                  onCheckedChange={() =>
                    handleToggle('include', group.group_name, 'group')
                  }
                  disabled={excludeMap.has(group.group_name)}
                  onClick={(e) => e.stopPropagation()}
                  className={cn(
                    'h-4 w-4',
                    includeMap.has(group.group_name) &&
                      'border-green-600 data-[state=checked]:bg-green-600',
                  )}
                  title="Include any rule from this group"
                />
                <Button
                  variant={excludeMap.has(group.group_name) ? 'destructive' : 'ghost'}
                  size="icon"
                  className="h-7 w-7"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleToggle('exclude', group.group_name, 'group')
                  }}
                  disabled={includeMap.has(group.group_name)}
                  title="Exclude all rules from this group"
                >
                  <XIcon className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {/* Group Members */}
            <AccordionContent>
              <div className="flex flex-col space-y-1 pl-6 pt-1">
                {group.members.map((ruleName) => (
                  <FilterItem
                    key={ruleName}
                    id={`rule-${ruleName}`}
                    label={humanizeRuleName(ruleName)}
                    type="rule"
                    isIncluded={includeMap.has(ruleName)}
                    isExcluded={excludeMap.has(ruleName)}
                    onToggleInclude={() => handleToggle('include', ruleName, 'rule')}
                    onToggleExclude={() => handleToggle('exclude', ruleName, 'rule')}
                  />
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}

        {/* Individual Rules (not in groups) */}
        {filteredIndividualRules.length > 0 && (
          <AccordionItem value="individual-rules">
            <AccordionTrigger>{t('filterPanel.others')}</AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-col space-y-1 pl-2 pt-1">
                {filteredIndividualRules.map((rule) => (
                  <FilterItem
                    key={rule.rule_name}
                    id={`rule-${rule.rule_name}`}
                    label={humanizeRuleName(rule.rule_name)}
                    type="rule"
                    isIncluded={includeMap.has(rule.rule_name)}
                    isExcluded={excludeMap.has(rule.rule_name)}
                    onToggleInclude={() =>
                      handleToggle('include', rule.rule_name, 'rule')
                    }
                    onToggleExclude={() =>
                      handleToggle('exclude', rule.rule_name, 'rule')
                    }
                  />
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}
      </Accordion>

      {/* No Results Message */}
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
