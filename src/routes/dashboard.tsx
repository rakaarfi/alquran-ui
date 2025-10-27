import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAuth } from '@/context/AuthContext'
import kratos from '@/lib/kratos'

// 'beforeLoad' adalah cara Tanstack Router untuk melindungi rute.
// Ini berjalan SEBELUM komponen di-render.
export const Route = createFileRoute('/dashboard')({
  beforeLoad: async () => {
    try {
      // Coba dapatkan sesi. Jika berhasil, lanjutkan.
      await kratos.toSession();
    } catch (error) {
      // Jika gagal (melempar error), berarti tidak ada sesi.
      // Lempar 'redirect' untuk mengarahkan pengguna ke halaman login.
      console.warn('Dashboard access denied:', error?.response?.data || error.message || error);
      throw redirect({ to: '/login' });
    }
  },
  component: Dashboard, // Pastikan komponen benar-benak terhubung di sini
})

// Ini adalah komponen React yang akan di-render JIKA beforeLoad berhasil
function Dashboard() {
  const { session, loading } = useAuth()
  
  if (loading || !session) {
    return <div>Loading session...</div>
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-4">
        Welcome,{' '}
        <span className="font-semibold">
          {session.identity.traits.email}
        </span>
        !
      </p>
      
      <h2 className="text-lg font-semibold mt-6 mb-2">Session Details:</h2>
      <pre className="p-4 bg-gray-100 rounded-md overflow-x-auto text-sm">
        {JSON.stringify(session, null, 2)}
      </pre>
    </div>
  )
}