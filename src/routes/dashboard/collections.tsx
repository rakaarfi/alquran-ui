import { createFileRoute, Outlet } from '@tanstack/react-router'

// This component acts as a layout for all routes under /collections.
// It simply provides an <Outlet /> for child routes (index, new, $collectionId) to be rendered into.
export const Route = createFileRoute('/dashboard/collections')({
  component: () => <Outlet />,
})