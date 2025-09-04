"use client";

import { useVault } from "@/app/vault/context";
import { type Folder } from "@/app/vault/types";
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

interface RemoveFolderDialogProps {
  folder: Folder;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RemoveFolderDialog({ folder, open, onOpenChange }: RemoveFolderDialogProps) {
  const { vault, updateVault } = useVault();

  const handleRemove = () => {
    if (!vault) return;

    // 1. Move secrets from the folder to the root
    const secretsToMove = folder.secrets;
    const nextSecrets = [...vault.secrets, ...secretsToMove];
    
    // 2. Remove the folder
    const nextFolders = vault.folders.filter((f) => f.id !== folder.id);

    const updatedVault = {
      ...vault,
      secrets: nextSecrets,
      folders: nextFolders,
      metadata: { ...vault.metadata, updatedAt: new Date().toISOString() },
    };

    updateVault(updatedVault);
    onOpenChange(false);
  };
  
  const secretCount = folder.secrets.length;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove folder "{folder.name}"?</AlertDialogTitle>
          <AlertDialogDescription>
            The folder will be deleted, but its 
            <span className="font-semibold"> {secretCount} secret{secretCount === 1 ? '' : 's'}</span> will be moved to your Home (root) list.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button onClick={handleRemove}>
              Remove Folder
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
