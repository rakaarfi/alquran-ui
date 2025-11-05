import { createContext, useContext, useState, useEffect, ReactNode, useMemo, useCallback } from 'react';
import { createLogoutFlow } from '@/api/kratos';
import { Loader2 } from 'lucide-react';
import { KratosIdentity, Session as KratosSession } from '@/types/kratos';

export interface AppSession {
  email: string;
  role: 'free' | 'pro' | 'admin' | string;
  isVerified: boolean;
}

interface AuthContextType {
  session: AppSession | null;
  identity: KratosIdentity | null;
  loading: boolean;
  isHydrated: boolean;
  logout: () => void;
  refetchSession: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sessionData, setSessionData] = useState<KratosSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [isHydrated, setIsHydrated] = useState(false);

  const fetchSession = useCallback(() => {
    setLoading(true);
    fetch('http://localhost:4433/sessions/whoami', { credentials: 'include' })
      .then(res => res.ok ? res.json() : Promise.reject('Not authenticated'))
      .then(data => data.active ? setSessionData(data) : setSessionData(null))
      .catch(() => setSessionData(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchSession();
    const hydrationTimer = setTimeout(() => setIsHydrated(true), 10); // Sedikit delay untuk memastikan render awal
    return () => clearTimeout(hydrationTimer);
  }, [fetchSession]);

  const logout = useCallback(() => {
    createLogoutFlow().then(({ logout_url }) => {
      setSessionData(null);
      window.location.href = logout_url;
    }).catch(err => {
      console.error('Logout failed', err);
      setSessionData(null);
      window.location.reload();
    });
  }, []);
  
  const value = useMemo(() => {
    const identity = sessionData?.identity ?? null;
    const isVerified = identity?.verifiable_addresses?.some(a => a.verified) ?? false;
    const session: AppSession | null = identity ? {
      email: identity.traits.email || "Unknown Email",
      role: identity.traits.role || "free",
      isVerified: isVerified,
    } : null;
    return { session, identity, loading, isHydrated, logout, refetchSession: fetchSession };
  }, [sessionData, loading, isHydrated, logout, fetchSession]);
  
  if (!isHydrated) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}