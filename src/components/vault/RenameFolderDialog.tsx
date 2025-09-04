
"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useVault } from "@/app/vault/context";
import type { Folder } from "@/app/vault/types";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, AlertCircle } from "lucide-react";

interface RenameFolderDialogProps {
  folder: Folder;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RenameFolderDialog({ folder, open, onOpenChange }: RenameFolderDialogProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [conflictingFolder, setConflictingFolder] = useState<Folder | null>(null);
  const { vault, updateVault } = useVault();

  // Define the schema. The refine check will handle validation.
  const formSchema = z.object({
    name: z.string()
      .min(1, "Folder name is required.")
      // Can't be the same as the current folder's name
      .refine(name => name.trim().toLowerCase() !== folder.name.toLowerCase(), {
        message: "Please enter a new name."
      }),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: folder.name,
    },
    mode: "onChange"
  });
  
  // Watch for changes in the name field to check for duplicates
  const watchedName = form.watch("name");
  useEffect(() => {
    if (!vault) return;
    const trimmedName = watchedName.trim().toLowerCase();
    const conflict = vault.folders.find(
      (f) => f.id !== folder.id && f.name.toLowerCase() === trimmedName
    );
    setConflictingFolder(conflict || null);
  }, [watchedName, vault, folder.id]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      setTimeout(() => {
        form.reset({ name: folder.name });
        setConflictingFolder(null);
      }, 200);
    } else {
        form.reset({ name: folder.name });
    }
  }, [open, folder.name, form]);


  function onSubmit(values: z.infer<typeof formSchema>) {
    if (!vault) return;
    setIsLoading(true);

    const trimmedName = values.name.trim();

    // If there is a conflicting folder, we merge.
    if (conflictingFolder) {
      handleMerge(conflictingFolder);
    } else {
      handleRename(trimmedName);
    }
    
    setIsLoading(false);
    onOpenChange(false);
  }
  
  const handleRename = (newName: string) => {
    if (!vault) return;
    const updatedFolders = vault.folders.map(f => 
        f.id === folder.id ? { ...f, name: newName } : f
    );
    updateVault({
        ...vault,
        folders: updatedFolders,
        metadata: { ...vault.metadata, updatedAt: new Date().toISOString() },
    });
  };
  
  const handleMerge = (targetFolder: Folder) => {
    if (!vault) return;
    const sourceFolderSecrets = folder.secrets;

    const updatedFolders = vault.folders
      // Add secrets to the target folder
      .map(f => f.id === targetFolder.id ? { ...f, secrets: [...f.secrets, ...sourceFolderSecrets] } : f)
      // Remove the old source folder
      .filter(f => f.id !== folder.id);

    updateVault({
        ...vault,
        folders: updatedFolders,
        metadata: { ...vault.metadata, updatedAt: new Date().toISOString() },
    });
  };

  const isSubmitDisabled = isLoading || !form.formState.isValid || (watchedName.trim().toLowerCase() === folder.name.toLowerCase());


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Rename Folder</DialogTitle>
          <DialogDescription>
            Enter a new name for the folder "{folder.name}".
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Folder Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {conflictingFolder && (
                 <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Folder name exists</AlertTitle>
                    <AlertDescription>
                        A folder named "{conflictingFolder.name}" already exists. Submitting will move all secrets from "{folder.name}" into it and delete this folder.
                    </AlertDescription>
                 </Alert>
            )}
            <DialogFooter>
               <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitDisabled}>
                {isLoading && <Loader2 className="animate-spin" />}
                {conflictingFolder ? 'Merge and Delete' : 'Rename'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
