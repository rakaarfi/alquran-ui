import { createFileRoute, Navigate } from '@tanstack/react-router'
import { useAuth } from '@/context/AuthContext'

function AdminGuard() {
  const { session } = useAuth()
  // Jika user bukan admin, redirect ke dashboard
  if (session?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }
  // Jika admin, tampilkan halaman (saat ini kosong)
  return (
    <div>
      <h1 className="text-2xl font-bold">Admin: User Management</h1>
      <p className="mt-4">
        This feature will be re-implemented in a future phase.
      </p>
    </div>
  )
}

export const Route = createFileRoute('/dashboard/admin-users')({
  component: AdminGuard,
})
