import { useState, useEffect, useMemo } from 'react'
import { createFileRoute, Navigate } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { authenticatedFetch } from '@/api/client'
import type { SupabaseUser } from '@/types/api'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { MoreHorizontal } from 'lucide-react'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { useTranslation } from 'react-i18next'

// API Functions
const getUsers = (): Promise<SupabaseUser[]> =>
  authenticatedFetch('/admin/users')
const updateUserRole = ({
  userId,
  role,
}: {
  userId: string
  role: string
}): Promise<SupabaseUser> => {
  return authenticatedFetch(`/admin/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify({ role }),
  })
}

function AdminUsersPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<SupabaseUser | null>(null)
  const [newRole, setNewRole] = useState<'free' | 'pro' | 'admin'>('free')
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm)

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchTerm])

  const { data: allUsers, isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: getUsers,
  })

  // Filter users based on search term
  const users = useMemo(() => {
    if (!allUsers || !debouncedSearchTerm) {
      return allUsers
    }
    return allUsers.filter(user => 
      user.email?.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
    )
  }, [allUsers, debouncedSearchTerm])

  const { mutate: updateRoleMutate, isPending: isUpdating } = useMutation({
    mutationFn: updateUserRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      toast.success(
        t('admin.toast.roleUpdated', { email: selectedUser?.email }),
      )
      setIsModalOpen(false)
      setSelectedUser(null)
    },
    onError: (err) => {
      toast.error(`Failed to update role: ${err.message}`)
    },
  })

  const openRoleModal = (user: SupabaseUser) => {
    setSelectedUser(user)
    setNewRole(user.app_metadata.role || 'free')
    setIsModalOpen(true)
  }

  const handleRoleUpdate = () => {
    if (selectedUser) {
      updateRoleMutate({ userId: selectedUser.id, role: newRole })
    }
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">{t('admin.users.title')}</h2>
      <div className="mb-4">
        <Input
          placeholder={t('admin.users.searchPlaceholder')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
      </div>
      <div className="border rounded-lg bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('admin.users.email')}</TableHead>
              <TableHead>{t('admin.users.role')}</TableHead>
              <TableHead>{t('admin.users.createdAt')}</TableHead>
              <TableHead className="text-right">
                {t('admin.users.actions')}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={4} className="text-center">
                  {t('admin.users.loading')}
                </TableCell>
              </TableRow>
            )}
            {!isLoading && (!users || users.length === 0) ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  {t('admin.users.noResults', { term: debouncedSearchTerm })}
                </TableCell>
              </TableRow>
            ) : (
              users?.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.app_metadata.role || 'free'}</TableCell>
                  <TableCell>
                    {new Date(user.created_at).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openRoleModal(user)}>
                          {t('admin.users.changeRole')}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t('admin.roleModal.title', { email: selectedUser?.email })}
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <RadioGroup
              value={newRole}
              onValueChange={(value: 'free' | 'pro' | 'admin') =>
                setNewRole(value)
              }
            >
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
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              {t('admin.roleModal.cancel')}
            </Button>
            <Button onClick={handleRoleUpdate} disabled={isUpdating}>
              {t('admin.roleModal.save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function AdminGuard() {
  const { session } = useAuth()
  if (session?.role !== 'admin') {
    return <Navigate to="/dashboard" replace />
  }
  return <AdminUsersPage />
}

export const Route = createFileRoute('/_auth/dashboard/admin-users')({
  component: AdminGuard,
})
