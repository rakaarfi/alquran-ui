import { Link } from '@tanstack/react-router'
import { useAuth } from '@/context/AuthContext'
import LanguageToggle from './LanguageToggle'
import { useTranslation } from 'react-i18next'

export default function Header() {
  const { session, loading, logout } = useAuth()
  const { t } = useTranslation()

  const handleLogout = () => {
    // Kita bisa menambahkan konfirmasi di sini jika mau, atau langsung logout
    logout();
  }

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-gray-800 text-white flex items-center p-4 z-10 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold hover:text-gray-300 transition-colors">
          {t('appName')}
        </Link>
        <div className="flex items-center gap-2">
          <LanguageToggle />
          {loading ? (
            <span className="text-sm text-gray-300">Loading...</span>
          ) : session ? (
            <>
              <Link to="/dashboard" className="hover:text-gray-300 text-sm font-medium">
                {t('nav.dashboard')}
              </Link>
              <button onClick={handleLogout} className="hover:text-gray-300 text-sm font-medium">
                {t('nav.logout')}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-gray-300 text-sm font-medium">
                {t('nav.login')}
              </Link>
              <Link to="/register" className="bg-white text-gray-800 px-3 py-1 rounded-md hover:bg-gray-200 text-sm font-medium">
                {t('nav.register')}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}