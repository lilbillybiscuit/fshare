const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
const MAX_UNBIASED = 256 - (256 % CHARS.length); // 248

export function generateId(length = 16): string {
  let id = "";
  while (id.length < length) {
    // Request extra bytes to reduce the chance of needing multiple rounds
    const bytes = new Uint8Array(length * 2);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < bytes.length && id.length < length; i++) {
      if (bytes[i] < MAX_UNBIASED) {
        id += CHARS[bytes[i] % CHARS.length];
      }
    }
  }
  return id;
}
