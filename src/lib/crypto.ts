
"use client";

import type { Vault } from "@/app/vault/types";

// Helper to convert string to ArrayBuffer
function str2ab(str: string): ArrayBuffer {
  return new TextEncoder().encode(str);
}

// Helper to convert ArrayBuffer to string
function ab2str(buf: ArrayBuffer): string {
  return new TextDecoder().decode(buf);
}

// Helper to convert ArrayBuffer to Base64 string
function ab2b64(buf: ArrayBuffer): string {
  let binary = "";
  const bytes = new Uint8Array(buf);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

// Helper to convert Base64 string to Uint8Array
function b642ui8(b64: string): Uint8Array {
  const binary_string = window.atob(b64);
  const len = binary_string.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary_string.charCodeAt(i);
  }
  return bytes;
}

// Derives a key from a password and salt using PBKDF2
async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    str2ab(password),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
}

/**
 * Encrypts a Vault object with a password.
 * @param vault - The vault object to encrypt.
 * @param password - The master password.
 * @returns An object containing the encrypted data, salt, and IV as base64 strings.
 */
export async function encryptVault(
  vault: Vault,
  password: string
): Promise<{ encryptedData: string; salt: string; iv: string }> {
  if (typeof window === "undefined" || !window.crypto?.subtle) {
    throw new Error("Web Crypto API is not available in this environment.");
  }

  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const vaultString = JSON.stringify(vault);

  const encryptedData = await window.crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: iv,
    },
    key,
    str2ab(vaultString)
  );

  return {
    encryptedData: ab2b64(encryptedData),
    salt: ab2b64(salt),
    iv: ab2b64(iv),
  };
}

/**
 * Decrypts vault data with a password.
 * @param encryptedDataB64 - The base64 encoded encrypted data.
 * @param password - The master password.
 * @param saltB64 - The base64 encoded salt.
 * @param ivB64 - The base64 encoded initialization vector.
 * @returns The decrypted Vault object.
 */
export async function decryptVault(
  encryptedDataB64: string,
  password: string,
  saltB64: string,
  ivB64: string
): Promise<Vault> {
  if (typeof window === "undefined" || !window.crypto?.subtle) {
    throw new Error("Web Crypto API is not available in this environment.");
  }
  
  const salt = b642ui8(saltB64);
  const iv = b642ui8(ivB64);
  const encryptedData = b642ui8(encryptedDataB64);
  
  const key = await deriveKey(password, salt);

  const decryptedData = await window.crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: iv,
    },
    key,
    encryptedData
  );

  const decryptedString = ab2str(decryptedData);
  return JSON.parse(decryptedString) as Vault;
}
