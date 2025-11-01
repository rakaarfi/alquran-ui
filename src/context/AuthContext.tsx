import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

export interface AppSession {
  email: string;
  role: 'free' | 'pro' | 'admin' | string;
}

interface AuthContextType {
  session: AppSession | null;
  loading: boolean;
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
  const [loading, setLoading] = useState(true); // Mulai dengan loading = true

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

  useEffect(() => {
    fetchSession();
  }, []);

  const logout = async () => {
    setLoading(true);
    try {
      // Kita tidak perlu menunggu createLogoutFlow, langsung redirect saja
      // untuk pengalaman pengguna yang lebih cepat.
      setSession(null);
      window.location.href = 'http://localhost:4433/self-service/logout/browser';
    } catch (error) {
      console.error('Logout failed', error);
      setLoading(false);
    }
  };
  
  const value = { session, loading, logout, refetchSession: fetchSession };

  // --- PERUBAHAN UTAMA ---
  // Jika masih melakukan pengecekan sesi awal, tampilkan loading screen.
  // Ini mencegah sisa aplikasi dirender sebelum kita tahu status login pengguna.
  if (loading) {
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
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}