import { Link } from '@tanstack/react-router'
import { useAuth } from '@/context/AuthContext' // <-- GUNAKAN HOOK BARU

export default function Header() {
  const { session, loading, logout } = useAuth() // <-- GUNAKAN HOOK BARU

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-gray-800 text-white flex items-center p-4 z-10 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-xl font-bold hover:text-gray-300 transition-colors">
          Al-Quran Tajwid Filter
        </Link>
        <div className="flex items-center gap-4">
          {loading ? (
            <span className="text-sm text-gray-300">Loading...</span>
          ) : session ? (
            <>
              <Link to="/dashboard" className="hover:text-gray-300">
                Dashboard
              </Link>
              <button onClick={logout} className="hover:text-gray-300">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-gray-300">
                Login
              </Link>
              <Link to="/register" className="bg-white text-gray-800 px-3 py-1 rounded-md hover:bg-gray-200 text-sm font-medium">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}