use anyhow::{bail, Context, Result};
use bytes::Bytes;
use futures_util::Stream;
use indicatif::ProgressBar;
use reqwest::Client;
use reqwest::RequestBuilder;
use serde_json::json;
use std::path::Path;
use std::pin::Pin;
use std::task::{Context as TaskContext, Poll};
use tokio::io::AsyncReadExt;

use crate::api::{
    FolderCompleteResponse, FolderCreateResponse, MpuCreateResponse, MpuPartResponse,
    UploadResponse,
};
use crate::progress::create_progress_bar;
use crate::warnings;

const MULTIPART_THRESHOLD: u64 = 95 * 1024 * 1024; // 95MB
const PART_SIZE: usize = 10 * 1024 * 1024; // 10MB
const STREAM_CHUNK_SIZE: usize = 64 * 1024; // 64KB chunks for progress updates
const MAX_RETRIES: u32 = 3;
const RETRY_BASE_DELAY_MS: u64 = 1000;
const CONCURRENT_PARTS: usize = 4;

/// A stream that yields chunks from a byte buffer while updating a progress bar.
struct ProgressStream {
    data: Bytes,
    offset: usize,
    pb: ProgressBar,
}

impl ProgressStream {
    fn new(data: Vec<u8>, pb: ProgressBar) -> Self {
        Self {
            data: Bytes::from(data),
            offset: 0,
            pb,
        }
    }
}

impl Stream for ProgressStream {
    type Item = Result<Bytes, std::io::Error>;

    fn poll_next(mut self: Pin<&mut Self>, _cx: &mut TaskContext<'_>) -> Poll<Option<Self::Item>> {
        if self.offset >= self.data.len() {
            return Poll::Ready(None);
        }
        let end = (self.offset + STREAM_CHUNK_SIZE).min(self.data.len());
        let chunk = self.data.slice(self.offset..end);
        let len = chunk.len() as u64;
        self.offset = end;
        self.pb.inc(len);
        Poll::Ready(Some(Ok(chunk)))
    }
}

fn with_auth(builder: RequestBuilder, token: Option<&str>) -> RequestBuilder {
    match token {
        Some(t) => builder.header("authorization", format!("Bearer {t}")),
        None => builder,
    }
}

pub async fn upload_file(
    client: &Client,
    server: &str,
    file_path: &Path,
    expire_hours: u32,
    token: Option<&str>,
) -> Result<UploadResponse> {
    let metadata = tokio::fs::metadata(file_path)
        .await
        .with_context(|| format!("Cannot read file: {}", file_path.display()))?;
    let file_size = metadata.len();

    let filename = file_path
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("upload")
        .to_string();

    let content_type = mime_guess::from_path(file_path)
        .first_or_octet_stream()
        .to_string();

    if file_size >= MULTIPART_THRESHOLD {
        multipart_upload(
            client,
            server,
            file_path,
            &filename,
            &content_type,
            file_size,
            expire_hours,
            token,
        )
        .await
    } else {
        simple_upload(
            client,
            server,
            file_path,
            &filename,
            &content_type,
            file_size,
            expire_hours,
            token,
        )
        .await
    }
}

async fn simple_upload(
    client: &Client,
    server: &str,
    file_path: &Path,
    filename: &str,
    content_type: &str,
    file_size: u64,
    expire_hours: u32,
    token: Option<&str>,
) -> Result<UploadResponse> {
    let pb = create_progress_bar(file_size);
    pb.set_message("Uploading...");

    let data = tokio::fs::read(file_path).await?;
    let stream = ProgressStream::new(data, pb.clone());
    let body = reqwest::Body::wrap_stream(stream);

    let builder = client
        .post(format!("{server}/upload"))
        .header("content-length", file_size.to_string())
        .header("x-filename", filename)
        .header("x-content-type", content_type)
        .header("x-expire-hours", expire_hours.to_string())
        .body(body);

    let resp = with_auth(builder, token)
        .send()
        .await
        .context("Failed to connect to server")?;

    pb.finish_with_message("Done");

    if !resp.status().is_success() {
        let status = resp.status();
        let body = resp.text().await.unwrap_or_default();
        bail!("Upload failed (HTTP {status}): {body}");
    }

    resp.json::<UploadResponse>()
        .await
        .context("Invalid server response")
}

