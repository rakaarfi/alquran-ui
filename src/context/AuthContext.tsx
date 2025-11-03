import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useMemo,
  useCallback,
} from 'react'
import { createLogoutFlow } from '@/api/kratos'

export interface AppSession {
  email: string
  role: 'free' | 'pro' | 'admin' | string
}

interface AuthContextType {
  session: AppSession | null
  loading: boolean
  isHydrated: boolean // ✅ TAMBAHKAN INI
  logout: () => Promise<void>
  refetchSession: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const processSessionData = (data: any): AppSession => ({
  email: data.email || 'Unknown Email',
  role: data.role || 'free',
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AppSession | null>(null)
  const [loading, setLoading] = useState(true)
  const [isHydrated, setIsHydrated] = useState(false) // ✅ TAMBAHKAN STATE INI

  useEffect(() => {
    // Mark as hydrated immediately on client
    setIsHydrated(true)

    // Fetch session
    fetch('http://localhost:3000/api/v1/me', { credentials: 'include' })
      .then((res) => {
        if (!res.ok) throw new Error('Not authenticated')
        return res.json()
      })
      .then((data) => setSession(processSessionData(data)))
      .catch(() => setSession(null))
      .finally(() => setLoading(false))
  }, [])

  // ✅ GUNAKAN useCallback UNTUK STABILITAS REFERENCE
  const logout = useCallback(async () => {
    try {
      const { logout_url } = await createLogoutFlow()
      setSession(null)
      window.location.href = logout_url
    } catch (error) {
      console.error('Logout failed', error)
      setSession(null)
      window.location.reload()
    }
  }, [])

  // ✅ GUNAKAN useCallback UNTUK STABILITAS REFERENCE
  const fetchSession = useCallback(() => {
    setLoading(true)
    fetch('http://localhost:3000/api/v1/me', { credentials: 'include' })
      .then((res) => {
        if (!res.ok) throw new Error('Not authenticated')
        return res.json()
      })
      .then((data) => setSession(processSessionData(data)))
      .catch(() => setSession(null))
      .finally(() => setLoading(false))
  }, [])

  // ✅ PERBAIKI DEPENDENCY ARRAY - TAMBAHKAN SEMUA DEPENDENCIES
  const value = useMemo(
    () => ({
      session,
      loading,
      isHydrated, // ✅ TAMBAHKAN INI
      logout,
      refetchSession: fetchSession,
    }),
    [session, loading, isHydrated, logout, fetchSession], // ✅ LENGKAP!
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
