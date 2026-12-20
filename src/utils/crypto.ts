/**
 * Real AES-256-GCM encryption module built on Web Crypto API (crypto.subtle).
 * Provides verifiable client-side encryption for local-first Brain memories
 * and exportable encrypted JSON vault backups.
 */

const KEY_STORAGE_ID = 'jamkai_aes256_master_jwk_v1';

export interface EncryptedEnvelope {
  alg: 'AES-256-GCM';
  iv: string;
  ciphertext: string;
  version: 1;
  createdAt: string;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function isWebCryptoAvailable(): boolean {
  return typeof globalThis !== 'undefined' && Boolean(globalThis.crypto?.subtle);
}

export async function getOrCreateMasterKey(): Promise<CryptoKey> {
  if (!isWebCryptoAvailable()) {
    throw new Error('Web Crypto API (AES-256-GCM) is unavailable in this environment.');
  }

  const stored = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY_STORAGE_ID) : null;
  if (stored) {
    try {
      const jwk = JSON.parse(stored) as JsonWebKey;
      return await crypto.subtle.importKey(
        'jwk',
        jwk,
        { name: 'AES-GCM', length: 256 },
        true,
        ['encrypt', 'decrypt']
      );
    } catch {
      // Regenerate below if corrupted
    }
  }

  const key = await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );

  if (typeof localStorage !== 'undefined') {
    const exported = await crypto.subtle.exportKey('jwk', key);
    localStorage.setItem(KEY_STORAGE_ID, JSON.stringify(exported));
  }
  return key;
}

export async function rotateMasterKey(): Promise<CryptoKey> {
  const key = await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
  if (typeof localStorage !== 'undefined') {
    const exported = await crypto.subtle.exportKey('jwk', key);
    localStorage.setItem(KEY_STORAGE_ID, JSON.stringify(exported));
  }
  return key;
}

export async function getKeyFingerprint(key?: CryptoKey): Promise<string> {
  const activeKey = key ?? (await getOrCreateMasterKey());
  const raw = await crypto.subtle.exportKey('raw', activeKey);
  const digest = await crypto.subtle.digest('SHA-256', raw);
  const bytes = new Uint8Array(digest).slice(0, 8);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join(':')
    .toUpperCase();
}

export async function encryptJSON<T>(payload: T, key?: CryptoKey): Promise<EncryptedEnvelope> {
  const activeKey = key ?? (await getOrCreateMasterKey());
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(JSON.stringify(payload));
  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    activeKey,
    encoded
  );

  return {
    alg: 'AES-256-GCM',
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(encryptedBuffer)),
    version: 1,
    createdAt: new Date().toISOString(),
  };
}

export async function decryptJSON<T>(envelope: EncryptedEnvelope, key?: CryptoKey): Promise<T> {
  if (envelope.alg !== 'AES-256-GCM' || !envelope.iv || !envelope.ciphertext) {
    throw new Error('Invalid AES-256-GCM envelope format.');
  }
  const activeKey = key ?? (await getOrCreateMasterKey());
  const iv = base64ToBytes(envelope.iv);
  const data = base64ToBytes(envelope.ciphertext);
  const decryptedBuffer = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    activeKey,
    data as BufferSource
  );
  const json = new TextDecoder().decode(decryptedBuffer);
  return JSON.parse(json) as T;
}

export async function verifyAes256RoundTrip(): Promise<{
  verified: boolean;
  fingerprint: string;
  latencyMs: number;
}> {
  const start = performance.now();
  const key = await getOrCreateMasterKey();
  const probe = { check: 'jamkai-aes256', ts: Date.now() };
  const encrypted = await encryptJSON(probe, key);
  const decrypted = await decryptJSON<typeof probe>(encrypted, key);
  const fingerprint = await getKeyFingerprint(key);
  const latencyMs = Number((performance.now() - start).toFixed(2));
  return {
    verified: decrypted.check === probe.check && decrypted.ts === probe.ts,
    fingerprint,
    latencyMs,
  };
}
