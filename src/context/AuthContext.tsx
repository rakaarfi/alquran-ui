import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react'
import { Session } from '@/types/kratos'
import { toSession, createLogoutFlow } from '@/api/kratos'

// Tipe baru untuk data sesi yang lebih bersih
export interface AppSession {
  email: string
  role: 'free' | 'pro' | string // string sebagai fallback
}

interface AuthContextType {
  session: AppSession | null
  loading: boolean
  logout: () => Promise<void>
  refetchSession: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Helper untuk memproses data dari /me
const processSessionData = (data: any): AppSession => {
  return {
    email: data.email || 'Unknown Email',
    role: data.role || 'free',
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AppSession | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchSession = () => {
    setLoading(true)
    // Kita gunakan endpoint /me dari backend kita, bukan /sessions/whoami dari Kratos
    // karena /me sudah memiliki logika fallback untuk role.
    fetch('http://localhost:3000/api/v1/me', { credentials: 'include' })
      .then((res) => {
        if (!res.ok) throw new Error('Not authenticated')
        return res.json()
      })
      .then((data) => setSession(processSessionData(data)))
      .catch(() => setSession(null))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchSession()
  }, [])

  const logout = async () => {
    setLoading(true)
    try {
      const { logout_url } = await createLogoutFlow()
      // Bersihkan sesi lokal sebelum redirect untuk UX yang lebih cepat
      setSession(null)
      window.location.href = logout_url
    } catch (error) {
      console.error('Logout failed', error)
      setLoading(false)
    }
  }

  const value = { session, loading, logout, refetchSession: fetchSession }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
