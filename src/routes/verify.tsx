import { createFileRoute, Link, useSearch } from '@tanstack/react-router'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { MailCheckIcon } from 'lucide-react'

// Menambahkan validasi search param agar kita bisa meneruskan email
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
          <CardTitle className="mt-4">Please Verify Your Email</CardTitle>
          <CardDescription>
            We've sent a verification link to{' '}
            {email ? <strong>{email}</strong> : 'your email address'}. Please
            check your inbox and click the link to activate your account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500">
            Already verified?{' '}
            <Link
              to="/login"
              className="font-semibold text-blue-600 hover:underline"
            >
              Login here
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
