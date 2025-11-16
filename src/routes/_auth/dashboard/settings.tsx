import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabaseClient'
import { Loader2 } from 'lucide-react'
import { ReauthModal } from '@/components/ReauthModal'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { useTranslation } from 'react-i18next'

export const Route = createFileRoute('/_auth/dashboard/settings')({
  component: SettingsPage,
})

function SettingsPage() {
  const { t } = useTranslation();
  const { session, logout, refetchSession } = useAuth();

  const [newEmail, setNewEmail] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [isReauthModalForEmailOpen, setIsReauthModalForEmailOpen] = useState(false);
  const [isReauthModalForPasswordOpen, setIsReauthModalForPasswordOpen] = useState(false);
  
  const isOAuthUser = session?.user?.app_metadata && 
                      session.user.app_metadata.provider === 'google';

  const performEmailUpdate = async () => {
    setEmailLoading(true);
    const { error } = await supabase.auth.updateUser({ email: newEmail });
    setEmailLoading(false);
    if (error) {
      toast.error(t('settings.email.toast_error'), { description: error.message });
    } else {
      toast.success(t('settings.email.toast_success'), { description: t('settings.email.toast_success_desc')});
      setNewEmail('');
      refetchSession();
    }
  };

  const handleEmailUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isOAuthUser) return;
    if (!newEmail || newEmail === session?.user.email) {
        toast.info(t('settings.email.toast_info'));
        return;
    }
    setIsReauthModalForEmailOpen(true);
  };
  
  const performPasswordUpdate = async () => {
    setPasswordLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setPasswordLoading(false);
    if (error) {
        toast.error(t('settings.password.toast_error'), { description: error.message });
    } else {
        toast.success(t('settings.password.toast_success'), { description: t('settings.password.toast_success_desc')});
        setNewPassword('');
        setConfirmNewPassword('');
        setTimeout(() => {
            logout();
        }, 2000);
    }
  };

  const handlePasswordUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newPassword.length < 6) {
        toast.error(t('settings.password.toast_error_short'), { description: t('settings.password.toast_error_short_desc') });
        return;
    }
    if (newPassword !== confirmNewPassword) {
        toast.error(t('settings.password.toast_error_mismatch'));
        return;
    }
    setIsReauthModalForPasswordOpen(true);
  };

  return (
    <>
      <div className="space-y-8 max-w-3xl mx-auto">
        <div>
          <h1 className="text-3xl font-bold">{t('settings.title')}</h1>
          <p className="mt-2 text-lg text-muted-foreground">{t('settings.description')}</p>
        </div>
        
        <Card>
          <form onSubmit={handleEmailUpdate}>
            <CardHeader>
              <CardTitle>{t('settings.email.title')}</CardTitle>
              {isOAuthUser ? (
                <CardDescription className="text-sm text-yellow-800 bg-yellow-50 p-3 rounded-md border border-yellow-200">
                  {t('settings.email.description_oauth')}
                </CardDescription>
              ) : (
                <CardDescription>
                  {t('settings.email.description')} <strong>{session?.user.email}</strong>.
                </CardDescription>
              )}
            </CardHeader>
            <CardContent className="space-y-2">
              <Label htmlFor="new-email">{t('settings.email.label')}</Label>
              <Input
                id="new-email"
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                disabled={emailLoading || isOAuthUser}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={emailLoading || isOAuthUser}>
                {emailLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('settings.email.button')}
              </Button>
            </CardFooter>
          </form>
        </Card>

        <Card>
          <form onSubmit={handlePasswordUpdate}>
            <CardHeader>
              <CardTitle>{t('settings.password.title')}</CardTitle>
              <CardDescription>
                {isOAuthUser 
                  ? t('settings.password.description_oauth')
                  : t('settings.password.description')
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="new-password">{t('settings.password.label')}</Label>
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
                <Label htmlFor="confirm-new-password">{t('settings.password.label_confirm')}</Label>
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
                {passwordLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isOAuthUser ? t('settings.password.button_oauth') : t('settings.password.button')}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>

      <ReauthModal 
        isOpen={isReauthModalForEmailOpen}
        onOpenChange={setIsReauthModalForEmailOpen}
        onSuccess={performEmailUpdate}
        actionDescription={t('reauthModal.action.changing_email')}
      />

      <ReauthModal 
        isOpen={isReauthModalForPasswordOpen}
        onOpenChange={setIsReauthModalForPasswordOpen}
        onSuccess={performPasswordUpdate}
        actionDescription={t(isOAuthUser ? 'reauthModal.action.setting_password' : 'reauthModal.action.changing_password')}
      />
    </>
  )
}
