import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { authenticatedFetch } from '@/api/client'
import { useAuth } from '@/context/AuthContext'
import { Loader2 } from 'lucide-react'
import type { KratosIdentity, Session } from '@/types/kratos'

export const Route = createFileRoute('/dashboard/verify-code')({
  component: VerifyCodePage,
})

const submitVerificationCode = ({ code }: { code: string }): Promise<KratosIdentity> => {
  return authenticatedFetch('/auth/verify-code', {
    method: 'POST',
    body: JSON.stringify({ code }),
  });
};

function VerifyCodePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { refetchSession } = useAuth();

  const { mutate, isPending, error } = useMutation({
    mutationFn: submitVerificationCode,
    onSuccess: (updatedIdentity) => {
      toast.success("Verification successful!", {
        description: "Your account is now fully active.",
      });
      
      // PERBAIKAN UTAMA: Update data sesi secara manual
      queryClient.setQueryData(['session'], (oldData: Session | undefined) => {
        if (!oldData) return undefined;
        return { ...oldData, identity: updatedIdentity };
      });

      // Panggil refetch sebagai fallback untuk sinkronisasi penuh
      refetchSession(); 

      navigate({ to: '/dashboard' });
    },
  });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const code = formData.get('code') as string;
    if (code) {
      mutate({ code });
    }
  }
  
  // Cek error dengan lebih aman
  let errorMessage: string | null = null;
  if (error) {
    try {
      const errorData = JSON.parse(error.message);
      errorMessage = errorData.error || "An unknown error occurred";
    } catch (e) {
      errorMessage = "An unknown error occurred";
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <CardHeader>
            <CardTitle>Enter Verification Code</CardTitle>
            <CardDescription>Enter the code sent to your email to verify your account.</CardDescription>
        </CardHeader>
        <form id="code-form" onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
                {errorMessage && (
                    <div className="text-sm text-red-500 bg-red-50 p-3 rounded-md">
                        <p>{errorMessage}</p>
                    </div>
                )}
                <div className="space-y-2">
                    <Label htmlFor="code">Verification Code</Label>
                    <Input id="code" name="code" required disabled={isPending} />
                </div>
            </CardContent>
            <CardFooter>
                <Button type="submit" form="code-form" className="w-full" disabled={isPending}>
                    {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isPending ? "Verifying..." : "Verify Account"}
                </Button>
            </CardFooter>
        </form>
      </Card>
    </div>
  )
}