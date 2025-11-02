import { Toaster as SonnerToaster } from "sonner";
import { CheckCircle2, XCircle, Info, AlertTriangle, Loader2 } from 'lucide-react';

type ToasterProps = React.ComponentProps<typeof SonnerToaster>;

export function Toaster(props: ToasterProps) {
  return (
    <SonnerToaster
      position="bottom-right"
      toastOptions={{
        style: {
          background: '#1f2937', // gray-800
          color: 'white',
          border: '1px solid #374151', // gray-700
        },
      }}
      // --- PERUBAHAN UTAMA: 'icons' dipindahkan ke sini ---
      icons={{
        success: <CheckCircle2 className="text-green-500" />,
        error: <XCircle className="text-red-500" />,
        info: <Info className="text-blue-500" />,
        warning: <AlertTriangle className="text-yellow-500" />,
        loading: <Loader2 className="animate-spin" />,
      }}
      {...props}
    />
  );
}

export default Toaster;