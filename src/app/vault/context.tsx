"use client";

import { createContext, useContext, useState, ReactNode, useCallback } from "react";
import type { Vault } from "./types";

interface VaultContextType {
  vault: Vault | null;
  setVault: (vault: Vault | null) => void;
  updateVault: (updatedVault: Vault) => void;
}

const VaultContext = createContext<VaultContextType | undefined>(undefined);

export function VaultProvider({ children }: { children: ReactNode }) {
  const [vault, setVaultInternal] = useState<Vault | null>(null);

  const setVault = useCallback((newVault: Vault | null) => {
    setVaultInternal(newVault);
  }, []);

  const updateVault = useCallback((updatedVault: Vault) => {
    setVaultInternal(updatedVault);
  }, []);
  
  return (
    <VaultContext.Provider value={{ vault, setVault, updateVault }}>
      {children}
    </VaultContext.Provider>
  );
}

export function useVault() {
  const context = useContext(VaultContext);
  if (context === undefined) {
    throw new Error("useVault must be used within a VaultProvider");
  }
  return context;
}
