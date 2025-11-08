import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabaseClient'
import { Loader2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'sonner'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { useTranslation } from 'react-i18next'

export const Route = createFileRoute('/update-password')({
  component: UpdatePasswordPage,
})

function UpdatePasswordPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { session, isHydrated } = useAuth()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const initialCheckPerformed = useRef(false)

  useEffect(() => {
    if (isHydrated && !initialCheckPerformed.current) {
      if (!session) {
        toast.error(t('updatePasswordPage.invalidLink'))
        navigate({ to: '/login' })
      }
      initialCheckPerformed.current = true
    }
  }, [session, isHydrated, navigate, t])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      setError(t('updatePasswordPage.passwordMismatch'))
      return
    }
    setError(null)
    setLoading(true)

    const { error } = await supabase.auth.updateUser({ password })

    setLoading(false)
    if (error) {
      setError(error.message)
    } else {
      toast.success(t('updatePasswordPage.successToast'))
      await supabase.auth.signOut()
      navigate({ to: '/login' })
    }
  }

  if (!isHydrated) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex justify-center items-center mt-20">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{t('updatePasswordPage.title')}</CardTitle>
          <CardDescription>
            {t('updatePasswordPage.description')}
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <p className="text-sm text-red-500 bg-red-50 p-3 rounded-md">
                {error}
              </p>
            )}
            <div className="space-y-2">
              <Label htmlFor="password">
                {t('updatePasswordPage.newPassword')}
              </Label>
              <PasswordInput
                id="password"
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">
                {t('updatePasswordPage.confirmNewPassword')}
              </Label>
              <PasswordInput
                id="confirm-password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t('updatePasswordPage.button')}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
