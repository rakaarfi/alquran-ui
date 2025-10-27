import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Session } from '@/types/kratos';
import { toSession, createLogoutFlow } from '@/api/kratos';

interface AuthContextType {
  session: Session | null;
  loading: boolean;
  logout: () => Promise<void>;
  refetchSession: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSession = () => {
    setLoading(true);
    toSession()
      .then(data => setSession(data))
      .catch(() => setSession(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSession();
  }, []);

  const logout = async () => {
    setLoading(true);
    try {
      const { logout_url } = await createLogoutFlow();
      window.location.href = logout_url;
    } catch (error) {
      console.error('Logout failed', error);
      setLoading(false);
    }
  };
  
  const value = { session, loading, logout, refetchSession: fetchSession };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}