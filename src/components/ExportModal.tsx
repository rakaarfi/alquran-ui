import { useState, useRef, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { DownloadIcon, EyeIcon, Loader2, InfoIcon } from "lucide-react"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { toast } from "sonner"
import { useDebounce } from '@/hooks/useDebounce'

interface ExportModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  collectionId: number;
  collectionName: string;
}

type ExportOptions = {
  custom_header: string;
  show_translation: boolean;
  translation_language: 'id' | 'en';
}

// Fungsi fetch yang disederhanakan
const fetchPdfBlob = async (collectionId: number, options: ExportOptions) => {
    const response = await fetch(`http://localhost:3000/api/v1/collections/${collectionId}/export`, {
        method: 'POST',
        credentials: 'include', // <-- INI KUNCINYA
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(options),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: "An unknown error occurred" }));
        throw new Error(errorData.message || 'Failed to generate PDF');
    }
    return response.blob();
}

export function ExportModal({ isOpen, onOpenChange, collectionId, collectionName }: ExportModalProps) {
  const [options, setOptions] = useState<ExportOptions>({
    custom_header: '',
    show_translation: true,
    translation_language: 'id',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const debouncedOptions = useDebounce(options, 700); // Tambahkan debounce sedikit lebih lama

  const generateAndHandlePdf = async (currentOpts: ExportOptions, action: 'preview' | 'download') => {
    setIsLoading(true);
    setPdfBlob(null); // Reset blob saat memulai
    try {
        const blob = await fetchPdfBlob(collectionId, currentOpts);
        setPdfBlob(blob);

        if (objectUrlRef.current) {
            URL.revokeObjectURL(objectUrlRef.current);
        }

        const newUrl = URL.createObjectURL(blob);
        objectUrlRef.current = newUrl;

        if (action === 'preview') {
            window.open(newUrl, '_blank');
        } else if (action === 'download') {
            const link = document.createElement('a');
            link.href = newUrl;
            const safeFilename = collectionName.replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'collection';
            link.setAttribute('download', `${safeFilename}.pdf`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            // Tidak perlu revoke di sini karena mungkin user ingin klik preview lagi
        }
    } catch (error: any) {
        toast.error("PDF Generation Failed", { description: error.message });
        setPdfBlob(null);
    } finally {
        setIsLoading(false);
    }
  }

  // Auto-update preview dinonaktifkan untuk UX yang lebih baik
  // Pengguna sekarang harus mengklik tombol "Preview" secara eksplisit.
  useEffect(() => {
    // Cleanup URL saat modal ditutup
    return () => {
        if (objectUrlRef.current) {
            URL.revokeObjectURL(objectUrlRef.current);
        }
    }
  }, []);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Export Collection: {collectionName}</DialogTitle>
          <DialogDescription>
            Configure your export options below.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="header">Custom Header (Optional)</Label>
            <Input 
              id="header" 
              placeholder="e.g., 'Ujian Tahsin Kelas A'" 
              value={options.custom_header}
              onChange={e => setOptions(prev => ({ ...prev, custom_header: e.target.value }))}
            />
          </div>
          <div className="flex items-center justify-between p-3 rounded-lg border bg-background">
            <Label htmlFor="translation-toggle" className="flex items-center gap-2">
              <InfoIcon className="h-4 w-4 text-muted-foreground"/> Include Translation
            </Label>
            <Switch 
              id="translation-toggle" 
              checked={options.show_translation}
              onCheckedChange={checked => setOptions(prev => ({ ...prev, show_translation: checked }))}
            />
          </div>
          {options.show_translation && (
              <div className="p-4 rounded-lg border bg-background space-y-3">
                  <Label>Translation Language</Label>
                  <RadioGroup 
                      value={options.translation_language}
                      onValueChange={(value: 'id' | 'en') => setOptions(prev => ({...prev, translation_language: value}))}
                  >
                      <div className="flex items-center space-x-2">
                          <RadioGroupItem value="id" id="lang-id" />
                          <Label htmlFor="lang-id">Indonesia</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                          <RadioGroupItem value="en" id="lang-en" />
                          <Label htmlFor="lang-en">English</Label>
                      </div>
                  </RadioGroup>
              </div>
          )}
        </div>
        
        <DialogFooter className="mt-auto pt-4 border-t">
            <Button variant="outline" onClick={() => generateAndHandlePdf(options, 'preview')} disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                <EyeIcon className="mr-2 h-4 w-4" />
                Preview
            </Button>
            <Button onClick={() => generateAndHandlePdf(options, 'download')} disabled={isLoading}>
                 {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                 <DownloadIcon className="mr-2 h-4 w-4" />
                Download PDF
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}