import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { KratosFlow } from '@/types/kratos'
import { createRecoveryFlow, updateFlow } from '@/api/kratos'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MailCheckIcon } from 'lucide-react'

export const Route = createFileRoute('/recovery')({
  component: RecoveryPage,
})

function RecoveryPage() {
  const navigate = useNavigate()
  const [flow, setFlow] = useState<KratosFlow | null>(null)
  
  // State `sent_email` menunjukkan bahwa Kratos berhasil mengirim email pemulihan.
  const isSuccess = flow?.state === 'sent_email';

  useEffect(() => {
    // Saat komponen dimuat, panggil Kratos untuk membuat alur pemulihan
    createRecoveryFlow()
      .then(setFlow)
      .catch((err) => {
        console.error(err)
        // Jika terjadi error, mungkin user sudah login, arahkan ke dashboard
        navigate({ to: '/dashboard' })
      })
  }, [navigate])

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!flow) return

    const body = Object.fromEntries(new FormData(e.currentTarget).entries())
    
    updateFlow(flow, body)
      .then(setFlow) // Kratos akan merespons dengan flow yang diperbarui (sukses atau error)
      .catch((err) => {
        if (err.data) {
          setFlow(err.data)
        }
      })
  }
  
  const findNode = (name: string) => flow?.ui.nodes.find(node => node.attributes.name === name);
  const globalMessages = flow?.ui.messages?.map(msg => msg.text) || [];

  if (!flow) {
    return <div className="text-center mt-20">Loading recovery flow...</div>
  }

  // Jika email berhasil dikirim, tampilkan halaman sukses
  if (isSuccess) {
    return (
        <div className="flex justify-center items-center mt-20">
            <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                        <MailCheckIcon className="h-6 w-6 text-green-600" aria-hidden="true" />
                    </div>
                    <CardTitle className="mt-4">Check your email</CardTitle>
                    <CardDescription>
                        {globalMessages[0] || "An email with a recovery link has been sent to your email address. Please check your inbox and follow the instructions."}
                    </CardDescription>
                </CardHeader>
                <CardFooter>
                    <Button asChild className="w-full" variant="outline">
                        <Link to="/login">Back to Login</Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>
    )
  }

  // Jika belum, tampilkan form untuk memasukkan email
  return (
    <div className="flex justify-center items-center mt-20">
      <Card className="w-full max-w-md">
        <CardHeader>
            <CardTitle>Forgot Password</CardTitle>
            <CardDescription>Enter your email address and we will send you a link to reset your password.</CardDescription>
        </CardHeader>
        <form id="recovery-form" onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
            {globalMessages.length > 0 && (
                <div className="text-sm text-red-500 bg-red-50 p-3 rounded-md space-y-1">
                {globalMessages.map((msg, index) => <p key={index}>{msg}</p>)}
                </div>
            )}
            <input type="hidden" name="csrf_token" defaultValue={findNode('csrf_token')?.attributes.value} />
            <input type="hidden" name="method" value="link" />
            <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input 
                id="email" 
                type="email" 
                name="email" 
                required 
                />
            </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
                <Button type="submit" form="recovery-form" className="w-full">
                    Send Recovery Link
                </Button>
                <Button asChild variant="link" className="w-full">
                    <Link to="/login">Back to Login</Link>
                </Button>
            </CardFooter>
        </form>
      </Card>
    </div>
  )
}