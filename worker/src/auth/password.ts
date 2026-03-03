const ITERATIONS = 100_000;
const HASH_LENGTH = 32;
const SALT_LENGTH = 16;

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(str: string): Uint8Array {
  const binary = atob(str);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveKey(password: string, salt: Uint8Array): Promise<ArrayBuffer> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );

  return crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations: ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    HASH_LENGTH * 8,
  );
}

export async function hashPassword(password: string): Promise<{ hash: string; salt: string }> {
  const salt = new Uint8Array(SALT_LENGTH);
  crypto.getRandomValues(salt);

  const hashBuffer = await deriveKey(password, salt);

  return {
    hash: toBase64(hashBuffer),
    salt: toBase64(salt.buffer as ArrayBuffer),
  };
}

export async function verifyPassword(
  password: string,
  storedHash: string,
  storedSalt: string,
): Promise<boolean> {
  const salt = fromBase64(storedSalt);
  const hashBuffer = await deriveKey(password, salt);
  const computedBytes = new Uint8Array(hashBuffer);
  const storedBytes = fromBase64(storedHash);

  if (computedBytes.length !== storedBytes.length) {
    return false;
  }

  // Timing-safe comparison
  return crypto.subtle.timingSafeEqual(computedBytes, storedBytes);
}
