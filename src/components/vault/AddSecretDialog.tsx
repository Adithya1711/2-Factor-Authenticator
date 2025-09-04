
"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { v4 as uuidv4 } from "uuid";
import { ShieldCheck, KeyRound } from "lucide-react";
import { useVault } from "@/app/vault/context";
import { generateTOTP, isValidSecret } from "@/lib/totp";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const formSchema = z.object({
  issuer: z.string().min(1, "Issuer name is required."),
  secretKey: z.string().min(1, "Secret key is required."),
  backupCodes: z.string().optional(),
});

interface AddSecretDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentFolderId?: string;
}

export function AddSecretDialog({ open, onOpenChange, currentFolderId }: AddSecretDialogProps) {
  const [step, setStep] = useState(1);
  const [verifiedToken, setVerifiedToken] = useState("");
  const { vault, updateVault } = useVault();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      issuer: "",
      secretKey: "",
      backupCodes: "",
    },
  });

  useEffect(() => {
    if (!open) {
      // Delay reset to allow closing animation to finish
      const timer = setTimeout(() => {
        form.reset();
        setStep(1);
        setVerifiedToken("");
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [open, form]);

  const handleVerify = async () => {
    const isSchemaValid = await form.trigger(["issuer", "secretKey"]);
    if (isSchemaValid) {
      const secretKey = form.getValues("secretKey");
      if (isValidSecret(secretKey)) {
        const token = await generateTOTP(secretKey);
        setVerifiedToken(token);
        setStep(2);
      } else {
        form.setError("secretKey", {
          type: "manual",
          message: "Invalid secret key format.",
        });
      }
    }
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (!vault) return;

    const newSecret: Secret = {
      id: uuidv4(),
      issuer: values.issuer,
      secretKey: values.secretKey,
      backupCodes:
        values.backupCodes
          ?.split("\n")
          .map((c) => c.trim())
          .filter(Boolean) ?? [],
    };

    let updatedVault;

    if (currentFolderId && currentFolderId !== 'root') {
      const updatedFolders = vault.folders.map(folder => {
        if (folder.id === currentFolderId) {
          return { ...folder, secrets: [...folder.secrets, newSecret] };
        }
        return folder;
      });
      updatedVault = {
        ...vault,
        folders: updatedFolders,
        metadata: { ...vault.metadata, updatedAt: new Date().toISOString() },
      };
    } else {
      updatedVault = {
        ...vault,
        secrets: [...vault.secrets, newSecret],
        metadata: { ...vault.metadata, updatedAt: new Date().toISOString() },
      };
    }

    updateVault(updatedVault);
    onOpenChange(false);
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step === 1) {
      handleVerify();
    } else {
      form.handleSubmit(onSubmit)();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Secret</DialogTitle>
          <DialogDescription>
            {step === 1 && "Enter the details for your new secret key."}
            {step === 2 && "Verify the generated code, then add backup codes."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div style={{ display: step === 1 ? "block" : "none" }}>
              <FormField
                control={form.control}
                name="issuer"
                render={({ field }) => (
                  <FormItem className="space-y-2">
                    <FormLabel>Issuer</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Google, GitHub" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="secretKey"
                render={({ field }) => (
                  <FormItem className="space-y-2 mt-4">
                    <FormLabel>Secret Key</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your secret key" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div style={{ display: step === 2 ? "block" : "none" }}>
              <Alert>
                <ShieldCheck className="h-4 w-4" />
                <AlertTitle>Verification</AlertTitle>
                <AlertDescription>
                  <p className="mb-2">
                    Use this code to verify on the service provider's site.
                  </p>
                  <div className="flex items-center justify-center gap-2 rounded-md bg-muted p-4">
                    <KeyRound className="h-5 w-5 text-muted-foreground" />
                    <p className="text-2xl font-bold tracking-widest text-primary">
                      {verifiedToken}
                    </p>
                  </div>
                </AlertDescription>
              </Alert>

              <FormField
                control={form.control}
                name="backupCodes"
                render={({ field }) => (
                  <FormItem className="mt-4">
                    <FormLabel>Backup Codes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter each backup code on a new line."
                        className="resize-none"
                        rows={5}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <DialogFooter>
              {step === 1 && (
                 <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
              )}
              {step === 2 && (
                  <Button type="button" variant="ghost" onClick={() => setStep(1)}>
                    Back
                  </Button>
              )}
               <Button type="submit">
                {step === 1 ? 'Verify & Continue' : 'Save Secret'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
