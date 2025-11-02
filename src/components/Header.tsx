import { Link } from '@tanstack/react-router'
import { useAuth } from '@/context/AuthContext'
import LanguageToggle from './LanguageToggle'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { StarIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function Header() {
  const { session, loading, isHydrated, logout } = useAuth()
  const { t } = useTranslation()

  const handleLogout = () => {
    logout();
  }

  // Determine what to show: before hydration, show neutral skeleton
  const showAuthState = isHydrated;

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-gray-800 text-white flex items-center p-4 z-50 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold hover:text-gray-300 transition-colors">
          {t('appName')}
        </Link>
        <div className="flex items-center gap-4">
          <LanguageToggle />
          
          {!showAuthState ? (
            // Skeleton: shown during SSR and before hydration
            <div className="flex items-center gap-4">
              <div className="h-4 w-16 bg-gray-700 rounded animate-pulse"></div>
              <div className="h-8 w-20 bg-gray-700 rounded animate-pulse"></div>
            </div>
          ) : loading ? (
            // Loading state: shown after hydration when fetching
            <span className="text-sm text-gray-300">Loading...</span>
          ) : session ? (
            // Authenticated state
            <div className="flex items-center gap-4">
              <Link to="/dashboard" className="hover:text-gray-300 text-sm font-medium">
                {t('nav.dashboard')}
              </Link>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-300 hidden sm:inline">{session.email}</span>
                {session.role === 'pro' && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <Badge variant="secondary" className="bg-yellow-400 text-yellow-900 hover:bg-yellow-400/90">
                          <StarIcon className="h-3 w-3 mr-1" />
                          PRO
                        </Badge>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>You are on the Pro plan.</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </div>
              <Button onClick={handleLogout} variant="outline" size="sm" className="bg-transparent border-gray-500 hover:bg-gray-700 hover:text-white">
                {t('nav.logout')}
              </Button>
            </div>
          ) : (
            // Unauthenticated state
            <>
              <Link to="/login" className="hover:text-gray-300 text-sm font-medium">
                {t('nav.login')}
              </Link>
              <Button asChild size="sm" className="bg-white text-gray-800 hover:bg-gray-200">
                <Link to="/register">{t('nav.register')}</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}