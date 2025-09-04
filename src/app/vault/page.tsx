
"use client";

import { useVault } from "./context";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AddSecretDialog } from "@/components/vault/AddSecretDialog";
import { AddFolderDialog } from "@/components/vault/AddFolderDialog";
import { SecretCard } from "@/components/vault/SecretCard";
import { FolderCard } from "@/components/vault/FolderCard";
import { Button } from "@/components/ui/button";
import { PlusCircle, Loader2, FolderPlus, Home, ChevronRight, Download } from "lucide-react";
import type { Folder } from "./types";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { ExportVaultDialog } from "@/components/vault/ExportVaultDialog";
import { ThemeToggle } from "@/components/ThemeToggle";


export default function VaultPage() {
  const { vault } = useVault();
  const router = useRouter();
  const [isAddSecretOpen, setAddSecretOpen] = useState(false);
  const [isAddFolderOpen, setAddFolderOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [currentPath, setCurrentPath] = useState<Array<{ id: string; name: string }>>([{ id: 'root', name: 'Home' }]);

  const currentFolderId = currentPath[currentPath.length - 1].id;
  const isInsideFolder = currentPath.length > 1;

  useEffect(() => {
    if (vault) return;
    const redirectTimer = setTimeout(() => {
      if (!vault) router.replace("/");
    }, 500);
    return () => clearTimeout(redirectTimer);
  }, [vault, router]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore if typing in an input, textarea, etc.
      const target = event.target as HTMLElement;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) {
        return;
      }
      
      if (event.key === 'Backspace' && isInsideFolder) {
        handleNavigateToPath(currentPath.length - 2);
      }
    };
    
    // Only add the listener if we are inside a folder
    if (isInsideFolder) {
      document.addEventListener('keydown', handleKeyDown);
    }
    
    // Cleanup function to remove the listener
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [currentPath, isInsideFolder]); // Rerun when path changes


  function handleNavigateToFolder(folder: Folder) {
    setCurrentPath(prev => [...prev, { id: folder.id, name: folder.name }]);
  }

  function handleNavigateToPath(index: number) {
    setCurrentPath(prev => prev.slice(0, index + 1));
  }

  if (!vault) {
    return (
      <div className="flex min-h-svh flex-1 items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4 text-center p-4">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          <div className="flex flex-col gap-1">
            <h3 className="text-2xl font-bold tracking-tight">Loading vault...</h3>
            <p className="text-sm text-muted-foreground">Please wait while we securely load your session.</p>
          </div>
        </div>
      </div>
    );
  }

  const currentFolder = currentFolderId === 'root' ? null : vault.folders.find(f => f.id === currentFolderId);
  const itemsToShow = {
    folders: currentFolderId === 'root' ? vault.folders : [],
    secrets: currentFolder ? currentFolder.secrets : (currentFolderId === 'root' ? vault.secrets : [])
  };
  const hasContent = itemsToShow.folders.length > 0 || itemsToShow.secrets.length > 0;

  return (
    <>
      <div className="flex min-h-svh w-full flex-col bg-muted/40">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-6">
          <h1 className="text-xl font-semibold">{vault.vaultName}</h1>
          <div className="ml-auto flex items-center gap-2">
            {currentFolderId === 'root' && (
              <Button size="sm" variant="outline" className="h-8 gap-1" onClick={() => setAddFolderOpen(true)}>
                <FolderPlus className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Folder</span>
              </Button>
            )}
            <Button size="sm" className="h-8 gap-1" onClick={() => setAddSecretOpen(true)}>
              <PlusCircle className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Secret</span>
            </Button>
            <ThemeToggle />
          </div>
        </header>
        
        <div className="flex-1 flex flex-col min-h-0">
             <div className="flex items-center gap-2 border-b bg-background/95 p-4 backdrop-blur-sm">
                {currentPath.map((part, index) => (
                <div key={part.id} className="flex items-center gap-2">
                    {index > 0 && <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                    <button
                        onClick={() => handleNavigateToPath(index)}
                        className={cn(
                            "text-sm font-medium rounded-md px-2 py-1",
                            index === currentPath.length - 1 
                                ? "text-foreground"
                                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                        )}
                        disabled={index === currentPath.length - 1}
                    >
                        {part.name === 'Home' ? <Home className="h-4 w-4" /> : part.name}
                    </button>
                </div>
                ))}
                <div className="ml-auto">
                    <Dialog open={isExportOpen} onOpenChange={setIsExportOpen}>
                        <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <DialogTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                        <Download className="h-4 w-4" />
                                    </Button>
                                </DialogTrigger>
                            </TooltipTrigger>
                            <TooltipContent side="bottom">
                                <p>Export Vault</p>
                            </TooltipContent>
                        </Tooltip>
                        </TooltipProvider>
                        <ExportVaultDialog open={isExportOpen} onOpenChange={setIsExportOpen} />
                    </Dialog>
                </div>
            </div>

            <div className="flex-1 relative overflow-y-auto">
                <main className="p-6 md:gap-8">
                    {!hasContent ? (
                    <div className="flex h-full min-h-[50vh] flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
                        <div className="flex flex-col items-center gap-1 text-center">
                        <h3 className="text-2xl font-bold tracking-tight">This folder is empty</h3>
                        <p className="text-sm text-muted-foreground">You can add a new secret to this folder.</p>
                        <div className="mt-4 flex gap-2">
                            <Button onClick={() => setAddSecretOpen(true)}>Add Secret</Button>
                        </div>
                        </div>
                    </div>
                    ) : (
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {itemsToShow.folders?.map((folder) => (
                            <FolderCard key={folder.id} folder={folder} onNavigate={handleNavigateToFolder} />
                        ))}
                        {itemsToShow.secrets.map((secret) => (
                            <SecretCard key={secret.id} secret={secret} />
                        ))}
                    </div>
                    )}
                </main>
            </div>
        </div>
      </div>
      <AddSecretDialog open={isAddSecretOpen} onOpenChange={setAddSecretOpen} currentFolderId={currentFolderId} />
      <AddFolderDialog open={isAddFolderOpen} onOpenChange={setAddFolderOpen} />
    </>
  );
}
