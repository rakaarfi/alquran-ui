import { createFileRoute, Link } from '@tanstack/react-router'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { MailCheckIcon } from 'lucide-react'

export const Route = createFileRoute('/verify')({
  component: VerifyPage,
})

function VerifyPage() {
  return (
    <div className="flex justify-center items-center mt-20">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
            <MailCheckIcon className="h-6 w-6 text-blue-600" aria-hidden="true" />
          </div>
          <CardTitle className="mt-4">Please Verify Your Email</CardTitle>
          <CardDescription>
            We've sent a verification link to your email address. Please check your inbox and click the link to activate your account.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <p className="text-sm text-gray-500">
                Already verified? <Link to="/login" className="font-semibold text-blue-600 hover:underline">Login here</Link>
            </p>
        </CardContent>
      </Card>
    </div>
  )
}