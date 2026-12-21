
const SERVER_PUBLIC_KEY = process.env.NEXT_PUBLIC_ENCRYPTION_PUBLIC_KEY;

if (!SERVER_PUBLIC_KEY) {
  throw new Error('NEXT_PUBLIC_ENCRYPTION_PUBLIC_KEY is not configured');
}

export interface EncryptedPayload {
  iv: string;
  data: string;
  tag: string;
}

export interface EncryptionContext {
  key: CryptoKey;
  clientPublicKey: string;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return Uint8Array.from(bytes).buffer as ArrayBuffer;
}

function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function bytesToBase64(value: Uint8Array): string {
  let binary = '';

  for (const byte of value) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
}

export async function createEncryptionContext(): Promise<EncryptionContext> {
  const serverPublicKey = await crypto.subtle.importKey('raw', toArrayBuffer(base64ToBytes(SERVER_PUBLIC_KEY!)),
    {
      name: 'ECDH',
      namedCurve: 'P-256',
    },
    false,
    [],
  );

  const clientKeyPair = await crypto.subtle.generateKey(
    {
      name: 'ECDH',
      namedCurve: 'P-256',
    },
    true,
    ['deriveBits'],
  );

  const sharedSecret = await crypto.subtle.deriveBits(
    {
      name: 'ECDH',
      public: serverPublicKey,
    },
    clientKeyPair.privateKey,
    256,
  );

  const hkdfKey = await crypto.subtle.importKey(
    'raw',
    sharedSecret,
    'HKDF',
    false,
    ['deriveKey'],
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: toArrayBuffer(
        new TextEncoder().encode('RRB-API-ENCRYPTION-V1'),
      ),
      info: toArrayBuffer(
        new TextEncoder().encode('AES-256-GCM'),
      ),
    },
    hkdfKey,
    {
      name: 'AES-GCM',
      length: 256,
    },
    false,
    ['encrypt', 'decrypt'],
  );

  const clientPublicKey = await crypto.subtle.exportKey(
    'raw',
    clientKeyPair.publicKey,
  );

  return {
    key,
    clientPublicKey: bytesToBase64(new Uint8Array(clientPublicKey)),
  };
}

export async function encryptPayload(
  value: unknown,
  key: CryptoKey,
): Promise<EncryptedPayload> {
  const iv = crypto.getRandomValues(new Uint8Array(12));

  const plaintext = new TextEncoder().encode(
    JSON.stringify(value),
  );

  const encrypted = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: toArrayBuffer(iv),
      tagLength: 128,
    },
    key,
    toArrayBuffer(plaintext),
  );

  const encryptedBytes = new Uint8Array(encrypted);

  const ciphertext = encryptedBytes.slice(0, -16);
  const tag = encryptedBytes.slice(-16);

  return {
    iv: bytesToBase64(iv),
    data: bytesToBase64(ciphertext),
    tag: bytesToBase64(tag),
  };
}

export async function decryptPayload<T>(
  payload: EncryptedPayload,
  key: CryptoKey,
): Promise<T> {
  const iv = base64ToBytes(payload.iv);
  const ciphertext = base64ToBytes(payload.data);
  const tag = base64ToBytes(payload.tag);

  if (iv.length !== 12 || tag.length !== 16) {
    throw new Error('Invalid encrypted response');
  }

  // Keep this as Uint8Array because .set() is used below.
  const encrypted = new Uint8Array(ciphertext.length + tag.length);

  encrypted.set(ciphertext, 0);
  encrypted.set(tag, ciphertext.length);

  const decrypted = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: toArrayBuffer(iv),
      tagLength: 128,
    },
    key,
    toArrayBuffer(encrypted),
  );

  return JSON.parse(
    new TextDecoder().decode(decrypted),
  ) as T;
}
