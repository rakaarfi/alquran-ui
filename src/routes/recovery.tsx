import { createFileRoute, Link } from '@tanstack/react-router'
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
import { supabase } from '@/lib/supabaseClient'
import { Loader2, MailCheckIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import Turnstile from 'react-turnstile'
import { env } from '@/config/env'

export const Route = createFileRoute('/recovery')({
  component: RecoveryPage,
})

function RecoveryPage() {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${env.app.url}/update-password`,
      captchaToken: captchaToken || undefined,
    })

    setLoading(false)
    if (error) {
      setError(error.message)
      setCaptchaToken(null) // Reset captcha on error
    } else {
      setSuccess(true)
    }
  }

  if (success) {
    return (
      <div className="flex justify-center items-center mt-20">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <MailCheckIcon
                className="h-6 w-6 text-green-600"
                aria-hidden="true"
              />
            </div>
            <CardTitle className="mt-4">
              {t('recoveryPage.successTitle')}
            </CardTitle>
            <CardDescription
              dangerouslySetInnerHTML={{
                __html: t('recoveryPage.successDescription', { email }),
              }}
            />
          </CardHeader>
          <CardFooter>
            <Button asChild className="w-full" variant="outline">
              <Link to="/login">{t('common.backToLogin')}</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex justify-center items-center mt-20">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{t('recoveryPage.formTitle')}</CardTitle>
          <CardDescription>{t('recoveryPage.formDescription')}</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <p className="text-sm text-red-500 bg-red-50 p-3 rounded-md">
                {error}
              </p>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">{t('common.email')}</Label>
              <Input
                id="email"
                type="email"
                name="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>
            <div className="flex justify-center">
              <Turnstile
                sitekey={env.turnstile.siteKey}
                onVerify={(token: string) => setCaptchaToken(token)}
                onExpire={() => setCaptchaToken(null)}
                key={error ? captchaToken : 'ok'}
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button
              type="submit"
              className="w-full"
              disabled={loading || !captchaToken}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t('recoveryPage.sendLink')}
            </Button>
            <Button asChild variant="link" className="w-full">
              <Link to="/login">{t('common.backToLogin')}</Link>
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
