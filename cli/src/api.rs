use serde::Deserialize;

#[derive(Debug, Deserialize)]
#[allow(dead_code)]
pub struct UploadResponse {
    pub url: String,
    #[serde(rename = "directUrl")]
    pub direct_url: String,
    #[serde(rename = "expiresAt")]
    pub expires_at: String,
}

#[derive(Debug, Deserialize)]
pub struct MpuCreateResponse {
    pub id: String,
    pub key: String,
    #[serde(rename = "uploadId")]
    pub upload_id: String,
}

#[derive(Debug, Deserialize)]
pub struct MpuPartResponse {
    #[serde(rename = "partNumber")]
    pub part_number: u16,
    pub etag: String,
}

#[derive(Debug, Deserialize)]
pub struct FolderMpuCreateResponse {
    pub key: String,
    #[serde(rename = "uploadId")]
    pub upload_id: String,
}

#[derive(Debug, Deserialize)]
#[allow(dead_code)]
pub struct FolderCreateResponse {
    pub id: String,
    #[serde(rename = "expiresAt")]
    pub expires_at: String,
}

#[derive(Debug, Deserialize)]
#[allow(dead_code)]
pub struct FolderCompleteResponse {
    pub id: String,
    pub url: String,
    #[serde(rename = "fileCount")]
    pub file_count: u32,
    #[serde(rename = "totalSize")]
    pub total_size: u64,
    #[serde(rename = "expiresAt")]
    pub expires_at: String,
}
