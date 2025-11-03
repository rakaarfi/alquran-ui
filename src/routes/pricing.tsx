import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { CheckIcon } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext'

export const Route = createFileRoute('/pricing')({
  component: PricingPage,
})

function PricingPage() {
  const { session } = useAuth();
  const navigate = useNavigate();

  const handleUpgradeClick = () => {
    if (!session) {
      // Jika belum login, arahkan ke halaman registrasi
      navigate({ to: '/register' });
    } else if (session.role === 'free') {
      // Jika sudah login sebagai 'free', panggil backend untuk membuat invoice
      // Untuk saat ini, kita hanya akan console.log
      console.log('User is logged in as free. Initiating upgrade process...');
      // TODO: Panggil API `POST /api/v1/payments/create-invoice` di sini.
      toast.info("Payment feature is coming soon!");
    }
  };

  // Fitur untuk setiap paket
  const freeFeatures = ["3 Collections", "15 Verses per Collection", "Unlimited Curriculums"];
  const proFeatures = ["Unlimited Collections", "Unlimited Verses", "Unlimited Curriculums", "PDF Export", "Public Sharing Links", "Advanced Search (soon)"];

  return (
    <div className="container mx-auto max-w-4xl py-12 px-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Pricing Plans</h1>
        <p className="mt-4 text-xl text-gray-600">Choose the plan that's right for your teaching needs.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Kartu Paket Free */}
        <Card className="border-gray-300">
          <CardHeader>
            <CardTitle className="text-2xl">Free</CardTitle>
            <CardDescription>Perfect for getting started and exploring the core features.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-4xl font-bold">Rp 0</p>
            <ul className="space-y-2">
              {freeFeatures.map(feature => (
                <li key={feature} className="flex items-center gap-2">
                  <CheckIcon className="h-5 w-5 text-green-500" />
                  <span className="text-gray-700">{feature}</span>
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            <Button variant="outline" className="w-full" disabled>
              Your Current Plan
            </Button>
          </CardFooter>
        </Card>

        {/* Kartu Paket Pro */}
        <Card className="border-2 border-primary shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl">Pro</CardTitle>
            <CardDescription>Unlock all features and supercharge your teaching workflow.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <p className="text-4xl font-bold">Rp 50.000 <span className="text-lg font-normal text-gray-500">/ month</span></p>
            <ul className="space-y-2">
              {proFeatures.map(feature => (
                <li key={feature} className="flex items-center gap-2">
                  <CheckIcon className="h-5 w-5 text-primary" />
                  <span className="text-gray-700">{feature}</span>
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            {session?.role === 'pro' ? (
                <Button variant="outline" className="w-full" disabled>
                    Your Current Plan
                </Button>
            ) : (
                <Button className="w-full" onClick={handleUpgradeClick}>
                    Upgrade to Pro
                </Button>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}