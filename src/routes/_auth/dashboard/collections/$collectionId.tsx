import { createFileRoute, Outlet } from '@tanstack/react-router'

// This component acts as a layout for all routes under a specific collection ID.
// It simply provides an <Outlet /> for child routes (e.g., the detail page) to be rendered into.
export const Route = createFileRoute('/_auth/dashboard/collections/$collectionId')({
  component: () => <Outlet />,
})