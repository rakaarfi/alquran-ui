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
import { useNavigate } from '@tanstack/react-router'

export interface AppSession {
  user: Partial<User> & { email: string } // User bisa parsial untuk sesi sementara
  role: string
  isVerified: boolean
  isPlaceholder: boolean // Flag untuk menandai sesi sementara
}

interface AuthContextType {
  session: AppSession | null
  loading: boolean
  isHydrated: boolean
  logout: () => void
  refetchSession: () => void
  setUnverifiedSession: (email: string) => void
}

const UNVERIFIED_EMAIL_KEY = 'unverified_email'
const EXPIRATION_TIME_MS = 60 * 60 * 1000 // 1 hour in milliseconds

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [isHydrated, setIsHydrated] = useState(false)
  const navigate = useNavigate()

  // Load unverified email from localStorage on mount with expiration check
  useEffect(() => {
    const storedData = localStorage.getItem(UNVERIFIED_EMAIL_KEY)
    if (storedData) {
      try {
        const { email, timestamp } = JSON.parse(storedData)
        const ageInMs = Date.now() - timestamp

        if (ageInMs < EXPIRATION_TIME_MS) {
          // Session still valid
          setUnverifiedEmail(email)
        } else {
          // Session expired, clean up
          localStorage.removeItem(UNVERIFIED_EMAIL_KEY)
        }
      } catch (error) {
        // Invalid JSON, clean up
        localStorage.removeItem(UNVERIFIED_EMAIL_KEY)
      }
    }
  }, [])

  const fetchCurrentSession = useCallback(async () => {
    const { data, error } = await supabase.auth.getSession()
    if (error) {
      console.error('Error fetching session:', error)
      setSession(null)
    } else {
      setSession(data.session)
      // Jika kita mendapatkan sesi asli, hapus sesi sementara dari state dan localStorage
      if (data.session) {
        setUnverifiedEmail(null)
        localStorage.removeItem(UNVERIFIED_EMAIL_KEY)
      }
    }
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
      // Jika ada sesi baru (misalnya setelah login/verifikasi), hapus email sementara
      if (session) {
        setUnverifiedEmail(null)
        localStorage.removeItem(UNVERIFIED_EMAIL_KEY)
      }
    })
    return () => subscription.unsubscribe()
  }, [fetchCurrentSession])

  const logout = useCallback(async () => {
    setUnverifiedEmail(null)
    localStorage.removeItem(UNVERIFIED_EMAIL_KEY) // Hapus dari localStorage saat logout
    navigate({ to: '/app', replace: true })
    await supabase.auth.signOut()
  }, [navigate])

  const setUnverifiedSession = (email: string) => {
    setUnverifiedEmail(email)
    const data = {
      email,
      timestamp: Date.now(),
    }
    localStorage.setItem(UNVERIFIED_EMAIL_KEY, JSON.stringify(data))
  }

  const value = useMemo(() => {
    let appSession: AppSession | null = null

    if (session?.user) {
      appSession = {
        user: session.user,
        role: session.user.app_metadata?.role || 'free',
        isVerified: !!session.user.email_confirmed_at,
        isPlaceholder: false,
      }
    } else if (unverifiedEmail) {
      // Buat sesi sementara jika tidak ada sesi asli
      appSession = {
        user: { email: unverifiedEmail },
        role: 'free',
        isVerified: false,
        isPlaceholder: true,
      }
    }

    return {
      session: appSession,
      loading,
      isHydrated,
      logout,
      refetchSession: fetchCurrentSession,
      setUnverifiedSession,
    }
  }, [
    session,
    unverifiedEmail,
    loading,
    isHydrated,
    logout,
    fetchCurrentSession,
  ])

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
