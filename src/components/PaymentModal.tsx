import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Loader2 } from 'lucide-react'

interface PaymentModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  invoiceData: { qr_string: string; invoice_url: string } | null;
  isLoading: boolean;
}

export function PaymentModal({ isOpen, onOpenChange, invoiceData, isLoading }: PaymentModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Complete Your Upgrade</DialogTitle>
          <DialogDescription>
            Scan the QRIS code below with your favorite e-wallet or mobile banking app to complete the payment.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 text-center min-h-[200px] flex items-center justify-center">
          {isLoading && <Loader2 className="h-8 w-8 animate-spin" />}
          {invoiceData && (
            <div className="space-y-4">
              <div className="bg-gray-100 p-4 rounded-lg break-all">
                <p className="text-xs text-gray-500 mb-1">Simulated QRIS Data:</p>
                <p className="font-mono text-sm">{invoiceData.qr_string}</p>
              </div>
               <a 
                 href={invoiceData.invoice_url} 
                 target="_blank" 
                 rel="noopener noreferrer"
                 className="text-sm text-blue-600 hover:underline"
               >
                 View Mock Invoice Page
               </a>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}