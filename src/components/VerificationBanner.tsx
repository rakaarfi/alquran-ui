import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { MailWarningIcon, Loader2, Edit3 } from 'lucide-react'; // Changed from EditIcon to Edit3
import { toast } from 'sonner';
import { Link, useNavigate } from '@tanstack/react-router';
import { authenticatedFetch } from '@/api/client';

export function VerificationBanner() {
  const { session, isHydrated } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  if (!isHydrated || !session || session.isVerified) {
    return null;
  }

  const handleResend = async () => {
    setIsLoading(true);
    try {
      await authenticatedFetch('/auth/send-verification', { method: 'POST' });
      toast.success("Verification code sent!", {
        description: `A new code has been sent to ${session.email}.`,
      });
    } catch (error: any) {
      toast.error("Failed to send code", { description: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEnterCode = () => {
    navigate({ to: '/dashboard/verify-code' });
  };

  return (
    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
      <div className="flex">
        <div className="flex-shrink-0">
          <MailWarningIcon className="h-5 w-5 text-yellow-500" aria-hidden="true" />
        </div>
        <div className="ml-3 flex-1">
          <p className="text-sm text-yellow-800">Your email address is not verified.</p>
          <div className="mt-2 text-sm flex items-center gap-4">
            <Button variant="link" className="p-0 h-auto font-medium text-yellow-900 hover:text-yellow-800" onClick={handleResend} disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Send new code
            </Button>
            {/* --- TOMBOL BARU --- */}
            <Button variant="outline" size="sm" onClick={handleEnterCode}>
                <Edit3 className="mr-2 h-4 w-4" />
                Enter Code
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}