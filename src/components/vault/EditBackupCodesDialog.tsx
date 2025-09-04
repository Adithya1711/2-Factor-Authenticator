
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useVault } from "@/app/vault/context";
import type { Secret } from "@/app/vault/types";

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
import { Textarea } from "@/components/ui/textarea";

const formSchema = z.object({
  backupCodes: z.string().optional(),
});

interface EditBackupCodesDialogProps {
  secret: Secret;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditBackupCodesDialog({ secret, open, onOpenChange }: EditBackupCodesDialogProps) {
  const { vault, updateVault } = useVault();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      backupCodes: secret.backupCodes.join("\n"),
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (!vault) return;

    const updatedBackupCodes =
      values.backupCodes
        ?.split("\n")
        .map((c) => c.trim())
        .filter(Boolean) ?? [];

    const nextVault = JSON.parse(JSON.stringify(vault)); // Deep copy

    // Try to find and update in root secrets
    let secretToUpdate = nextVault.secrets.find((s: Secret) => s.id === secret.id);

    // If not found, search in folders
    if (!secretToUpdate) {
      for (const folder of nextVault.folders) {
        secretToUpdate = folder.secrets.find((s: Secret) => s.id === secret.id);
        if (secretToUpdate) break;
      }
    }
    
    if (secretToUpdate) {
      secretToUpdate.backupCodes = updatedBackupCodes;
      nextVault.metadata.updatedAt = new Date().toISOString();
      updateVault(nextVault);
    }
    
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Backup Codes for {secret.issuer}</DialogTitle>
          <DialogDescription>
            Add, edit, or remove your backup codes. Enter each code on a new line.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="backupCodes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Backup Codes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter each backup code on a new line."
                      className="resize-none"
                      rows={8}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
