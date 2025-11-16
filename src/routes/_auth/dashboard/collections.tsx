import { createFileRoute, Outlet, Navigate } from '@tanstack/react-router'
import { useAuth } from '@/context/AuthContext'

// Layout for all routes under /collections with verification guard
export const Route = createFileRoute('/_auth/dashboard/collections')({
  component: CollectionsLayout,
})

function CollectionsLayout() {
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