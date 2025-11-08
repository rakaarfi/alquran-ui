import { createFileRoute, Link, useSearch } from '@tanstack/react-router'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { MailCheckIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface VerifySearch {
  email?: string
}

export const Route = createFileRoute('/verify')({
  validateSearch: (search: Record<string, unknown>): VerifySearch => {
    return {
      email: search.email as string | undefined,
    }
  },
  component: VerifyPage,
})

function VerifyPage() {
  const { t } = useTranslation()
  const { email } = useSearch({ from: '/verify' })

  return (
    <div className="flex justify-center items-center mt-20 px-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
            <MailCheckIcon
              className="h-6 w-6 text-blue-600"
              aria-hidden="true"
            />
          </div>
          <CardTitle className="mt-4">{t('verifyPage.title')}</CardTitle>
          <CardDescription>
            {email ? (
              <span
                dangerouslySetInnerHTML={{
                  __html: t('verifyPage.description', { email }),
                }}
              />
            ) : (
              t('verifyPage.noEmailDescription')
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {t('verifyPage.alreadyVerified')}{' '}
            <Link
              to="/login"
              className="font-semibold text-blue-600 hover:underline"
            >
              {t('verifyPage.loginLink')}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