/// Upload a single part with retries. Returns (partNumber, etag) on success.
async fn upload_part_with_retry(
    client: &Client,
    part_url: &str,
    part_number: u16,
    part_data: Vec<u8>,
    pb: &ProgressBar,
    token: Option<&str>,
) -> Result<(u16, String)> {
    let mut last_err = String::new();

    for attempt in 0..=MAX_RETRIES {
        if attempt > 0 {
            let delay = RETRY_BASE_DELAY_MS * 2u64.pow(attempt - 1);
            pb.set_message(format!("Retrying part {part_number} ({attempt}/{MAX_RETRIES})..."));
            tokio::time::sleep(std::time::Duration::from_millis(delay)).await;
        }

        let stream = ProgressStream::new(part_data.clone(), pb.clone());
        let body = reqwest::Body::wrap_stream(stream);

        let builder = client.put(part_url).body(body);

        match with_auth(builder, token).send().await {
            Ok(resp) => {
                if resp.status().is_success() {
                    let part: MpuPartResponse = resp.json().await?;
                    return Ok((part.part_number, part.etag));
                } else {
                    last_err = resp.text().await.unwrap_or_default();
                }
            }
            Err(e) => {
                last_err = e.to_string();
            }
        }
    }

    bail!("Part {part_number} upload failed after {MAX_RETRIES} retries: {last_err}");
}

async fn multipart_upload(
    client: &Client,
    server: &str,
    file_path: &Path,
    filename: &str,
    content_type: &str,
    file_size: u64,
    expire_hours: u32,
    token: Option<&str>,
) -> Result<UploadResponse> {
    // 1. Create multipart upload
    let builder = client.post(format!("{server}/mpu/create")).json(&json!({
        "filename": filename,
        "contentType": content_type,
        "size": file_size,
        "expireHours": expire_hours,
    }));

    let create_resp = with_auth(builder, token)
        .send()
        .await
        .context("Failed to initiate multipart upload")?;

    if !create_resp.status().is_success() {
        let body = create_resp.text().await.unwrap_or_default();
        bail!("Failed to create multipart upload: {body}");
    }

    let mpu: MpuCreateResponse = create_resp.json().await?;
    let pb = create_progress_bar(file_size);
    pb.set_message("Uploading...");

    // 2. Upload parts concurrently
    let sem = std::sync::Arc::new(tokio::sync::Semaphore::new(CONCURRENT_PARTS));
    let mut tasks = tokio::task::JoinSet::new();

    let mut file = tokio::fs::File::open(file_path).await?;
    let mut part_number: u16 = 1;
    let mut buf = vec![0u8; PART_SIZE];

    loop {
        let mut bytes_read = 0;
        loop {
            let n = file.read(&mut buf[bytes_read..]).await?;
            if n == 0 {
                break;
            }
            bytes_read += n;
            if bytes_read >= PART_SIZE {
                break;
            }
        }

        if bytes_read == 0 {
            break;
        }

        let part_data = buf[..bytes_read].to_vec();
        let part_url = format!(
            "{server}/mpu/upload?key={}&uploadId={}&partNumber={part_number}",
            urlencoding::encode(&mpu.key),
            urlencoding::encode(&mpu.upload_id),
        );

        // Wait for a concurrency slot before reading the next part
        let permit = sem.clone().acquire_owned().await.unwrap();
        let client = client.clone();
        let pb = pb.clone();
        let token = token.map(|t| t.to_string());

        tasks.spawn(async move {
            let result = upload_part_with_retry(
                &client,
                &part_url,
                part_number,
                part_data,
                &pb,
                token.as_deref(),
            )
            .await;
            drop(permit);
            result
        });

        part_number += 1;
    }

    // Collect results
    let mut parts: Vec<serde_json::Value> = Vec::new();
    while let Some(result) = tasks.join_next().await {
        match result {
            Ok(Ok((pn, etag))) => {
                parts.push(json!({ "partNumber": pn, "etag": etag }));
            }
            Ok(Err(e)) => {
                pb.abandon();
                let abort_builder = client
                    .post(format!("{server}/mpu/abort"))
                    .json(&json!({ "key": mpu.key, "uploadId": mpu.upload_id }));
                let _ = with_auth(abort_builder, token).send().await;
                return Err(e);
            }
            Err(e) => {
                pb.abandon();
                bail!("Upload task panicked: {e}");
            }
        }
    }

    // R2 requires parts in order
    parts.sort_by_key(|p| p["partNumber"].as_u64().unwrap_or(0));

    pb.set_message("Finalizing...");

    // 3. Complete multipart upload
    let builder = client.post(format!("{server}/mpu/complete")).json(&json!({
        "key": mpu.key,
        "uploadId": mpu.upload_id,
        "id": mpu.id,
        "filename": filename,
        "parts": parts,
    }));

    let complete_resp = with_auth(builder, token)
        .send()
        .await
        .context("Failed to complete multipart upload")?;

    if !complete_resp.status().is_success() {
        let body = complete_resp.text().await.unwrap_or_default();
        bail!("Failed to complete multipart upload: {body}");
    }

    pb.finish_with_message("Done");

    complete_resp
        .json::<UploadResponse>()
        .await
        .context("Invalid server response")
}

