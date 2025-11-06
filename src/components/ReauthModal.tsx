import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'

interface ReauthModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
  actionDescription: string
}

export function ReauthModal({
  isOpen,
  onOpenChange,
  onSuccess,
  actionDescription,
}: ReauthModalProps) {
  const { session } = useAuth()
  const [currentPassword, setCurrentPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Reset state saat modal dibuka/ditutup
  useEffect(() => {
    if (!isOpen) {
      setTimeout(() => {
        setCurrentPassword('')
        setError(null)
        setLoading(false)
      }, 200)
    }
  }, [isOpen])

  const handleConfirm = async () => {
    if (!session?.user.email) {
      toast.error('User email not found. Please log in again.')
      return
    }

    setError(null)
    setLoading(true)

    // Validasi password saat ini dengan mencoba login
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: session.user.email,
      password: currentPassword,
    })

    setLoading(false)

    if (signInError) {
      setError('The password you entered is incorrect. Please try again.')
    } else {
      toast.success('Password confirmed.')
      onSuccess() // Jalankan aksi utama (update email/password)
      onOpenChange(false) // Tutup modal
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm Your Identity</DialogTitle>
          <DialogDescription>
            For your security, please enter your current password to confirm you
            want to {actionDescription}.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          {error && (
            <p className="text-sm text-red-500 bg-red-50 p-3 rounded-md">
              {error}
            </p>
          )}
          <div className="space-y-2">
            <Label htmlFor="current-password">Current Password</Label>
            <Input
              id="current-password"
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              disabled={loading}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={loading || !currentPassword}
          >
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirm
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
