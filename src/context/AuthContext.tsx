import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useMemo,
  useCallback,
} from 'react'
import { supabase } from '@/lib/supabaseClient'
import type { Session, User } from '@supabase/supabase-js'
import { Loader2 } from 'lucide-react'
import { type Router } from '@tanstack/react-router'

export interface AppSession {
  user: User
  role: string
  isVerified: boolean
}

interface AuthContextType {
  session: AppSession | null
  loading: boolean
  isHydrated: boolean
  logout: () => void
  refetchSession: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({
  children,
  router,
}: {
  children: ReactNode
  router: Router
}) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [isHydrated, setIsHydrated] = useState(false)

  const fetchCurrentSession = useCallback(async () => {
    // Jangan set loading true di sini agar tidak ada flicker saat refetch
    const { data, error } = await supabase.auth.getSession()
    if (error) {
      console.error('Error fetching session:', error)
      setSession(null)
    } else {
      setSession(data.session)
    }
    // Hanya set loading false dan hydrated true di fetch awal
    if (!isHydrated) {
      setLoading(false)
      setIsHydrated(true)
    }
  }, [isHydrated])

  useEffect(() => {
    fetchCurrentSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [fetchCurrentSession])

  const logout = useCallback(async () => {
    await supabase.auth.signOut()
    // Setelah signOut berhasil, onAuthStateChange akan menangani pembaruan state.
    // Kita bisa langsung navigasi ke halaman utama.
    router.navigate({ to: '/' })
  }, [router])

  const value = useMemo(() => {
    const user = session?.user
    const appSession: AppSession | null = user
      ? {
          user,
          role: user.app_metadata?.role || 'free',
          isVerified: !!user.email_confirmed_at,
        }
      : null

    return {
      session: appSession,
      loading,
      isHydrated,
      logout,
      refetchSession: fetchCurrentSession,
    }
  }, [session, loading, isHydrated, logout, fetchCurrentSession])

  if (!isHydrated) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}
