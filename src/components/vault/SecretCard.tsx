
"use client";

import { useState, useEffect, useMemo } from "react";
import { Copy, MoreVertical, Pencil, Trash2, Move, Home, Folder as FolderIcon, Loader2 } from "lucide-react";
import { v4 as uuidv4 } from "uuid";
import { type Folder, type Secret, type Vault } from "@/app/vault/types";
import { generateTOTP, getTimeRemaining } from "@/lib/totp";
import { useToast } from "@/hooks/use-toast";
import { useVault } from "@/app/vault/context";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { DeleteSecretDialog } from "./DeleteSecretDialog";
import { EditBackupCodesDialog } from "./EditBackupCodesDialog";
import { ScrollArea } from "../ui/scroll-area";
import { Input } from "../ui/input";
import { Separator } from "../ui/separator";


interface SecretCardProps {
  secret: Secret;
}

interface MoveSecretDialogProps {
  secret: Secret;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function MoveSecretDialog({ secret, open, onOpenChange }: MoveSecretDialogProps) {
  const { vault, updateVault } = useVault();
  const [destination, setDestination] = useState<string | null>(null);
  const [newFolderName, setNewFolderName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Find the current location of the secret
  const currentSecretLocation = useMemo(() => {
    if (!vault) return null;
    for (const folder of vault.folders) {
      if (folder.secrets.some(s => s.id === secret.id)) {
        return folder.id; // It's in this folder
      }
    }
    return 'root'; // It's in the root
  }, [vault, secret.id]);

  // Reset state when dialog is closed
  useEffect(() => {
    if (!open) {
      const timer = setTimeout(() => {
        setDestination(null);
        setNewFolderName('');
        setIsLoading(false);
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const folderNameExists = useMemo(() => {
    if (!newFolderName || !vault) return false;
    return vault.folders.some(f => f.name.trim().toLowerCase() === newFolderName.trim().toLowerCase());
  }, [newFolderName, vault]);

  if (!vault) return null;
  
  const handleRadioChange = (value: string) => {
    setDestination(value);
    setNewFolderName(''); // Clear text input when radio is selected
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewFolderName(e.target.value);
    if (destination) {
      setDestination(null); // Clear radio selection when text is entered
    }
  };

  const removeSecretFromSource = (currentVault: Vault) => {
      let nextSecrets = [...currentVault.secrets];
      let nextFolders = JSON.parse(JSON.stringify(currentVault.folders)) as Folder[];
      let sourceFound = false;

      // Try to remove from root secrets first
      const initialSecretsLength = nextSecrets.length;
      nextSecrets = nextSecrets.filter((s) => s.id !== secret.id);
      if(initialSecretsLength > nextSecrets.length) {
        sourceFound = true;
      }

      // If not in root, find and remove from folders
      if (!sourceFound) {
          for (const folder of nextFolders) {
              const secretIndex = folder.secrets.findIndex(s => s.id === secret.id);
              if (secretIndex > -1) {
                  folder.secrets.splice(secretIndex, 1);
                  break;
              }
          }
      }
      return { nextSecrets, nextFolders };
  }

  const handleMove = () => {
    if (!vault) return;
    setIsLoading(true);

    const trimmedNewName = newFolderName.trim();

    // Case 1: User typed a folder name
    if (trimmedNewName) {
      const existingFolder = vault.folders.find(f => f.name.trim().toLowerCase() === trimmedNewName.toLowerCase());
      
      const { nextSecrets, nextFolders } = removeSecretFromSource(vault);

      if (existingFolder) {
        // Move to the existing folder
        const destFolder = nextFolders.find(f => f.id === existingFolder.id);
        if (destFolder) {
          destFolder.secrets.push(secret);
        }
      } else {
        // Create a new folder and add the secret to it
        const newFolder: Folder = {
          id: uuidv4(),
          name: trimmedNewName,
          secrets: [secret],
        };
        nextFolders.push(newFolder);
      }
      
      updateVault({
        ...vault,
        secrets: nextSecrets,
        folders: nextFolders,
        metadata: { ...vault.metadata, updatedAt: new Date().toISOString() },
      });

    } 
    // Case 2: User selected an existing folder from radio buttons
    else if (destination) {
        const { nextSecrets, nextFolders } = removeSecretFromSource(vault);
        
        if (destination === 'root') {
          nextSecrets.push(secret);
        } else {
          const destFolder = nextFolders.find(f => f.id === destination);
          if (destFolder) {
            destFolder.secrets.push(secret);
          }
        }
        
        updateVault({
          ...vault,
          secrets: nextSecrets,
          folders: nextFolders,
          metadata: { ...vault.metadata, updatedAt: new Date().toISOString() },
        });
    }

    setIsLoading(false);
    onOpenChange(false);
  };
  
  // Filter destination folders to exclude the current one
  const destinationFolders = vault.folders.filter(
    (folder) => folder.id !== currentSecretLocation
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Move "{secret.issuer}"</DialogTitle>
          <DialogDescription>Select a new location or create a new folder.</DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 my-4">
            <RadioGroup onValueChange={handleRadioChange} value={destination || ''}>
                <ScrollArea className="h-32 pr-4">
                    <div className="space-y-2 p-1">
                        {/* Only show 'Home' if not already in root */}
                        {currentSecretLocation !== 'root' && (
                            <div className="flex items-center space-x-2 rounded-md p-2 hover:bg-muted cursor-pointer" onClick={() => handleRadioChange('root')}>
                                <RadioGroupItem value="root" id="dest-root" />
                                <Label htmlFor="dest-root" className="flex items-center gap-2 font-normal cursor-pointer w-full">
                                    <Home className="h-4 w-4 text-muted-foreground" />
                                    Home (Root)
                                </Label>
                            </div>
                        )}
                        {/* Show filtered list of folders */}
                        {destinationFolders.map(folder => (
                            <div key={folder.id} className="flex items-center space-x-2 rounded-md p-2 hover:bg-muted cursor-pointer" onClick={() => handleRadioChange(folder.id)}>
                            <RadioGroupItem value={folder.id} id={`dest-${folder.id}`} />
                            <Label htmlFor={`dest-${folder.id}`} className="flex items-center gap-2 font-normal cursor-pointer w-full">
                                <FolderIcon className="h-4 w-4 text-muted-foreground" />
                                {folder.name}
                            </Label>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </RadioGroup>

            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                    Or
                    </span>
                </div>
            </div>

            <div>
                <Label htmlFor="new-folder-name" className="text-sm font-medium">Create and move to new folder</Label>
                <Input 
                    id="new-folder-name"
                    placeholder="Enter new folder name..."
                    className="mt-2"
                    value={newFolderName}
                    onChange={handleInputChange}
                />
                {folderNameExists && (
                    <p className="text-xs text-muted-foreground mt-1 px-1">
                        A folder with this name already exists. The secret will be moved there.
                    </p>
                )}
            </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleMove} disabled={(!destination && !newFolderName.trim()) || isLoading}>
            {isLoading && <Loader2 className="animate-spin" />}
            Move
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


export function SecretCard({ secret }: SecretCardProps) {
  const [totp, setTotp] = useState("------");
  const [timeLeft, setTimeLeft] = useState(0);
  const [isDeleteOpen, setDeleteOpen] = useState(false);
  const [isEditOpen, setEditOpen] = useState(false);
  const [isMoveOpen, setMoveOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    let intervalId: number | undefined;

    const updateTotpCode = async () => {
      try {
        const newTotp = await generateTOTP(secret.secretKey);
        setTotp(newTotp);
      } catch (e) {
        console.error("Failed to generate TOTP", e);
        setTotp("Error");
      }
    };

    updateTotpCode();

    const timeRemainingMs = getTimeRemaining() * 1000;
    const timeoutId = setTimeout(() => {
      updateTotpCode();
      intervalId = window.setInterval(updateTotpCode, 30000);
    }, timeRemainingMs);
    
    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [secret.secretKey]);

  useEffect(() => {
    const timerId = setInterval(() => {
      setTimeLeft(getTimeRemaining());
    }, 100);

    return () => clearInterval(timerId);
  }, []);


  const handleCopy = () => {
    if (totp === "------" || totp === "Error") return;
    navigator.clipboard.writeText(totp);
    toast({
      title: "Copied to clipboard!",
      description: `The code for ${secret.issuer} has been copied.`,
      duration: 3000,
    });
  };
  
  return (
    <>
      <div>
        <Card>
          <CardHeader 
            className="flex flex-row items-center justify-between pb-2"
            >
            <CardTitle className="text-xl font-medium">{secret.issuer}</CardTitle>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 cursor-pointer">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setMoveOpen(true)}>
                  <Move className="mr-2 h-4 w-4" />
                  <span>Move</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setEditOpen(true)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  <span>Backup Codes</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setDeleteOpen(true)} className="text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  <span>Delete</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardHeader>
          <CardContent className="flex items-center justify-center space-x-2 py-4">
            <p className="text-4xl font-bold tracking-widest text-primary">
              {totp.slice(0, 3)} {totp.slice(3)}
            </p>
            <Button variant="ghost" size="icon" onClick={handleCopy} className="text-muted-foreground">
              <Copy className="h-5 w-5" />
            </Button>
          </CardContent>
          <CardFooter>
            <Progress value={(timeLeft / 30) * 100} className="h-1" />
          </CardFooter>
        </Card>
      </div>
      <DeleteSecretDialog 
        secret={secret} 
        open={isDeleteOpen} 
        onOpenChange={setDeleteOpen}
        onDeleted={() => setDeleteOpen(false)}
      />
      <EditBackupCodesDialog 
        secret={secret}
        open={isEditOpen}
        onOpenChange={setEditOpen}
      />
      <MoveSecretDialog
        secret={secret}
        open={isMoveOpen}
        onOpenChange={setMoveOpen}
      />
    </>
  );
}
