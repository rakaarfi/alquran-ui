import { Link } from '@tanstack/react-router'
import { useAuth } from '@/context/AuthContext'
import LanguageToggle from './LanguageToggle'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { StarIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function Header() {
  const { session, loading, logout } = useAuth()
  const { t } = useTranslation()

  const handleLogout = () => {
    logout();
  }

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-gray-800 text-white flex items-center p-4 z-50 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold hover:text-gray-300 transition-colors">
          {t('appName')}
        </Link>
        <div className="flex items-center gap-4">
          <LanguageToggle />
          {loading ? (
            <span className="text-sm text-gray-300">Loading...</span>
          ) : session ? (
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