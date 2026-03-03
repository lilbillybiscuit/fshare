import { escapeHtml } from "./pages/escape";

export function landingPageHtml(
  filename: string,
  size: string,
  uploadedAt: string,
  downloadUrl: string,
): string {
  const sizeNum = parseInt(size, 10);
  const formattedSize = formatBytes(sizeNum);
  const uploadDate = new Date(uploadedAt).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(filename)} - fshare</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #0f172a;
      color: #e2e8f0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .card {
      background: #1e293b;
      border-radius: 12px;
      padding: 2.5rem;
      max-width: 480px;
      width: 90%;
      box-shadow: 0 4px 24px rgba(0,0,0,0.3);
    }
    .logo { font-size: 1.1rem; color: #64748b; margin-bottom: 1.5rem; }
    .filename {
      font-size: 1.4rem;
      font-weight: 600;
      word-break: break-all;
      margin-bottom: 1rem;
    }
    .meta { color: #94a3b8; font-size: 0.9rem; margin-bottom: 2rem; }
    .meta span { margin-right: 1.5rem; }
    .download-btn {
      display: inline-block;
      background: #3b82f6;
      color: #fff;
      text-decoration: none;
      padding: 0.75rem 2rem;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 500;
      transition: background 0.2s;
    }
    .download-btn:hover { background: #2563eb; }
  </style>
</head>
<body>
  <div class="card">
    <div class="logo">fshare</div>
    <div class="filename">${escapeHtml(filename)}</div>
    <div class="meta">
      <span>${formattedSize}</span>
      <span>${uploadDate}</span>
    </div>
    <a href="${escapeHtml(downloadUrl)}" class="download-btn">Download</a>
  </div>
</body>
</html>`;
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const val = bytes / Math.pow(1024, i);
  return `${val.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function folderLandingPageHtml(
  id: string,
  manifest: import("./types").FolderManifest,
): string {
  const uploadDate = new Date(manifest.uploadedAt).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const totalSize = formatBytes(manifest.totalSize);

  // Sort files: directories grouped, then alphabetical
  const sorted = [...manifest.files].sort((a, b) => a.path.localeCompare(b.path));

  const fileRows = sorted
    .map((f) => {
      const size = formatBytes(f.size);
      const encodedPath = f.path.split("/").map(encodeURIComponent).join("/");
      const href = `/f/${id}/${encodedPath}`;
      const ext = f.path.includes(".") ? f.path.split(".").pop()!.toLowerCase() : "";
      const icon = fileIcon(ext);
      const depth = f.path.split("/").length - 1;
      const indent = depth > 0 ? `padding-left:${depth * 1.2}rem` : "";
      const name = f.path.split("/").pop()!;
      const dir = depth > 0 ? f.path.substring(0, f.path.length - name.length) : "";
      return `<tr>
        <td><span class="icon">${icon}</span><a href="${escapeHtml(href)}"${indent ? ` style="${indent}"` : ""}>${dir ? `<span class="dir">${escapeHtml(dir)}</span>` : ""}${escapeHtml(name)}</a></td>
        <td class="size">${size}</td>
      </tr>`;
    })
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Shared Folder - fshare</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #0f172a;
      color: #e2e8f0;
      min-height: 100vh;
      display: flex;
      justify-content: center;
      padding: 3rem 1rem;
    }
    .container {
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 2rem 2.5rem;
      max-width: 760px;
      width: 100%;
      align-self: flex-start;
    }
    .header {
      display: flex;
      align-items: baseline;
      gap: 1rem;
      margin-bottom: 0.5rem;
    }
    .logo { font-size: 1rem; color: #64748b; }
    .title {
      font-size: 1.3rem;
      font-weight: 600;
    }
    .meta {
      color: #94a3b8;
      font-size: 0.85rem;
      margin-bottom: 1.5rem;
      display: flex;
      gap: 1.5rem;
    }
    table { width: 100%; border-collapse: collapse; }
    th {
      text-align: left;
      color: #64748b;
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 0.5rem 0;
      border-bottom: 1px solid #334155;
    }
    tr { transition: background 0.1s; }
    tr:hover { background: #253347; }
    td {
      padding: 0.5rem 0;
      border-bottom: 1px solid #1e293b;
      font-size: 0.9rem;
    }
    td:first-child { display: flex; align-items: center; gap: 0.5rem; }
    .icon { color: #64748b; font-size: 0.85rem; flex-shrink: 0; width: 1.2rem; text-align: center; }
    td a { color: #e2e8f0; text-decoration: none; }
    td a:hover { color: #60a5fa; }
    .dir { color: #64748b; }
    .size { text-align: right; color: #64748b; font-size: 0.85rem; font-variant-numeric: tabular-nums; }
    th.size { text-align: right; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <span class="logo">fshare</span>
      <span class="title">Shared Folder</span>
    </div>
    <div class="meta">
      <span>${manifest.fileCount} files</span>
      <span>${totalSize}</span>
      <span>${uploadDate}</span>
    </div>
    <table>
      <thead><tr><th>Name</th><th class="size">Size</th></tr></thead>
      <tbody>${fileRows}</tbody>
    </table>
  </div>
</body>
</html>`;
}

function fileIcon(ext: string): string {
  switch (ext) {
    case "html": case "htm": return "&#9671;";
    case "css": return "#";
    case "js": case "ts": case "jsx": case "tsx": return "{ }";
    case "json": return "{ }";
    case "md": case "txt": case "log": return "&#9776;";
    case "png": case "jpg": case "jpeg": case "gif": case "svg": case "webp": case "ico": return "&#9633;";
    case "mp4": case "m4v": case "mov": case "webm": case "avi": return "&#9655;";
    case "mp3": case "wav": case "ogg": case "m4a": case "flac": return "&#9835;";
    case "zip": case "tar": case "gz": case "bz2": case "xz": case "7z": return "&#9744;";
    case "pdf": return "&#9645;";
    default: return "&#9702;";
  }
}
