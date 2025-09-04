
"use client";

// --- Base32 Decoding ---
const base32chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const base32lookup = (c: string) => {
  const i = base32chars.indexOf(c.toUpperCase());
  if (i === -1) throw new Error("Invalid base32 character: " + c);
  return i;
};

function base32ToArrayBuffer(base32: string): ArrayBuffer {
  const s = base32.replace(/=/g, "").toUpperCase();
  const len = s.length;
  let bits = "";
  for (let i = 0; i < len; i++) {
    bits += base32lookup(s[i]).toString(2).padStart(5, "0");
  }

  const bytes = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < bytes.length; i++) {
    const byte = bits.substring(i * 8, i * 8 + 8);
    bytes[i] = parseInt(byte, 2);
  }
  return bytes.buffer;
}

// --- TOTP Generation ---
async function generateHOTP(key: ArrayBuffer, counter: number, digits: number): Promise<string> {
  if (typeof window === "undefined" || !window.crypto?.subtle) {
    throw new Error("Web Crypto API is not available in this environment.");
  }

  const counterBuffer = new ArrayBuffer(8);
  const counterView = new DataView(counterBuffer);
  // JS bitwise operators are 32-bit, so we can't use them for 64-bit counter.
  // This is a simplified way to handle the 64-bit counter for JS numbers.
  counterView.setUint32(4, counter, false);
  counterView.setUint32(0, 0, false);


  const cryptoKey = await window.crypto.subtle.importKey(
    "raw",
    key,
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"]
  );

  const hmacResult = await window.crypto.subtle.sign("HMAC", cryptoKey, counterBuffer);
  const hmacBytes = new Uint8Array(hmacResult);

  const offset = hmacBytes[hmacBytes.length - 1] & 0x0f;
  const dataView = new DataView(hmacBytes.buffer, offset, 4);
  const code = (dataView.getUint32(0, false) & 0x7fffffff) % Math.pow(10, digits);

  return code.toString().padStart(digits, "0");
}

export async function generateTOTP(secret: string): Promise<string> {
  if (typeof window === "undefined") {
    return "------"; // Don't run on server
  }

  try {
    const key = base32ToArrayBuffer(secret);
    const timeStep = Math.floor(Date.now() / 1000 / 30);
    const digits = 6;
    return await generateHOTP(key, timeStep, digits);
  } catch (error) {
    console.error("Error generating TOTP:", error);
    return "------";
  }
}

export function getTimeRemaining(): number {
  if (typeof window === "undefined") {
    return 30; // Return a default value on the server
  }
  return 30 - (Date.now() / 1000) % 30;
}

export function isValidSecret(secret: string): boolean {
  if (!secret || secret.length === 0) return false;
  // A simple regex to check for valid Base32 characters.
  const validChars = /^[A-Z2-7]+=*$/i;
  return validChars.test(secret);
}
