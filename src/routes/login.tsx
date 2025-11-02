import { createFileRoute, useNavigate, useSearch, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { KratosFlow, UiNode } from '@/types/kratos'
import { createLoginFlow, updateFlow } from '@/api/kratos'
import { useAuth } from '@/context/AuthContext'

export const Route = createFileRoute('/login')({
  component: Login,
})

function Login() {
  const navigate = useNavigate()
  const [flow, setFlow] = useState<KratosFlow | null>(null)
  const search = useSearch({ from: '/login' }) as { message?: string }
  const { session, refetchSession } = useAuth()

  useEffect(() => {
    if (session) {
      navigate({ to: "/dashboard", replace: true });
      return;
    }
    // Jika tidak ada sesi, baru buat login flow
    createLoginFlow().then(setFlow).catch(console.error);
  }, [navigate, session])

  if (!flow) {
    return <div className="text-center mt-10">Loading...</div>
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const body = Object.fromEntries(new FormData(e.currentTarget).entries())
    updateFlow(flow, body)
      .then(async () => {
        await refetchSession() 
        navigate({ to: '/dashboard' })
      })
      .catch((err) => {
        if (err.data) {
          setFlow(err.data)
        }
      })
  }
  
  const findNode = (name: string) => flow.ui.nodes.find(node => node.attributes.name === name);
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
              <p className="text-sm text-green-600 bg-green-50 p-3 rounded-md">{search.message}</p>
          )}
          {globalMessages.length > 0 && (
            <div className="text-sm text-red-500 bg-red-50 p-3 rounded-md space-y-1">
              {globalMessages.map((msg, index) => <p key={index}>{msg}</p>)}
            </div>
          )}
          <input type="hidden" name="csrf_token" defaultValue={findNode('csrf_token')?.attributes.value} />
          <input type="hidden" name="method" value="password" />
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
          <div className="flex flex-col gap-4 pt-2">
              <button type="submit" form="login-form" className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                Login
              </button>
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-500">
                  Don't have an account?{' '}
                  <Link to="/register" className="font-semibold text-blue-600 hover:underline">Register</Link>
                </p>
                <Link to="/recovery" className="text-sm font-semibold text-blue-600 hover:underline">Forgot password?</Link>
              </div>
          </div>
        </form>
      </div>
    </div>
  )
}