"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CreateVaultDialog } from "@/components/vault/CreateVaultDialog";
import { ImportVaultDialog } from "@/components/vault/ImportVaultDialog";
import { app_name } from "@/config";
import { useVault } from "./vault/context";
import Link from 'next/link';

export default function Home() {
  const { setVault } = useVault();

  // Clear the vault context whenever the user lands on the home page.
  useEffect(() => {
    setVault(null);
  }, [setVault]);

  return (
    <main className="flex min-h-svh w-full flex-col items-center justify-center bg-background p-4 sm:p-6 md:p-8">
      <Card className="w-full max-w-md animate-fade-in-up">
        <CardHeader className="items-center text-center p-6 sm:p-8">
          <CardTitle className="text-3xl font-bold font-headline">
            {app_name}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 px-6 pb-6 sm:px-8 sm:pb-8">
          <CreateVaultDialog>
            <Button size="lg" className="w-full">
              Create new vault
            </Button>
          </CreateVaultDialog>
          <ImportVaultDialog>
            <Button size="lg" variant="outline" className="w-full">
              Import existing vault
            </Button>
          </ImportVaultDialog>
        </CardContent>
      </Card>
       <div className="mt-6 text-center">
            <Link href="/tutorial">
                <Button variant="link" className="text-muted-foreground">
                    View Tutorial
                </Button>
            </Link>
        </div>
    </main>
  );
}
