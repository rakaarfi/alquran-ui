import { createFileRoute, Outlet } from '@tanstack/react-router'

// File ini sekarang bertindak sebagai layout untuk semua rute di bawah /$curriculumId.
// Contohnya: halaman index (detail) dan halaman /levels/new.
export const Route = createFileRoute('/_auth/dashboard/curriculums/$curriculumId')({
  component: () => <Outlet />,
})