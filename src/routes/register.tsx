import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabaseClient'
import { Loader2 } from 'lucide-react'
import { PasswordInput } from '@/components/ui/PasswordInput'
import GoogleIcon from '@/components/ui/GoogleIcon'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'
import Turnstile from 'react-turnstile'
import { env } from '@/config/env'

export const Route = createFileRoute('/register')({
  component: RegisterPage,
})

function RegisterPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { session, setUnverifiedSession } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)

  const getAuthRedirect = () => {
    const params = new URLSearchParams(window.location.search)
    return params.get('redirect') || '/dashboard'
  }

  useEffect(() => {
    if (session && !session.isPlaceholder) {
      navigate({ to: getAuthRedirect(), replace: true })
    }
  }, [session, navigate])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (password !== confirmPassword) {
      setError(t('registerPage.passwordMismatch'))
      return
    }

    setError(null)
    setLoading(true)

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        captchaToken: captchaToken || undefined,
      },
    })

    setLoading(false)
    if (error) {
      setError(error.message)
      // Reset captcha dengan mengubah key, ini cara yang lebih andal
      setCaptchaToken(null)
    } else {
      // 1. Set sesi sementara
      setUnverifiedSession(email)
      // 2. Arahkan ke dashboard
      navigate({ to: getAuthRedirect() })
    }
  }

  const handleGoogleLogin = async () => {
    setGoogleLoading(true)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}${getAuthRedirect()}`
      }
    })
    if (error) {
      toast.error(t('registerPage.toast.googleFailed'), {
        description: error.message,
      })
      setGoogleLoading(false)
    }
  }

  return (
    <div className="flex justify-center items-center mt-20 px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{t('registerPage.title')}</CardTitle>
          <CardDescription>{t('registerPage.description')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            variant="outline"
            className="w-full"
            onClick={handleGoogleLogin}
            disabled={googleLoading || loading}
          >
            {googleLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <GoogleIcon className="mr-2 h-4 w-4" />
            )}
            {t('common.continueWithGoogle')}
          </Button>
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">
                {t('common.orContinueWith')}
              </span>
            </div>
          </div>
          {error && (
            <p className="text-sm text-red-500 bg-red-50 p-3 rounded-md">
              {error}
            </p>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">{t('common.email')}</Label>
              <Input
                id="email"
                type="email"
                name="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading || googleLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">{t('common.password')}</Label>
              <PasswordInput
                id="password"
                name="password"
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading || googleLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">
                {t('common.confirmPassword')}
              </Label>
              <PasswordInput
                id="confirm-password"
                name="confirm-password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading || googleLoading}
              />
            </div>

            <p className="px-8 text-center text-sm text-muted-foreground">
              By clicking register, you agree to our{' '}
              <Link to="/terms" target="_blank" className="underline underline-offset-4 hover:text-primary">Terms & Privacy Policy</Link>.
            </p>
            <div className="flex justify-center">
              <Turnstile
                sitekey={env.turnstile.siteKey}
                onVerify={(token: string) => setCaptchaToken(token)}
                onExpire={() => setCaptchaToken(null)}
                // Menambahkan key untuk me-reset widget saat error
                key={error ? captchaToken : 'ok'}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={loading || googleLoading || !captchaToken}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading
                ? t('registerPage.registering')
                : t('registerPage.registerWithEmail')}
            </Button>
          </form>
        </CardContent>
        <CardFooter>
          <p className="text-sm text-center text-muted-foreground w-full">
            {t('registerPage.hasAccount')}{' '}
            <Link
              to="/login"
              className="font-semibold text-blue-600 hover:underline"
            >
              {t('registerPage.loginLink')}
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
