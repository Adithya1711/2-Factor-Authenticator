
"use client";

import { useVault } from "@/app/vault/context";
import { type Folder, type Secret } from "@/app/vault/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

interface DeleteSecretDialogProps {
  secret: Secret;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted: () => void;
}

export function DeleteSecretDialog({ secret, open, onOpenChange, onDeleted }: DeleteSecretDialogProps) {
  const { vault, updateVault } = useVault();

  const handleDelete = () => {
    if (!vault) return;
  
    // Create a mutable copy of the folders
    const nextFolders = JSON.parse(JSON.stringify(vault.folders)) as Folder[];
    
    // Try to remove from root secrets first
    const nextSecrets = vault.secrets.filter((s) => s.id !== secret.id);

    // If it wasn't in root, find and remove from folders
    if (nextSecrets.length === vault.secrets.length) {
        for (const folder of nextFolders) {
            const secretIndex = folder.secrets.findIndex(s => s.id === secret.id);
            if (secretIndex > -1) {
                folder.secrets.splice(secretIndex, 1);
                break; // Assume secret IDs are unique, so we can stop
            }
        }
    }

    const updatedVault = {
      ...vault,
      secrets: nextSecrets,
      folders: nextFolders,
      metadata: { ...vault.metadata, updatedAt: new Date().toISOString() },
    };

    updateVault(updatedVault);
    onDeleted();
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the
            secret for <span className="font-semibold">{secret.issuer}</span>.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
