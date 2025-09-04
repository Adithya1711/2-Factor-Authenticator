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

interface DeleteFolderDialogProps {
  folder: Folder;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteFolderDialog({ folder, open, onOpenChange }: DeleteFolderDialogProps) {
  const { vault, updateVault } = useVault();

  const handleDelete = () => {
    if (!vault) return;

    const nextFolders = vault.folders.filter((f) => f.id !== folder.id);

    const updatedVault = {
      ...vault,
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
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the
            folder <span className="font-semibold">{folder.name}</span> and all 
            <span className="font-semibold"> {secretCount} secret{secretCount === 1 ? '' : 's'}</span> inside it.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button variant="destructive" onClick={handleDelete}>
              Delete Folder & Secrets
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
