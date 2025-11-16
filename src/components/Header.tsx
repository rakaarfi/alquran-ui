import { Link } from '@tanstack/react-router'
import { useAuth } from '@/context/AuthContext'
import LanguageToggle from './LanguageToggle'
import ThemeToggle from './ThemeToggle'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { StarIcon, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

export default function Header() {
  const { session, loading, isHydrated, logout } = useAuth()
  const { t } = useTranslation()

  const handleLogout = () => {
    logout()
  }

  const renderAuthStatus = () => {
    if (!isHydrated) {
      return <Skeleton className="h-8 w-24" />
    }
    if (loading) {
      return <Loader2 className="h-5 w-5 animate-spin" />
    }
    if (session) {
      return (
        <div className="flex items-center gap-4">
          <Link
            to="/app"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            activeProps={{
              className: 'text-sm font-medium font-bold text-primary transition-colors',
            }}
          >
            {t('nav.filterTool')}
          </Link>
          <Link
            to="/dashboard"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            activeProps={{
              className: 'text-sm font-medium font-bold text-primary transition-colors',
            }}
            activeOptions={{ includeSearch: false }}
          >
            {t('nav.dashboard')}
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground hidden sm:inline">
              {session.user.email}
            </span>
            {session.role === 'pro' && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Badge
                      variant="secondary"
                      className="bg-yellow-400 text-yellow-900 hover:bg-yellow-400/90"
                    >
                      <StarIcon className="h-3 w-3 mr-1" />
                      PRO
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{t('header.proPlanTooltip')}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
          <Button onClick={handleLogout} variant="outline" size="sm">
            {t('nav.logout')}
          </Button>
        </div>
      )
    }
    return (
      <>
        <Link
          to="/login"
          className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          {t('nav.login')}
        </Link>
        <Button asChild size="sm">
          <Link to="/register">{t('nav.register')}</Link>
        </Button>
      </>
    )
  }

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b flex items-center p-4 z-50">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/app" className="flex items-center">
          {/* Logo untuk Dark Mode */}
          <img
            src="/logo-white.png"
            alt={t('appName')}
            className="h-8 hidden dark:block"
          />
          {/* Logo untuk Light Mode */}
          <img
            src="/logo-color.png"
            alt={t('appName')}
            className="h-8 block dark:hidden"
          />
        </Link>
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
          <div className="flex items-center gap-4">
            {renderAuthStatus()}
          </div>
        </div>
      </div>
    </header>
  )
}
