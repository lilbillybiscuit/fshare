export interface Env {
  BUCKET: R2Bucket;
  DB: D1Database;
  BOOTSTRAP_TOKEN?: string;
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

export interface User {
  id: string;
  email: string;
  password_hash: string;
  password_salt: string;
  is_admin: number;
  created_at: string;
  invited_by: string | null;
}

export interface Session {
  token: string;
  user_id: string;
  created_at: string;
  expires_at: string;
  user_agent: string | null;
}

export interface Invite {
  code: string;
  created_by: string;
  created_at: string;
  used_by: string | null;
  used_at: string | null;
}

export interface DeviceCode {
  device_code: string;
  user_code: string;
  created_at: string;
  expires_at: string;
  status: string;
  user_id: string | null;
  session_token: string | null;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  is_admin: boolean;
}
