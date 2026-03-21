export interface Env {
  BUCKET: R2Bucket;
  DB: D1Database;
}

export interface FileMetadata extends Record<string, string> {
  filename: string;
  contentType: string;
  uploadedAt: string;
  expiresAt: string;
  size: string;
}

export interface FolderManifestEntry {
  path: string;
  size: number;
  contentType: string;
}

export interface FolderManifest {
  type: "folder";
  fileCount: number;
  totalSize: number;
  uploadedAt: string;
  expiresAt: string;
  files: FolderManifestEntry[];
}

export interface FolderMetadata extends Record<string, string> {
  type: "folder";
  uploadedAt: string;
  expiresAt: string;
}
