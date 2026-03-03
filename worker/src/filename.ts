export function encodeRFC5987(value: string): string {
  return encodeURIComponent(value)
    .replace(/['()]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`)
    .replace(/\*/g, "%2A");
}

export function sanitizeFilename(filename: string): string {
  const cleaned = filename
    .trim()
    .replace(/[\r\n]/g, "")
    .replace(/"/g, "")
    .replace(/[\\/]/g, "_");
  return (cleaned || "download").replace(/[^\x20-\x7E]/g, "_");
}
