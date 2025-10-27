import { createFileRoute, useNavigate, useSearch, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { UiNode, UiNodeInputAttributes, LoginFlow } from '@ory/kratos-client'
import kratos from '@/lib/kratos'
import { useAuth } from '@/context/AuthContext'

export const Route = createFileRoute('/login')({
  component: Login,
})

function Login() {
  const navigate = useNavigate()
  const [flow, setFlow] = useState<LoginFlow | null>(null)
  const search = useSearch({ from: '/login' }) as { message?: string }
  const { refetchSession } = useAuth()

  useEffect(() => {
    kratos
      .createBrowserLoginFlow()
      .then(({ data }) => setFlow(data))
      .catch((err) => {
        if (err.response?.status === 400 && err.response?.data?.error?.reason?.includes('already logged in')) {
          navigate({ to: '/dashboard', replace: true })
        } else {
          console.error('Login flow error:', err?.response?.data || err.message || err)
        }
      })
  }, [navigate])

  if (!flow) {
    return <div className="text-center mt-10">Loading...</div>
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    const body = Object.fromEntries(formData.entries())

    kratos
      .updateLoginFlow({
        flow: flow.id,
        updateLoginFlowBody: body as any,
      })
      .then(async () => {
        await refetchSession() 
        navigate({ to: '/dashboard' })
      })
      .catch((err) => {
        if (err.response?.data) {
          setFlow(err.response.data)
        }
      })
  }
  
  const findNode = (name: string) => {
    return flow.ui.nodes.find(
      (node: UiNode) => (node.attributes as UiNodeInputAttributes).name === name,
    )
  }

  // Ekstrak pesan error global
  const globalMessages = flow.ui.messages?.map(msg => msg.text) || [];

  return (
    <div className="flex justify-center items-center mt-20">
      <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-md">
        <div className="mb-6">
          <h2 className="text-2xl font-bold">Login</h2>
          <p className="text-gray-600">Enter your credentials to access your account.</p>
        </div>
        <form id="login-form" onSubmit={handleSubmit} className="space-y-4">
          {search.message && (
              <p className="text-sm text-green-600 bg-green-50 p-3 rounded-md">
                  {search.message}
              </p>
          )}
          {/* Tampilkan pesan error global di atas */}
          {globalMessages.length > 0 && (
            <div className="text-sm text-red-500 bg-red-50 p-3 rounded-md space-y-1">
              {globalMessages.map((msg, index) => <p key={index}>{msg}</p>)}
            </div>
          )}
          <input
            type="hidden"
            name="csrf_token"
            defaultValue={(findNode('csrf_token')?.attributes as any)?.value}
          />
          <input
            type="hidden"
            name="method"
            value="password"
          />
          <div className="space-y-2">
            <label htmlFor="identifier" className="block text-sm font-medium text-gray-700">Email</label>
            <input
              id="identifier"
              type="email"
              name="identifier"
              required
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              required
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="flex flex-col gap-4">
            <button type="submit" form="login-form" className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                Login
            </button>
             <p className="text-sm text-center text-gray-500">
                Don't have an account?{' '}
                <Link to="/register" className="font-semibold text-blue-600 hover:underline">
                    Register
                </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}