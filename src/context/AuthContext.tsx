import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Session } from '@ory/kratos-client';
import kratos from '@/lib/kratos';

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
    kratos
      .toSession()
      .then(({ data }) => {
        setSession(data);
      })
      .catch((error) => {
        // Handle specific network/axios errors gracefully
        console.warn('Session fetch failed:', error?.response?.data || error.message || error);
        setSession(null);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSession();
  }, []);

  const logout = async () => {
    setLoading(true);
    try {
      const { data } = await kratos.createBrowserLogoutFlow();
      // Lakukan redirect di level browser untuk memastikan semua state di-reset
      window.location.href = data.logout_url;
    } catch (error) {
      console.error('Logout failed:', error?.response?.data || error.message || error);
      // Even if logout flow fails, clear local session and redirect to home
      setSession(null);
      window.location.href = '/';
    } finally {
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