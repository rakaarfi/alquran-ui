import { useState } from 'react'
import { createFileRoute, Navigate } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { KratosIdentity } from '@/types/kratos'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from '@/components/ui/button'
import { MoreHorizontal, SearchIcon } from 'lucide-react' // <-- IMPORT BARU
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input' // <-- IMPORT BARU
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { useTranslation } from 'react-i18next'
import { useDebounce } from '@/hooks/useDebounce' // <-- IMPORT BARU


function AdminRoute() {
    const { session } = useAuth();
    if (session?.role !== 'admin') {
        return <Navigate to="/dashboard" />;
    }
    return <AdminUsersPage />;
}

export const Route = createFileRoute('/dashboard/admin-users')({
  component: AdminRoute,
})

// --- API FUNCTION DIPERBARUI ---
// Sekarang menerima `searchTerm` dan menambahkannya ke URL jika ada.
const getUsers = (searchTerm: string): Promise<KratosIdentity[]> => {
    const url = searchTerm ? `/admin/users?email=${encodeURIComponent(searchTerm)}` : '/admin/users';
    return authenticatedFetch(url);
}

const updateUserRole = ({ userId, role }: { userId: string, role: string }): Promise<KratosIdentity> => {
  return authenticatedFetch(`/admin/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify({ role }),
  });
}

function AdminUsersPage() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<KratosIdentity | null>(null);
  const [newRole, setNewRole] = useState<'free' | 'pro' | 'admin'>('free');

  // --- STATE & DEBOUNCE BARU UNTUK PENCARIAN ---
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 300); // Tunda 300ms

  // --- useQuery DIPERBARUI ---
  // `queryKey` sekarang menyertakan `debouncedSearchTerm` agar otomatis refetch saat berubah.
  const { data: users, isLoading } = useQuery({
    queryKey: ['admin-users', debouncedSearchTerm],
    queryFn: () => getUsers(debouncedSearchTerm),
    placeholderData: (prev) => prev, // Jaga data lama tetap terlihat saat loading
  });

  const { mutate: updateRoleMutate, isPending: isUpdating } = useMutation({
    mutationFn: updateUserRole,
    onSuccess: () => {
      // Invalidate query dengan term pencarian saat ini agar daftar tetap terfilter
      queryClient.invalidateQueries({ queryKey: ['admin-users', debouncedSearchTerm] });
      toast.success(t('admin.toast.roleUpdated', { email: selectedUser?.traits.email }));
      setIsModalOpen(false);
      setSelectedUser(null);
    },
    onError: (err) => {
      toast.error(`Failed to update role: ${err.message}`);
    }
  });

  const openRoleModal = (user: KratosIdentity) => {
    setSelectedUser(user);
    const currentRole = user.traits.role || 'free';
    setNewRole(currentRole === 'admin' ? 'admin' : currentRole === 'pro' ? 'pro' : 'free');
    setIsModalOpen(true);
  }
  
  const handleRoleUpdate = () => {
    if (selectedUser) {
      updateRoleMutate({ userId: selectedUser.id, role: newRole });
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">{t('admin.users.title')}</h2>
        {/* --- INPUT PENCARIAN BARU --- */}
        <div className="relative w-full max-w-xs">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
                placeholder="Search by email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
            />
        </div>
      </div>
      <div className="border rounded-lg bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('admin.users.email')}</TableHead>
              <TableHead>{t('admin.users.role')}</TableHead>
              <TableHead>{t('admin.users.createdAt')}</TableHead>
              <TableHead className="text-right">{t('admin.users.actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && <TableRow><TableCell colSpan={4} className="text-center">{t('admin.users.loading')}</TableCell></TableRow>}
            {!isLoading && users?.length === 0 && (
                <TableRow>
                    <TableCell colSpan={4} className="text-center text-gray-500 py-8">
                        No users found for "{debouncedSearchTerm}".
                    </TableCell>
                </TableRow>
            )}
            {users?.map(user => (
              <TableRow key={user.id}>
                <TableCell>{user.traits.email}</TableCell>
                <TableCell>{user.traits.role || 'free'}</TableCell>
                <TableCell>{new Date(user.created_at).toLocaleString()}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon"><MoreHorizontal className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openRoleModal(user)}>
                        {t('admin.users.changeRole')}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        {/* ... (Konten dialog tidak berubah) ... */}
        <DialogContent>
            <DialogHeader>
            <DialogTitle>{t('admin.roleModal.title', { email: selectedUser?.traits.email })}</DialogTitle>
            </DialogHeader>
            <div className="py-4">
            <RadioGroup value={newRole} onValueChange={(value: 'free' | 'pro' | 'admin') => setNewRole(value)}>
                <div className="flex items-center space-x-2">
                <RadioGroupItem value="free" id="role-free" />
                <Label htmlFor="role-free">{t('admin.roleModal.free')}</Label>
                </div>
                <div className="flex items-center space-x-2">
                <RadioGroupItem value="pro" id="role-pro" />
                <Label htmlFor="role-pro">{t('admin.roleModal.pro')}</Label>
                </div>
                <div className="flex items-center space-x-2">
                <RadioGroupItem value="admin" id="role-admin" />
                <Label htmlFor="role-admin">{t('admin.roleModal.admin')}</Label>
                </div>
            </RadioGroup>
            </div>
            <DialogFooter>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>{t('admin.roleModal.cancel')}</Button>
            <Button onClick={handleRoleUpdate} disabled={isUpdating}>{t('admin.roleModal.save')}</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}