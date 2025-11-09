import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Link } from '@tanstack/react-router'
import { PencilIcon, Trash2Icon, GripVerticalIcon } from 'lucide-react'
import { humanizeRuleName } from '@/lib/utils'
import type { Level } from '@/types/api'
import { useTranslation } from 'react-i18next'

interface SortableLevelCardProps {
  level: Level
  ruleIdToNameMap: Map<number, string>
  curriculumId: string
  onDelete: (level: Level) => void
  isDeleting: boolean
}

export function SortableLevelCard({
  level,
  ruleIdToNameMap,
  curriculumId,
  onDelete,
  isDeleting,
}: SortableLevelCardProps) {
  const { t } = useTranslation()
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: level.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : 'auto',
  }

  return (
    <div ref={setNodeRef} style={style}>
      <Card>
        <CardHeader className="flex flex-row justify-between items-start">
          <div className="flex items-start gap-2">
            <button
              {...attributes}
              {...listeners}
              className="cursor-grab touch-none p-2 -ml-2 text-muted-foreground hover:bg-accent rounded-md"
            >
              <GripVerticalIcon className="h-5 w-5" />
            </button>
            <div>
              <CardTitle>
                {t('level.cardTitle', {
                  order: level.level_order,
                  name: level.name,
                })}
              </CardTitle>
              {level.description && (
                <CardDescription>{level.description}</CardDescription>
              )}
            </div>
          </div>
          <div className="flex items-center">
            <Button asChild variant="ghost" size="icon">
              <Link
                to="/dashboard/curriculums/$curriculumId/levels/$Lid/edit"
                params={{ curriculumId, Lid: level.id.toString() }}
              >
                <PencilIcon className="h-4 w-4 text-blue-500" />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onDelete(level)}
              disabled={isDeleting}
            >
              <Trash2Icon className="h-4 w-4 text-red-500" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <h4 className="font-semibold mb-2">{t('level.rulesLabel')}</h4>
          {level.rules.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {level.rules.map((ruleId) => (
                <Badge key={ruleId} variant="secondary">
                  {humanizeRuleName(
                    ruleIdToNameMap.get(ruleId) || `Rule ID: ${ruleId}`,
                  )}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {t('level.noRules')}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
