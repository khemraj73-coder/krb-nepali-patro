/* SPDX-License-Identifier: MIT */
/* Copyright (c) 2026 Khemraj Bhattarai
 * Genuine client-side AES-256-GCM encryption for personal diary entries using Web Crypto API.
 * Key derivation: PBKDF2-HMAC-SHA256 (150,000 iterations, 16-byte random salt).
 * Each encrypted entry uses a fresh 12-byte random IV. Zero external dependencies.
 */

const ITERATIONS = 150000;
const ENC = new TextEncoder();
const DEC = new TextDecoder();

export const isCryptoAvailable = () => Boolean(typeof window !== "undefined" && window.crypto && window.crypto.subtle);

function toBase64(bytes) {
  let bin = "";
  const arr = new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
  return btoa(bin);
}

function fromBase64(str) {
  const bin = atob(str);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function deriveKeyFromPassphrase(passphrase, saltHex) {
  if (!isCryptoAvailable()) return null;
  const baseKey = await crypto.subtle.importKey("raw", ENC.encode(passphrase), { name: "PBKDF2" }, false, ["deriveKey"]);
  const saltBytes = ENC.encode(saltHex);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: saltBytes, iterations: ITERATIONS, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export function isEncryptedEntry(value) {
  return Boolean(value && typeof value === "object" && value.v === 2 && value.alg === "AES-256-GCM" && typeof value.iv === "string" && typeof value.ct === "string");
}

export async function encryptText(plaintext, cryptoKey) {
  if (!cryptoKey || !isCryptoAvailable()) return plaintext;
  const iv = new Uint8Array(12);
  crypto.getRandomValues(iv);
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, cryptoKey, ENC.encode(plaintext));
  return { v: 2, alg: "AES-256-GCM", iv: toBase64(iv), ct: toBase64(cipher) };
}

export async function decryptText(entry, cryptoKey) {
  if (typeof entry === "string") return entry; /* Backwards-compatible plaintext entry */
  if (!isEncryptedEntry(entry) || !cryptoKey || !isCryptoAvailable()) return "";
  try {
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: fromBase64(entry.iv) },
      cryptoKey,
      fromBase64(entry.ct)
    );
    return DEC.decode(plain);
  } catch {
    return "";
  }
}
