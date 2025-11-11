import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '@/components/ui/card'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface FeatureCardProps {
  icon: LucideIcon
  title: string
  description: string
  children?: ReactNode
}

export function FeatureCard({
  icon: Icon,
  title,
  description,
  children,
}: FeatureCardProps) {
  return (
    <Card className="bg-card/50 flex flex-col">
      <CardHeader>
        <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-primary/10 mb-4">
          <Icon className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="font-heading">{title}</CardTitle>
        <CardDescription className="pt-2">{description}</CardDescription>
      </CardHeader>
      {children && <CardContent className="mt-auto">{children}</CardContent>}
    </Card>
  )
}
