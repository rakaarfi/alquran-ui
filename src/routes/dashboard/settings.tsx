import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabaseClient'
import { Loader2 } from 'lucide-react'
import { ReauthModal } from '@/components/ReauthModal'
import { PasswordInput } from '@/components/ui/PasswordInput'

export const Route = createFileRoute('/dashboard/settings')({
  component: SettingsPage,
})

function SettingsPage() {
  const { session, logout, refetchSession } = useAuth()

  const [newEmail, setNewEmail] = useState('')
  const [emailLoading, setEmailLoading] = useState(false)

  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)

  const [isReauthModalForEmailOpen, setIsReauthModalForEmailOpen] =
    useState(false)
  const [isReauthModalForPasswordOpen, setIsReauthModalForPasswordOpen] =
    useState(false)

  // Cek apakah pengguna login via provider OAuth (seperti Google)
  const isOAuthUser = session?.user.app_metadata.provider === 'google'

  const performEmailUpdate = async () => {
    setEmailLoading(true)
    const { error } = await supabase.auth.updateUser({ email: newEmail })
    setEmailLoading(false)
    if (error) {
      toast.error('Failed to update email', { description: error.message })
    } else {
      toast.success('Confirmation email sent!', {
        description: `Please check your inbox to confirm the change.`,
      })
      setNewEmail('')
      refetchSession()
    }
  }

  const handleEmailUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isOAuthUser) return // Tambahan keamanan
    if (!newEmail || newEmail === session?.user.email) {
      toast.info('Please enter a new, different email address.')
      return
    }
    setIsReauthModalForEmailOpen(true)
  }

  const performPasswordUpdate = async () => {
    setPasswordLoading(true)
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    setPasswordLoading(false)
    if (error) {
      toast.error('Failed to update password', { description: error.message })
    } else {
      toast.success('Password updated successfully!', {
        description: 'You will be logged out for security.',
      })
      setNewPassword('')
      setConfirmNewPassword('')
      setTimeout(() => {
        logout()
      }, 2000)
    }
  }

  const handlePasswordUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (newPassword.length < 6) {
      toast.error('Password is too short', {
        description: 'Password must be at least 6 characters long.',
      })
      return
    }
    if (newPassword !== confirmNewPassword) {
      toast.error('Passwords do not match.')
      return
    }
    setIsReauthModalForPasswordOpen(true)
  }

  return (
    <>
      <div className="space-y-8 max-w-3xl mx-auto">
        <div>
          <h1 className="text-3xl font-bold">Account Settings</h1>
          <p className="mt-2 text-lg text-gray-600">
            Manage your profile and security settings.
          </p>
        </div>

        <Card>
          <form onSubmit={handleEmailUpdate}>
            <CardHeader>
              <CardTitle>Change Email</CardTitle>
              {isOAuthUser ? (
                <CardDescription className="text-sm text-yellow-800 bg-yellow-50 p-3 rounded-md border border-yellow-200">
                  Your email is managed by your Google account. To change it,
                  please update it within your Google settings.
                </CardDescription>
              ) : (
                <CardDescription>
                  Your current email is <strong>{session?.user.email}</strong>.
                </CardDescription>
              )}
            </CardHeader>
            <CardContent className="space-y-2">
              <Label htmlFor="new-email">New Email Address</Label>
              <Input
                id="new-email"
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                disabled={emailLoading || isOAuthUser} // Nonaktifkan jika pengguna OAuth
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={emailLoading || isOAuthUser}>
                {emailLoading && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Update Email
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* Form Ubah Password tidak perlu dinonaktifkan. Pengguna Google bisa membuat password. */}
        <Card>
          <form onSubmit={handlePasswordUpdate}>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>
                {isOAuthUser
                  ? 'You are currently logged in with Google. Setting a password will allow you to log in with email and password as well.'
                  : 'Choose a new, strong password. You will be logged out after this action.'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="new-password">New Password</Label>
                <PasswordInput
                  id="new-password"
                  required
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={passwordLoading}
                  minLength={6}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-new-password">
                  Confirm New Password
                </Label>
                <PasswordInput
                  id="confirm-new-password"
                  required
                  autoComplete="new-password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  disabled={passwordLoading}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={passwordLoading}>
                {passwordLoading && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {isOAuthUser ? 'Set Password' : 'Update Password'}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>

      <ReauthModal
        isOpen={isReauthModalForEmailOpen}
        onOpenChange={setIsReauthModalForEmailOpen}
        onSuccess={performEmailUpdate}
        actionDescription="changing your email address"
      />

      <ReauthModal
        isOpen={isReauthModalForPasswordOpen}
        onOpenChange={setIsReauthModalForPasswordOpen}
        onSuccess={performPasswordUpdate}
        actionDescription={
          isOAuthUser ? 'setting a password' : 'changing your password'
        }
      />
    </>
  )
}