/// Upload a single file within a folder using multipart upload (for files > MULTIPART_THRESHOLD).
async fn folder_multipart_upload_file(
    client: &Client,
    server: &str,
    folder_id: &str,
    relative: &str,
    full_path: &Path,
    file_size: u64,
    pb: &ProgressBar,
    token: Option<&str>,
) -> Result<()> {
    // 1. Create folder MPU
    let builder = client
        .post(format!("{server}/folder/mpu/create"))
        .json(&json!({ "folderId": folder_id, "path": relative }));

    let create_resp = with_auth(builder, token)
        .send()
        .await
        .with_context(|| format!("Failed to initiate multipart upload for {relative}"))?;

    if !create_resp.status().is_success() {
        let body = create_resp.text().await.unwrap_or_default();
        bail!("Failed to create multipart upload for {relative}: {body}");
    }

    let mpu: crate::api::FolderMpuCreateResponse = create_resp.json().await?;

    // 2. Upload parts concurrently
    let sem = std::sync::Arc::new(tokio::sync::Semaphore::new(CONCURRENT_PARTS));
    let mut tasks = tokio::task::JoinSet::new();

    let mut file = tokio::fs::File::open(full_path).await?;
    let mut part_number: u16 = 1;
    let mut buf = vec![0u8; PART_SIZE];

    loop {
        let mut bytes_read = 0;
        loop {
            let n = file.read(&mut buf[bytes_read..]).await?;
            if n == 0 {
                break;
            }
            bytes_read += n;
            if bytes_read >= PART_SIZE {
                break;
            }
        }

        if bytes_read == 0 {
            break;
        }

        let part_data = buf[..bytes_read].to_vec();
        let part_url = format!(
            "{server}/folder/mpu/upload?folderId={}&key={}&uploadId={}&partNumber={part_number}",
            urlencoding::encode(folder_id),
            urlencoding::encode(&mpu.key),
            urlencoding::encode(&mpu.upload_id),
        );

        let permit = sem.clone().acquire_owned().await.unwrap();
        let client = client.clone();
        let pb = pb.clone();
        let token = token.map(|t| t.to_string());

        tasks.spawn(async move {
            let result = upload_part_with_retry(
                &client,
                &part_url,
                part_number,
                part_data,
                &pb,
                token.as_deref(),
            )
            .await;
            drop(permit);
            result
        });

        part_number += 1;
    }

    // Collect results
    let mut parts: Vec<serde_json::Value> = Vec::new();
    while let Some(result) = tasks.join_next().await {
        match result {
            Ok(Ok((pn, etag))) => {
                parts.push(json!({ "partNumber": pn, "etag": etag }));
            }
            Ok(Err(e)) => {
                return Err(e);
            }
            Err(e) => {
                bail!("Upload task panicked: {e}");
            }
        }
    }

    parts.sort_by_key(|p| p["partNumber"].as_u64().unwrap_or(0));

    // 3. Complete folder MPU
    let builder = client
        .post(format!("{server}/folder/mpu/complete"))
        .json(&json!({
            "folderId": folder_id,
            "path": relative,
            "key": mpu.key,
            "uploadId": mpu.upload_id,
            "parts": parts,
            "size": file_size,
        }));

    let complete_resp = with_auth(builder, token)
        .send()
        .await
        .with_context(|| format!("Failed to complete multipart upload for {relative}"))?;

    if !complete_resp.status().is_success() {
        let body = complete_resp.text().await.unwrap_or_default();
        bail!("Failed to complete multipart upload for {relative}: {body}");
    }

    Ok(())
}

