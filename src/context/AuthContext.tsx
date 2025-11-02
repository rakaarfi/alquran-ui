import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { createLogoutFlow } from '@/api/kratos';

export interface AppSession {
  email: string;
  role: 'free' | 'pro' | 'admin' | string;
}

interface AuthContextType {
  session: AppSession | null;
  loading: boolean;
  isHydrated: boolean;
  logout: () => Promise<void>;
  refetchSession: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const processSessionData = (data: any): AppSession => ({
  email: data.email || "Unknown Email",
  role: data.role || "free",
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AppSession | null>(null);
  const [loading, setLoading] = useState(false); // Changed: start as false for SSR consistency
  const [isHydrated, setIsHydrated] = useState(false);

  const fetchSession = () => {
    setLoading(true);
    fetch('http://localhost:3000/api/v1/me', { credentials: 'include' })
      .then(res => {
        if (!res.ok) throw new Error('Not authenticated');
        return res.json();
      })
      .then(data => setSession(processSessionData(data)))
      .catch(() => setSession(null))
      .finally(() => setLoading(false));
  };

  // First useEffect: Mark as hydrated
  useEffect(() => {
    setIsHydrated(true);
  }, []);

  // Second useEffect: Fetch session only after hydration
  useEffect(() => {
    if (isHydrated) {
      fetchSession();
    }
  }, [isHydrated]);

  const logout = async () => {
    try {
      const { logout_url } = await createLogoutFlow();
      setSession(null);
      window.location.href = logout_url;
    } catch (error) {
      console.error('Logout failed', error);
      setSession(null);
      window.location.reload();
    }
  };
  
  const value = { session, loading, isHydrated, logout, refetchSession: fetchSession };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}