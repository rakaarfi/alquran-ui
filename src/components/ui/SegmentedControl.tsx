import { cn } from '@/lib/utils'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { X, Circle, Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

export type ControlValue = 'exclude' | 'none' | 'include'

interface SegmentedControlProps {
  value: ControlValue
  onValueChange: (value: ControlValue) => void
}

export function SegmentedControl({
  value,
  onValueChange,
}: SegmentedControlProps) {
  const { t } = useTranslation()

  const options: { value: ControlValue; icon: ReactNode; tooltip: string }[] = [
    {
      value: 'exclude',
      icon: <X className="h-4 w-4" />,
      tooltip: t('segmentedControl.exclude'),
    },
    {
      value: 'none',
      icon: <Circle className="h-3 w-3" />,
      tooltip: t('segmentedControl.inactive'),
    },
    {
      value: 'include',
      icon: <Check className="h-4 w-4" />,
      tooltip: t('segmentedControl.include'),
    },
  ]

  const knobPositionStyle = {
    '--knob-transform':
      value === 'exclude'
        ? 'translateX(0%)'
        : value === 'include'
          ? 'translateX(200%)'
          : 'translateX(100%)',
  } as React.CSSProperties

  const getKnobColor = () => {
    if (value === 'exclude') return 'bg-red-500/70'
    if (value === 'include') return 'bg-green-500/70'
    return 'bg-border'
  }

  return (
    <TooltipProvider delayDuration={100}>
      <div
        className="relative h-7 w-24 rounded-full p-0.5 flex items-center bg-muted"
        style={knobPositionStyle}
      >
        <div
          className={cn(
            'absolute top-[2px] left-[2px] h-6 w-[30.67px] rounded-full transition-transform duration-200 ease-in-out transform',
            getKnobColor(),
          )}
          style={{ transform: 'var(--knob-transform)' }}
        />

        {options.map((option) => (
          <Tooltip key={option.value}>
            <TooltipTrigger asChild>
              <button
                className="relative z-10 flex-1 h-full text-xs font-bold text-center flex items-center justify-center"
                onClick={() => onValueChange(option.value)}
              >
                <div
                  className={cn(
                    'transition-colors',
                    value === option.value ? 'text-white' : 'text-foreground/60',
                  )}
                >
                  {option.icon}
                </div>
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{option.tooltip}</p>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  )
}
