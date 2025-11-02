import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { KratosFlow, UiNode } from '@/types/kratos'
import { createSettingsFlow, updateFlow } from '@/api/kratos'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'

export const Route = createFileRoute('/dashboard/settings')({
  component: SettingsPage,
})

function SettingsPage() {
  const [flow, setFlow] = useState<KratosFlow | null>(null)
  const { refetchSession } = useAuth()

  const loadFlow = () => {
    createSettingsFlow()
      .then(setFlow)
      .catch((err) => console.error("Failed to create settings flow:", err))
  }

  useEffect(() => {
    loadFlow()
  }, [])

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>, method: 'profile' | 'password') => {
    e.preventDefault()
    if (!flow) return

    const formData = new FormData(e.currentTarget)
    const body = {
      ...Object.fromEntries(formData.entries()),
      method: method,
    }

    updateFlow(flow, body)
      .then((newFlow) => {
        setFlow(newFlow);

        // --- LOGIKA PESAN SUKSES DIPERBAIKI ---
        // Cari pesan sukses di level atas dan tampilkan sebagai toast.
        const successMessage = newFlow.ui.messages?.find((msg: any) => msg.type === 'success');
        if (successMessage) {
            toast.success(successMessage.text);
        }
        
        if (method === 'profile') {
            refetchSession();
        }
        
        // Hanya reset form jika tidak ada pesan error.
        if (method === 'password' && !newFlow.ui.nodes.some((node: UiNode) => node.group === 'password' && node.messages?.length > 0)) {
            const form = e.target as HTMLFormElement;
            form.reset();
        }
      })
      .catch((err) => {
        if (err.data) {
          setFlow(err.data)
        }
      })
  }

  const findNode = (name: string) => flow?.ui.nodes.find(node => node.attributes.name === name)
  const findNodeValue = (name: string) => findNode(name)?.attributes.value
  
  // --- LOGIKA PESAN ERROR DIPERBAIKI TOTAL ---
  const getMessagesForNode = (name: string) => {
    return findNode(name)?.messages || [];
  }
  const globalErrorMessages = flow?.ui.messages?.filter(msg => msg.type === 'error') || [];


  if (!flow) {
    return <div className="text-center mt-10">Loading settings...</div>
  }

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">Account Settings</h1>
        <p className="mt-2 text-lg text-gray-600">Manage your profile and security settings.</p>
      </div>
      
      {globalErrorMessages.length > 0 && (
        <div className="bg-red-50 border border-red-200 text-red-800 text-sm p-4 rounded-md">
            {globalErrorMessages.map((msg, idx) => <p key={idx}>{msg.text}</p>)}
        </div>
      )}

      <Card>
        <form onSubmit={(e) => handleSubmit(e, 'profile')}>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>Update your personal details.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <input type="hidden" name="csrf_token" defaultValue={findNodeValue('csrf_token')} />
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                name="traits.email"
                required
                defaultValue={findNodeValue('traits.email')}
              />
               {getMessagesForNode('traits.email').map((msg, idx) => (
                <p key={idx} className="text-sm text-red-500 pt-1">{msg.text}</p>
              ))}
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit">Save Profile</Button>
          </CardFooter>
        </form>
      </Card>

      <Card>
        <form onSubmit={(e) => handleSubmit(e, 'password')}>
          <CardHeader>
            <CardTitle>Change Password</CardTitle>
            <CardDescription>Choose a new, strong password.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <input type="hidden" name="csrf_token" defaultValue={findNodeValue('csrf_token')} />
            <div className="space-y-2">
              <Label htmlFor="password">New Password</Label>
              <Input
                id="password"
                type="password"
                name="password"
                required
                autoComplete="new-password"
              />
              {/* Tampilkan pesan error spesifik untuk node 'password' */}
              {getMessagesForNode('password').map((msg, idx) => (
                <p key={idx} className="text-sm text-red-500 pt-1">{msg.text}</p>
              ))}
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit">Update Password</Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}