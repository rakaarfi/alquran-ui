import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { DownloadIcon, EyeIcon } from "lucide-react"

interface ExportModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  collectionName: string;
}

export function ExportModal({ isOpen, onOpenChange, collectionName }: ExportModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Export Collection: {collectionName}</DialogTitle>
          <DialogDescription>
            Configure your export options and preview the document before downloading.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-grow grid grid-cols-3 gap-6 overflow-hidden">
          {/* Panel Opsi */}
          <div className="col-span-1 flex flex-col gap-6 p-4 border-r bg-gray-50 rounded-lg">
            <div className="space-y-2">
              <Label htmlFor="header">Custom Header</Label>
              <Input id="header" placeholder="e.g., 'Ujian Tahsin Kelas A'" />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="translation-toggle">Include Translation</Label>
              <Switch id="translation-toggle" defaultChecked />
            </div>
            {/* Opsi lainnya akan ditambahkan di sini */}
          </div>

          {/* Area Pratinjau */}
          <div className="col-span-2 bg-gray-200 rounded-lg overflow-y-auto">
            <div className="p-8 text-center text-gray-500">
                Preview will appear here.
            </div>
          </div>
        </div>
        
        <DialogFooter className="mt-auto pt-4 border-t">
            <Button variant="outline"><EyeIcon className="mr-2 h-4 w-4" /> Update Preview</Button>
            <Button><DownloadIcon className="mr-2 h-4 w-4" /> Download PDF</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}