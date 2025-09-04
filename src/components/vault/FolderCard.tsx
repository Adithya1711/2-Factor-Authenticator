
"use client";

import { useState } from "react";
import { Folder as FolderIcon, MoreVertical, ArchiveRestore, Trash2, Pencil } from "lucide-react";
import type { Folder } from "@/app/vault/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { RemoveFolderDialog } from "./RemoveFolderDialog";
import { DeleteFolderDialog } from "./DeleteFolderDialog";
import { RenameFolderDialog } from "./RenameFolderDialog";

interface FolderCardProps {
  folder: Folder;
  onNavigate: (folder: Folder) => void;
}

export function FolderCard({ folder, onNavigate }: FolderCardProps) {
  const [isRemoveOpen, setRemoveOpen] = useState(false);
  const [isDeleteOpen, setDeleteOpen] = useState(false);
  const [isRenameOpen, setRenameOpen] = useState(false);
  const secretCount = folder.secrets.length;

  return (
    <>
      <div>
        <Card 
          onClick={() => onNavigate(folder)}
          className="hover:shadow-md transition-shadow duration-200 cursor-pointer"
        >
          <CardHeader className="flex flex-row items-start justify-between pb-4">
            <CardTitle className="flex items-center gap-2 text-xl">
              <FolderIcon className="h-6 w-6 text-primary" />
              <span>{folder.name}</span>
            </CardTitle>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 cursor-pointer shrink-0"
                  onClick={(e) => {
                    e.stopPropagation(); // Prevent card's onClick from firing
                  }}
                >
                  <MoreVertical className="h-4 w-4" />
                  <span className="sr-only">Folder options</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                <DropdownMenuItem onClick={() => setRenameOpen(true)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    <span>Rename</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setRemoveOpen(true)}>
                  <ArchiveRestore className="mr-2 h-4 w-4" />
                  <span>Remove Folder</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setDeleteOpen(true)} className="text-destructive focus:text-destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  <span>Delete Folder</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardHeader>
          <CardContent>
            <CardDescription>
              {secretCount} {secretCount === 1 ? "secret" : "secrets"}
            </CardDescription>
          </CardContent>
        </Card>
      </div>
      <RenameFolderDialog
        folder={folder}
        open={isRenameOpen}
        onOpenChange={setRenameOpen}
      />
      <RemoveFolderDialog
        folder={folder}
        open={isRemoveOpen}
        onOpenChange={setRemoveOpen}
      />
      <DeleteFolderDialog
        folder={folder}
        open={isDeleteOpen}
        onOpenChange={setDeleteOpen}
      />
    </>
  );
}
