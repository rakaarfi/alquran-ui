import { useMutation } from '@tanstack/react-query'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { MailWarningIcon, Loader2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabaseClient'
import { toast } from 'sonner'
import { useTranslation } from 'react-i18next'

const resendVerificationEmail = async (email: string) => {
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: email,
  })
  if (error) {
    throw error
  }
}

export function VerificationWarning() {
  const { t } = useTranslation()
  const { session } = useAuth()

  const { mutate, isPending } = useMutation({
    mutationFn: resendVerificationEmail,
    onSuccess: () => {
      toast.success(t('verifyEmail.toast.resentSuccess'))
    },
    onError: (error) => {
      toast.error(t('verifyEmail.toast.resentError'), { description: error.message })
    },
  })

  const handleResend = () => {
    if (session?.user.email) {
      mutate(session.user.email)
    }
  }

  return (
    <div className="p-6 pt-0">
      <Alert variant="destructive" className="bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-950 dark:border-yellow-900 dark:text-yellow-200">
        <MailWarningIcon className="h-4 w-4 !text-yellow-600 dark:!text-yellow-400" />
        <AlertTitle className="font-bold">{t('verifyEmail.bannerTitle')}</AlertTitle>
        <AlertDescription className="flex items-center justify-between">
          {t('verifyEmail.bannerText')}
          <Button
            onClick={handleResend}
            disabled={isPending}
            variant="outline"
            size="sm"
            className="border-yellow-300 bg-transparent hover:bg-yellow-100 dark:border-yellow-800 dark:hover:bg-yellow-900"
          >
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {t('verifyEmail.resendButton')}
          </Button>
        </AlertDescription>
      </Alert>
    </div>
  )
}