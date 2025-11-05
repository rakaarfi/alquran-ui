import { createFileRoute, useNavigate, useSearch } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { KratosFlow } from '@/types/kratos'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

// API call untuk mendapatkan recovery flow yang sudah ada
const getRecoveryFlow = (flowId: string): Promise<KratosFlow> => {
    return fetch(`http://localhost:4433/self-service/recovery/flows?id=${flowId}`, {
        credentials: 'include',
        headers: { 'Accept': 'application/json' }
    }).then(res => {
        if (!res.ok) throw new Error('Failed to fetch recovery flow');
        return res.json();
    });
};

// API call untuk men-submit form dengan kode
const submitRecoveryCode = (actionUrl: string, body: object): Promise<any> => {
    return fetch(actionUrl, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(body),
    }).then(async res => {
        if (!res.ok) {
            const errorData = await res.json();
            throw { status: res.status, data: errorData };
        }
        // Jika sukses, Kratos akan redirect, jadi response body mungkin tidak penting
        return res.json().catch(() => null);
    });
}

// Tipe untuk parameter URL `?flow=...`
interface VerifyCodeSearch {
    flow: string;
}

export const Route = createFileRoute('/verify-code')({
  // Validasi bahwa parameter `flow` ada di URL
  validateSearch: (search: Record<string, unknown>): VerifyCodeSearch => {
    if (search.flow && typeof search.flow === 'string') {
      return { flow: search.flow }
    }
    // Jika tidak ada, fallback ke string kosong (akan ditangani di komponen)
    return { flow: '' };
  },
  component: VerifyCodePage,
})

function VerifyCodePage() {
  const navigate = useNavigate();
  const { flow: flowId } = useSearch({ from: '/verify-code' });
  const [flow, setFlow] = useState<KratosFlow | null>(null);

  useEffect(() => {
    if (flowId) {
      getRecoveryFlow(flowId)
        .then(setFlow)
        .catch(err => {
          console.error(err);
          toast.error("Invalid or expired verification session.");
          navigate({ to: '/dashboard' });
        });
    } else {
        toast.error("Verification flow ID is missing.");
        navigate({ to: '/dashboard' });
    }
  }, [flowId, navigate]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!flow) return;

    const formData = new FormData(e.currentTarget);
    const code = formData.get('code') as string;
    const csrfToken = flow.ui.nodes.find(n => n.attributes.name === 'csrf_token')?.attributes.value;

    const body = {
        method: 'code',
        code: code,
        csrf_token: csrfToken,
    };
    
    submitRecoveryCode(flow.ui.action, body)
      .then((response) => {
        // Setelah submit kode berhasil, Kratos akan mengupdate state flow
        // ke 'pass-through', yang berarti siap untuk tahap berikutnya (update password).
        // Kita redirect ke halaman settings dengan flow yang sama.
        navigate({ to: '/settings', search: { flow: flow.id } });
      })
      .catch((err) => {
        if (err.data) {
          setFlow(err.data); // Perbarui flow untuk menampilkan pesan error
        }
      });
  }
  
  const globalMessages = flow?.ui.messages?.map(msg => msg.text) || [];
  
  if (!flow) {
    return <div className="text-center mt-20">Loading...</div>;
  }

  return (
    <div className="flex justify-center items-center mt-20">
      <Card className="w-full max-w-md">
        <CardHeader>
            <CardTitle>Enter Verification Code</CardTitle>
            <CardDescription>A code has been sent to your email address. Please enter it below.</CardDescription>
        </CardHeader>
        <form id="code-form" onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
                {globalMessages.length > 0 && (
                    <div className="text-sm text-red-500 bg-red-50 p-3 rounded-md space-y-1">
                    {globalMessages.map((msg, index) => <p key={index}>{msg}</p>)}
                    </div>
                )}
                <div className="space-y-2">
                    <Label htmlFor="code">Verification Code</Label>
                    <Input 
                    id="code" 
                    name="code"
                    required 
                    />
                </div>
            </CardContent>
            <CardFooter>
                <Button type="submit" form="code-form" className="w-full">
                    Submit Code
                </Button>
            </CardFooter>
        </form>
      </Card>
    </div>
  )
}