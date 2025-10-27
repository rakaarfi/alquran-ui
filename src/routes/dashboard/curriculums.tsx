import { createFileRoute, Outlet } from '@tanstack/react-router'

// File ini sekarang bertindak sebagai layout untuk semua rute di bawah /curriculums.
// Tugasnya hanya menyediakan <Outlet /> agar child routes (index, new, $curriculumId) bisa dirender.
export const Route = createFileRoute('/dashboard/curriculums')({
  component: () => <Outlet />,
})