pub async fn upload_folder(
    client: &Client,
    server: &str,
    dir_path: &Path,
    expire_hours: u32,
    token: Option<&str>,
) -> Result<FolderCompleteResponse> {
    // Collect files
    let mut files: Vec<(String, std::path::PathBuf)> = Vec::new();
    let mut all_relative: Vec<String> = Vec::new();

    for entry in walkdir::WalkDir::new(dir_path)
        .follow_links(false)
        .into_iter()
        .filter_map(|e| e.ok())
    {
        if !entry.file_type().is_file() {
            continue;
        }
        let full = entry.path().to_path_buf();
        let relative = full
            .strip_prefix(dir_path)
            .unwrap_or(&full)
            .to_string_lossy()
            .replace('\\', "/");

        all_relative.push(relative.clone());

        if warnings::should_skip(Path::new(&relative)) {
            continue;
        }

        files.push((relative, full));
    }

    // Print warnings
    warnings::scan_and_warn(&all_relative);

    if files.is_empty() {
        bail!("No files to upload in directory");
    }

    if files.len() > 1000 {
        bail!("Too many files ({}) — maximum is 1000", files.len());
    }

    // Calculate total size for progress
    let mut total_size: u64 = 0;
    let mut file_sizes: Vec<u64> = Vec::new();
    for (_, path) in &files {
        let size = tokio::fs::metadata(path).await?.len();
        total_size += size;
        file_sizes.push(size);
    }

    eprintln!(
        "Uploading {} files ({})...",
        files.len(),
        format_size(total_size)
    );

    // 1. Create folder
    let builder = client
        .post(format!("{server}/folder/create"))
        .json(&json!({ "expireHours": expire_hours }));

    let create_resp = with_auth(builder, token)
        .send()
        .await
        .context("Failed to create folder")?;

    if !create_resp.status().is_success() {
        let body = create_resp.text().await.unwrap_or_default();
        bail!("Failed to create folder: {body}");
    }

    let folder: FolderCreateResponse = create_resp.json().await?;
    let pb = create_progress_bar(total_size);
    pb.set_message("Uploading...");

    // 2. Upload each file (multipart for large files, streaming single PUT for small files)
    for (i, (relative, full_path)) in files.iter().enumerate() {
        let file_size = file_sizes[i];

        if file_size >= MULTIPART_THRESHOLD {
            // Large file — use folder multipart upload
            folder_multipart_upload_file(
                client,
                server,
                &folder.id,
                relative,
                full_path,
                file_size,
                &pb,
                token,
            )
            .await?;
        } else {
            // Small file — single PUT with streaming progress
            let data = tokio::fs::read(full_path).await?;
            let size = data.len();
            let stream = ProgressStream::new(data, pb.clone());
            let body = reqwest::Body::wrap_stream(stream);

            let builder = client
                .put(format!(
                    "{server}/folder/upload?id={}&path={}",
                    urlencoding::encode(&folder.id),
                    urlencoding::encode(relative),
                ))
                .header("content-length", size.to_string())
                .body(body);

            let resp = with_auth(builder, token)
                .send()
                .await
                .with_context(|| format!("Failed to upload {relative}"))?;

            if !resp.status().is_success() {
                let body = resp.text().await.unwrap_or_default();
                bail!("Failed to upload {relative}: {body}");
            }
        }
    }

    pb.set_message("Finalizing...");

    // 3. Complete folder
    let builder = client
        .post(format!("{server}/folder/complete"))
        .json(&json!({ "id": folder.id }));

    let complete_resp = with_auth(builder, token)
        .send()
        .await
        .context("Failed to complete folder upload")?;

    if !complete_resp.status().is_success() {
        let body = complete_resp.text().await.unwrap_or_default();
        bail!("Failed to complete folder upload: {body}");
    }

    pb.finish_with_message("Done");

    complete_resp
        .json::<FolderCompleteResponse>()
        .await
        .context("Invalid server response")
}

