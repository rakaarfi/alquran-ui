import { useState } from 'react'
import { createFileRoute, Navigate, Outlet } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { KratosIdentity } from '@/types/kratos'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from '@/components/ui/button'
import { MoreHorizontal } from 'lucide-react'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'

function AdminRoute() {
    const { session } = useAuth();

    if (session?.role !== 'admin') {
        // Jika bukan admin, redirect.
        return <Navigate to="/dashboard" />;
    }
    
    // Jika admin, render halaman sebenarnya.
    return <AdminUsersPage />;
}

export const Route = createFileRoute('/dashboard/admin-users')({
  // Tidak ada lagi `beforeLoad`
  component: AdminRoute,
})

// ... (sisa kode komponen AdminUsersPage tidak berubah)
const getUsers = (): Promise<KratosIdentity[]> => authenticatedFetch('/admin/users');
const updateUserRole = ({ userId, role }: { userId: string, role: string }): Promise<KratosIdentity> => {
  return authenticatedFetch(`/admin/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify({ role }),
  });
}
function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<KratosIdentity | null>(null);
  const [newRole, setNewRole] = useState<'free' | 'pro' | 'admin'>('free');
  const { data: users, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: getUsers,
  });
  const { mutate: updateRoleMutate, isPending: isUpdating } = useMutation({
    mutationFn: updateUserRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success(`Role for ${selectedUser?.traits.email} updated successfully!`);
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
      <h2 className="text-xl font-semibold mb-4">User Management</h2>
      <div className="border rounded-lg bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Created At</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && <TableRow><TableCell colSpan={4} className="text-center">Loading users...</TableCell></TableRow>}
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
                        Change Role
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Role for {selectedUser?.traits.email}</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <RadioGroup value={newRole} onValueChange={(value: 'free' | 'pro' | 'admin') => setNewRole(value)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="free" id="role-free" />
                <Label htmlFor="role-free">Free</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="pro" id="role-pro" />
                <Label htmlFor="role-pro">Pro</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="admin" id="role-admin" />
                <Label htmlFor="role-admin">Admin</Label>
              </div>
            </RadioGroup>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button onClick={handleRoleUpdate} disabled={isUpdating}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}