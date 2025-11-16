import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { LearningUnit } from '@/types/api'
import { authenticatedFetch } from '@/api/client'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface SaveToNewCollectionModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  stagedVerses: LearningUnit[]
  onSuccess: () => void
}

type NewCollectionPayload = { name: string; description?: string }
type NewCollectionResponse = { id: number }
type BatchAddResponse = {
  added_count: number
  total_sent: number
  message: string
}

const createCollection = (
  payload: NewCollectionPayload,
): Promise<NewCollectionResponse> => {
  return authenticatedFetch('/collections', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

const batchAddVersesToCollection = ({
  collectionId,
  verse_ids,
}: {
  collectionId: number
  verse_ids: number[]
}): Promise<BatchAddResponse> => {
  return authenticatedFetch(`/collections/${collectionId}/verses/batch`, {
    method: 'POST',
    body: JSON.stringify({ verse_ids }),
  })
}

export function SaveToNewCollectionModal({
  isOpen,
  onOpenChange,
  stagedVerses,
  onSuccess,
}: SaveToNewCollectionModalProps) {
  const queryClient = useQueryClient()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  const batchAddMutation = useMutation({
    mutationFn: batchAddVersesToCollection,
    onSuccess: (data, variables) => {
      toast.success(
        `Collection "${name}" created with ${data.added_count} verse(s)!`,
      )
      queryClient.invalidateQueries({ queryKey: ['collections'] })
      queryClient.invalidateQueries({
        queryKey: ['collection', variables.collectionId.toString()],
      })
      setName('')
      setDescription('')
      onSuccess()
      onOpenChange(false)
    },
    onError: (err) => {
      toast.error(`Step 2/2: Failed to add verses: ${err.message}`)
    },
  })

  const createCollectionMutation = useMutation({
    mutationFn: createCollection,
    onSuccess: (data) => {
      toast.info('Step 1/2: Collection created, now adding verses...')
      const verse_ids = stagedVerses.map((v) => v.verse_id)
      batchAddMutation.mutate({ collectionId: data.id, verse_ids })
    },
    onError: (err) => {
      toast.error(`Step 1/2: Failed to create collection: ${err.message}`)
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      toast.error('Collection name cannot be empty.')
      return
    }
    createCollectionMutation.mutate({ name: name.trim(), description })
  }

  const isLoading =
    createCollectionMutation.isPending || batchAddMutation.isPending

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Save to a New Collection</DialogTitle>
          <DialogDescription>
            A new collection will be created with the {stagedVerses.length}{' '}
            verse(s) from your staging area.
          </DialogDescription>
        </DialogHeader>
        <form id="new-collection-modal-form" onSubmit={handleSubmit}>
          <div className="py-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="collection-name">Collection Name</Label>
              <Input
                id="collection-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={isLoading}
                placeholder="Enter collection name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="collection-description">
                Description (Optional)
              </Label>
              <Textarea
                id="collection-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isLoading}
                placeholder="Enter description"
                rows={3}
              />
            </div>
          </div>
        </form>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="new-collection-modal-form"
            disabled={isLoading || !name.trim()}
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create and Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
