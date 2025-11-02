import { createFileRoute, useNavigate, useSearch } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { KratosFlow } from '@/types/kratos'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'

// API call untuk mendapatkan flow yang sudah ada (bukan membuat yang baru)
const getRecoveryFlow = (flowId: string): Promise<KratosFlow> => {
    // Gunakan fetch biasa dengan credentials, karena URL Kratos akan lengkap
    return fetch(`http://localhost:4433/self-service/recovery/flows?id=${flowId}`, {
        credentials: 'include',
        headers: {
            'Accept': 'application/json',
        }
    }).then(res => {
        if (!res.ok) throw new Error('Failed to fetch recovery flow');
        return res.json();
    });
};

// API call untuk mengirimkan form update password
const submitRecoveryFlow = (actionUrl: string, body: object): Promise<any> => {
    return fetch(actionUrl, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        },
        body: JSON.stringify(body),
    }).then(async res => {
        if (!res.ok) {
            const errorData = await res.json();
            throw { status: res.status, data: errorData };
        }
        return res.json();
    });
}

// Definisikan tipe data untuk parameter URL (flow & token)
interface RecoverySearch {
    flow: string;
}

export const Route = createFileRoute('/settings')({
  // Validasi parameter URL. Jika `flow` tidak ada, ini tidak akan cocok.
  validateSearch: (search: Record<string, unknown>): RecoverySearch => {
    if (search.flow && typeof search.flow === 'string') {
      return { flow: search.flow }
    }
    // Jika tidak ada `flow`, lempar error atau redirect, tapi untuk sekarang kita asumsikan ada.
    // Dalam implementasi nyata, kita akan menangani kasus di mana user mengunjungi /settings tanpa flow.
    return { flow: '' };
  },
  component: SettingsPage,
})

function SettingsPage() {
  const navigate = useNavigate();
  // Ambil `flow` dari parameter URL menggunakan hook dari Tanstack Router
  const { flow: flowId } = useSearch({ from: '/settings' });
  const [flow, setFlow] = useState<KratosFlow | null>(null);

  useEffect(() => {
    if (flowId) {
      getRecoveryFlow(flowId)
        .then(setFlow)
        .catch(err => {
          console.error(err);
          toast.error("Invalid or expired recovery link.");
          navigate({ to: '/login' });
        });
    } else {
        // Logika untuk nanti: jika tidak ada flowId, mungkin ini halaman pengaturan biasa
        console.log("Navigated to settings without a recovery flow.");
    }
  }, [flowId, navigate]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!flow) return;

    const body = Object.fromEntries(new FormData(e.currentTarget).entries());
    
    submitRecoveryFlow(flow.ui.action, body)
      .then(() => {
        toast.success("Your password has been successfully updated!");
        // Arahkan ke halaman login dengan pesan sukses
        navigate({ to: '/login', search: { message: "Password updated. Please log in with your new password." }});
      })
      .catch((err) => {
        if (err.data) {
          setFlow(err.data); // Perbarui flow untuk menampilkan pesan error
        }
      });
  }

  const findNode = (name: string) => flow?.ui.nodes.find(node => node.attributes.name === name);
  const globalMessages = flow?.ui.messages?.map(msg => msg.text) || [];
  
  if (!flow || !flowId) {
    return <div className="text-center mt-20">Loading settings...</div>;
  }

  return (
    <div className="flex justify-center items-center mt-20">
      <Card className="w-full max-w-md">
        <CardHeader>
            <CardTitle>Reset Your Password</CardTitle>
            <CardDescription>Enter a new password for your account.</CardDescription>
        </CardHeader>
        <form id="settings-form" onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
                {globalMessages.length > 0 && (
                    <div className="text-sm text-red-500 bg-red-50 p-3 rounded-md space-y-1">
                    {globalMessages.map((msg, index) => <p key={index}>{msg}</p>)}
                    </div>
                )}
                <input type="hidden" name="csrf_token" defaultValue={findNode('csrf_token')?.attributes.value} />
                <input type="hidden" name="method" value="link" />
                <input type="hidden" name="flow" defaultValue={flowId} />
                
                <div className="space-y-2">
                    <Label htmlFor="password">New Password</Label>
                    <Input 
                    id="password" 
                    type="password" 
                    name="password" 
                    required 
                    />
                </div>
            </CardContent>
            <CardFooter>
                <Button type="submit" form="settings-form" className="w-full">
                    Save New Password
                </Button>
            </CardFooter>
        </form>
      </Card>
    </div>
  )
}