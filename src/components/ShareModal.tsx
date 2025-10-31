import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CopyIcon, CheckIcon, LinkIcon, Loader2 } from "lucide-react"
import { toast } from "sonner"

interface ShareModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  collectionName: string;
  shareToken: string | null;
  onGenerateLink: () => void;
  onDisableLink: () => void;
  isGenerating: boolean;
  isDisabling: boolean;
}

export function ShareModal({ 
  isOpen, onOpenChange, collectionName, shareToken, onGenerateLink, onDisableLink, isGenerating, isDisabling 
}: ShareModalProps) {
  const [hasCopied, setHasCopied] = useState(false);
  
  const shareUrl = shareToken ? `${window.location.origin}/share/collections/${shareToken}` : '';

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl).then(() => {
      setHasCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setHasCopied(false), 2000);
    }, (err) => {
      toast.error("Failed to copy link.");
      console.error('Could not copy text: ', err);
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share Collection: {collectionName}</DialogTitle>
          <DialogDescription>
            {shareToken 
              ? "Anyone with this public link can view this collection." 
              : "Generate a public link to share this collection with others."
            }
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {shareToken ? (
            <div className="space-y-2">
              <Label htmlFor="share-link">Public Share Link</Label>
              <div className="flex items-center space-x-2">
                <Input id="share-link" value={shareUrl} readOnly />
                <Button size="icon" onClick={handleCopy}>
                  {hasCopied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-500">
              <LinkIcon className="mx-auto h-12 w-12" />
              <p className="mt-2">No public link has been generated yet.</p>
            </div>
          )}
        </div>
        
        <DialogFooter>
          {shareToken ? (
            <Button variant="destructive" onClick={onDisableLink} disabled={isDisabling}>
              {isDisabling && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Disable Link
            </Button>
          ) : (
            <Button onClick={onGenerateLink} disabled={isGenerating}>
              {isGenerating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Generate Public Link
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}