import { createFileRoute, Outlet, Navigate } from '@tanstack/react-router'
import { useAuth } from '@/context/AuthContext'

// Layout untuk semua rute di bawah /curriculums dengan verification guard
export const Route = createFileRoute('/_auth/dashboard/curriculums')({
  component: CurriculumsLayout,
})

function CurriculumsLayout() {
  const { session, isHydrated } = useAuth()
  
  // Wait for auth to hydrate before checking verification
  if (!isHydrated) {
    return null // or loading spinner
  }
  
  // Block access if user is not verified
  if (session && !session.isVerified) {
    return <Navigate to="/dashboard" replace />
  }
  
  return <Outlet />
}
