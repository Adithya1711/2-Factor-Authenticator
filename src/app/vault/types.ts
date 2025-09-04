export interface Secret {
  id: string;
  issuer: string;
  secretKey: string;
  backupCodes: string[];
}

export interface Folder {
  id: string;
  name: string;
  secrets: Secret[];
}

export interface Vault {
  vaultName: string;
  secrets: Secret[];
  folders: Folder[];
  metadata: {
    createdAt: string;
    updatedAt: string;
    salt?: string;
    iv?: string;
  };
}
