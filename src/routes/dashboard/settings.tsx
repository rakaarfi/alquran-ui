import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabaseClient'
import { Loader2 } from 'lucide-react'

export const Route = createFileRoute('/dashboard/settings')({
  component: SettingsPage,
})

function SettingsPage() {
  const { session, logout } = useAuth();
  const navigate = useNavigate();

  // State untuk form email
  const [newEmail, setNewEmail] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  
  // State untuk form password
  const [newPassword, setNewPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handleEmailUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEmailLoading(true);
    
    const { error } = await supabase.auth.updateUser({ email: newEmail });

    setEmailLoading(false);
    if (error) {
      toast.error("Failed to update email", { description: error.message });
    } else {
      toast.success("Confirmation email sent!", { description: `Please check both your old and new email addresses (${session?.user.email} and ${newEmail}) to confirm the change.`});
      setNewEmail('');
    }
  };

  const handlePasswordUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPasswordLoading(true);

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    
    setPasswordLoading(false);
    if (error) {
        toast.error("Failed to update password", { description: error.message });
    } else {
        toast.success("Password updated successfully!", { description: "You will be logged out for security purposes."});
        setNewPassword('');
        // Logout setelah password berhasil diubah
        setTimeout(() => {
            logout();
            navigate({ to: '/login' });
        }, 2000);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">Account Settings</h1>
        <p className="mt-2 text-lg text-gray-600">Manage your profile and security settings.</p>
      </div>
      
      <Card>
        <form onSubmit={handleEmailUpdate}>
          <CardHeader>
            <CardTitle>Change Email</CardTitle>
            <CardDescription>
              Your current email is <strong>{session?.user.email}</strong>.
              A confirmation will be sent to both your old and new email addresses.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Label htmlFor="new-email">New Email Address</Label>
            <Input
              id="new-email"
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              disabled={emailLoading}
            />
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={emailLoading}>
              {emailLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Update Email
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Card>
        <form onSubmit={handlePasswordUpdate}>
          <CardHeader>
            <CardTitle>Change Password</CardTitle>
            <CardDescription>Choose a new, strong password. You will be logged out after this action.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Label htmlFor="new-password">New Password</Label>
            <Input
              id="new-password"
              type="password"
              required
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={passwordLoading}
              minLength={6} // Supabase default min length
            />
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={passwordLoading}>
              {passwordLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Update Password
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}