pub async fn zip_folder(
    client: &Client,
    server: &str,
    dir_path: &Path,
    expire_hours: u32,
    token: Option<&str>,
) -> Result<UploadResponse> {
    use std::io::Write;
    use zip::write::SimpleFileOptions;

    // Collect files
    let mut files: Vec<(String, std::path::PathBuf)> = Vec::new();
    let mut all_relative: Vec<String> = Vec::new();

    for entry in walkdir::WalkDir::new(dir_path)
        .follow_links(false)
        .into_iter()
        .filter_map(|e| e.ok())
    {
        if !entry.file_type().is_file() {
            continue;
        }
        let full = entry.path().to_path_buf();
        let relative = full
            .strip_prefix(dir_path)
            .unwrap_or(&full)
            .to_string_lossy()
            .replace('\\', "/");

        all_relative.push(relative.clone());

        if warnings::should_skip(Path::new(&relative)) {
            continue;
        }

        files.push((relative, full));
    }

    warnings::scan_and_warn(&all_relative);

    if files.is_empty() {
        bail!("No files to zip in directory");
    }

    eprintln!("Zipping {} files...", files.len());

    // Create zip in memory
    let buf = std::io::Cursor::new(Vec::new());
    let mut zip = zip::ZipWriter::new(buf);
    let options = SimpleFileOptions::default().compression_method(zip::CompressionMethod::Deflated);

    for (relative, full_path) in &files {
        let data = std::fs::read(full_path)?;
        zip.start_file(relative, options)?;
        zip.write_all(&data)?;
    }

    let buf = zip.finish()?;
    let zip_data = buf.into_inner();
    let zip_size = zip_data.len() as u64;

    let dir_name = dir_path
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("archive");
    let filename = format!("{dir_name}.zip");

    eprintln!("Uploading {} ({})...", filename, format_size(zip_size));

    let pb = create_progress_bar(zip_size);
    pb.set_message("Uploading...");
    pb.set_position(zip_size);

    let builder = client
        .post(format!("{server}/upload"))
        .header("content-length", zip_size.to_string())
        .header("x-filename", &filename)
        .header("x-content-type", "application/zip")
        .header("x-expire-hours", expire_hours.to_string())
        .body(zip_data);

    let resp = with_auth(builder, token)
        .send()
        .await
        .context("Failed to upload zip")?;

    pb.finish_with_message("Done");

    if !resp.status().is_success() {
        let status = resp.status();
        let body = resp.text().await.unwrap_or_default();
        bail!("Upload failed (HTTP {status}): {body}");
    }

    resp.json::<UploadResponse>()
        .await
        .context("Invalid server response")
}

fn format_size(bytes: u64) -> String {
    if bytes == 0 {
        return "0 B".to_string();
    }
    let units = ["B", "KB", "MB", "GB"];
    let i = (bytes as f64).log(1024.0).floor() as usize;
    let i = i.min(units.len() - 1);
    let val = bytes as f64 / 1024_f64.powi(i as i32);
    if i == 0 {
        format!("{val:.0} {}", units[i])
    } else {
        format!("{val:.1} {}", units[i])
    }
}
