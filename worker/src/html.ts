import { escapeHtml } from "./pages/escape";

export function landingPageHtml(
  filename: string,
  size: string,
  uploadedAt: string,
  contentType: string,
  downloadUrl: string,
  previewUrl: string,
): string {
  const sizeNum = parseInt(size, 10);
  const formattedSize = formatBytes(sizeNum);
  const uploadDate = new Date(uploadedAt).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const previewKind = getPreviewKind(contentType, filename);
  const previewMarkup = previewKind ? renderPreviewMarkupForKind(previewKind, previewUrl) : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(filename)} - fshare</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    :root {
      --bg: 12 10 9;
      --fg: 255 255 255;
      --accent: 251 191 36;
      --accent-hover: 252 211 77;
      --glass: 255 255 255;
      --stone-400: 168 162 158;
      --stone-500: 120 113 108;
    }
    body {
      font-family: 'Inter', system-ui, sans-serif;
      background: rgb(var(--bg));
      color: rgb(var(--fg));
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem 1rem;
    }
    .bg-glow {
      position: fixed; inset: 0;
      pointer-events: none; z-index: 0; overflow: hidden;
    }
    .glow-orb {
      position: absolute; border-radius: 50%;
      filter: blur(100px); opacity: 0.07;
      width: 500px; height: 500px;
      background: rgb(var(--accent));
      top: -150px; right: -100px;
    }
    .shell {
      position: relative;
      z-index: 1;
      width: min(100%, 480px);
      transition: width 0.5s cubic-bezier(0.23, 1, 0.32, 1);
    }
    .shell.is-preview-open {
      width: min(100%, 980px);
    }
    .card {
      background: rgb(var(--glass) / 0.03);
      border: 1px solid rgb(var(--glass) / 0.08);
      border-radius: 24px;
      padding: 2rem 2.25rem;
      backdrop-filter: blur(20px);
      animation: scale-in 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
    }
    .logo {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.05rem;
      color: rgb(var(--stone-500));
      margin-bottom: 1.25rem;
    }
    .logo span { color: rgb(var(--accent)); }
    .file-icon {
      width: 48px; height: 48px;
      background: rgb(var(--accent) / 0.1);
      border: 1px solid rgb(var(--accent) / 0.2);
      border-radius: 14px;
      display: flex; align-items: center; justify-content: center;
      margin-bottom: 1rem;
    }
    .file-icon svg { color: rgb(var(--accent)); }
    .filename {
      font-size: 1.35rem;
      font-weight: 600;
      word-break: break-word;
      margin-bottom: 0.9rem;
      line-height: 1.4;
    }
    .meta {
      color: rgb(var(--stone-400));
      font-size: 0.9rem;
      margin-bottom: 1.5rem;
      display: flex;
      gap: 1.2rem;
      flex-wrap: wrap;
    }
    .meta span {
      display: flex; align-items: center; gap: 0.4rem;
    }
    .actions {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
    }
    .action {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      min-width: 9rem;
      border-radius: 12px;
      padding: 0.85rem 1.15rem;
      text-decoration: none;
      font-size: 1rem;
      font-weight: 600;
      transition: all 0.2s ease;
      border: 1px solid transparent;
      cursor: pointer;
      font-family: inherit;
    }
    .action-primary {
      background: rgb(var(--accent));
      color: rgb(var(--bg));
    }
    .action-primary:hover {
      background: rgb(var(--accent-hover));
      transform: translateY(-1px);
    }
    .action-secondary {
      background: rgb(var(--glass) / 0.04);
      color: rgb(var(--fg));
      border-color: rgb(var(--glass) / 0.12);
    }
    .action-secondary:hover:not(:disabled) {
      color: rgb(var(--accent));
      border-color: rgb(var(--accent));
    }
    .action-secondary:disabled {
      opacity: 0.72;
      cursor: progress;
    }
    .preview-shell {
      max-height: 0;
      opacity: 0;
      overflow: hidden;
      margin-top: 0;
      transition: max-height 0.5s cubic-bezier(0.23, 1, 0.32, 1), opacity 0.5s cubic-bezier(0.23, 1, 0.32, 1), margin-top 0.5s cubic-bezier(0.23, 1, 0.32, 1);
    }
    .preview-shell.is-open {
      opacity: 1;
      margin-top: 1.4rem;
    }
    .preview-shell.is-open.preview-kind-frame,
    .preview-shell.is-open.preview-kind-text,
    .preview-shell.is-open.preview-kind-pdf {
      max-height: 76vh;
    }
    .preview-shell.is-open.preview-kind-image,
    .preview-shell.is-open.preview-kind-svg {
      max-height: 82vh;
    }
    .preview-shell.is-open.preview-kind-video {
      max-height: 78vh;
    }
    .preview-shell.is-open.preview-kind-audio {
      max-height: 11rem;
    }
    .preview {
      min-height: 0;
      border: 1px solid rgb(var(--glass) / 0.08);
      border-radius: 18px;
      background: rgb(7 6 6);
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .preview img,
    .preview video,
    .preview audio,
    .preview iframe,
    .preview object {
      width: 100%;
      max-width: 100%;
      border: 0;
      display: block;
    }
    .preview img {
      width: auto;
      max-height: 78vh;
      object-fit: contain;
      margin: 0 auto;
    }
    .preview video,
    .preview iframe,
    .preview object {
      min-height: 70vh;
    }
    .preview audio {
      max-width: 720px;
      padding: 1.2rem 1rem;
    }
    .preview-empty {
      padding: 2rem;
      text-align: center;
      color: rgb(var(--stone-400));
      line-height: 1.6;
      max-width: 42rem;
    }
    @keyframes scale-in {
      from { opacity: 0; transform: scale(0.95); }
      to { opacity: 1; transform: scale(1); }
    }
    @media (max-width: 720px) {
      body { padding: 1rem 0.75rem; align-items: flex-start; }
      .card { padding: 1.25rem; }
      .action { width: 100%; }
      .preview video,
      .preview iframe,
      .preview object { min-height: 55vh; }
    }
  </style>
</head>
<body>
  <div class="bg-glow"><div class="glow-orb"></div></div>
  <div class="shell">
    <div class="card">
      <div class="logo"><span>f</span>share</div>
      <div class="file-icon">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
      </div>
      <div class="filename">${escapeHtml(filename)}</div>
      <div class="meta">
        <span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          ${formattedSize}
        </span>
        <span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          ${uploadDate}
        </span>
      </div>
      <div class="actions">
        <a href="${escapeHtml(downloadUrl)}" class="action action-primary">Download</a>
        ${previewKind ? `<button type="button" id="previewBtn" class="action action-secondary">Preview</button>` : ""}
      </div>
      ${previewKind ? `<div id="previewShell" class="preview-shell preview-kind-${previewKind}"><div id="previewFrame" class="preview"></div></div>` : ""}
    </div>
  </div>
  ${previewKind ? `<script>
    (() => {
      const shell = document.querySelector('.shell');
      const previewBtn = document.getElementById('previewBtn');
      const previewShell = document.getElementById('previewShell');
      const previewFrame = document.getElementById('previewFrame');
      const previewMarkup = ${JSON.stringify(previewMarkup)};
      let previewStarted = false;

      previewBtn.addEventListener('click', () => {
        if (previewStarted) return;
        previewStarted = true;
        previewBtn.disabled = true;
        previewBtn.textContent = 'Loading preview...';
        previewFrame.innerHTML = previewMarkup;
        requestAnimationFrame(() => {
          shell.classList.add('is-preview-open');
          previewShell.classList.add('is-open');
        });
        window.setTimeout(() => {
          previewBtn.textContent = 'Preview loaded';
        }, 500);
      });
    })();
  </script>` : ""}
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

  const sorted = [...manifest.files].sort((a, b) => a.path.localeCompare(b.path));
  const manifestJson = JSON.stringify(sorted).replace(/</g, "\\u003c").replace(/<\/script/gi, "<\\/script");
  const zipFilename = `shared-folder-${id}.zip`;

  const fileRows = sorted
    .map((f) => {
      const size = formatBytes(f.size);
      const encodedPath = f.path.split("/").map(encodeURIComponent).join("/");
      const previewHref = `/p/${id}/${encodedPath}`;
      const downloadHref = `/f/${id}/${encodedPath}?download=1`;
      const ext = f.path.includes(".") ? f.path.split(".").pop()!.toLowerCase() : "";
      const icon = fileIcon(ext);
      const depth = f.path.split("/").length - 1;
      const indent = depth > 0 ? `padding-left:${depth * 1.2}rem` : "";
      const name = f.path.split("/").pop()!;
      const dir = depth > 0 ? f.path.substring(0, f.path.length - name.length) : "";
      const previewAction = isPreviewableFile(f.contentType, f.path)
        ? `<a href="${escapeHtml(previewHref)}" class="file-action">Preview</a>`
        : "<span class=\"file-action file-action-disabled\">Preview</span>";
      return `<tr>
        <td><span class="icon">${icon}</span><a href="${escapeHtml(previewHref)}"${indent ? ` style="${indent}"` : ""}>${dir ? `<span class="dir">${escapeHtml(dir)}</span>` : ""}${escapeHtml(name)}</a></td>
        <td class="size">${size}</td>
        <td class="actions">${previewAction}<a href="${escapeHtml(downloadHref)}" class="file-action">Download</a></td>
      </tr>`;
    })
    .join("\n");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Shared Folder - fshare</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    :root {
      --bg: 12 10 9;
      --fg: 255 255 255;
      --accent: 251 191 36;
      --accent-hover: 252 211 77;
      --glass: 255 255 255;
      --stone-400: 168 162 158;
      --stone-500: 120 113 108;
    }
    body {
      font-family: 'Inter', system-ui, sans-serif;
      background: rgb(var(--bg));
      color: rgb(var(--fg));
      min-height: 100vh;
      display: flex;
      justify-content: center;
      padding: 3rem 1rem;
    }
    .bg-glow {
      position: fixed; inset: 0;
      pointer-events: none; z-index: 0; overflow: hidden;
    }
    .glow-orb {
      position: absolute; border-radius: 50%;
      filter: blur(100px); opacity: 0.06;
      width: 500px; height: 500px;
      background: rgb(var(--accent));
      top: -150px; left: 50%;
      transform: translateX(-50%);
    }
    .container {
      position: relative; z-index: 1;
      background: rgb(var(--glass) / 0.03);
      border: 1px solid rgb(var(--glass) / 0.08);
      border-radius: 24px;
      padding: 2rem 2.5rem;
      max-width: 860px;
      width: 100%;
      align-self: flex-start;
      backdrop-filter: blur(20px);
      animation: fade-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
    }
    .header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 0.5rem;
      flex-wrap: wrap;
    }
    .header-main {
      display: flex;
      align-items: baseline;
      gap: 1rem;
    }
    .logo {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1rem;
      color: rgb(var(--stone-500));
    }
    .logo span { color: rgb(var(--accent)); }
    .title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.3rem;
      font-weight: 600;
    }
    .download-zip-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      background: rgb(var(--accent));
      color: rgb(var(--bg));
      border: none;
      border-radius: 12px;
      padding: 0.75rem 1.1rem;
      font: inherit;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .download-zip-btn:hover:not(:disabled) {
      background: rgb(var(--accent-hover));
      transform: translateY(-1px);
    }
    .download-zip-btn:disabled {
      opacity: 0.7;
      cursor: progress;
    }
    .meta {
      color: rgb(var(--stone-400));
      font-size: 0.85rem;
      margin-bottom: 0.75rem;
      display: flex;
      gap: 1.5rem;
      flex-wrap: wrap;
    }
    .download-status {
      min-height: 1.25rem;
      color: rgb(var(--stone-400));
      font-size: 0.85rem;
      margin-bottom: 1rem;
    }
    table { width: 100%; border-collapse: collapse; }
    th {
      text-align: left;
      color: rgb(var(--stone-500));
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 0.6rem 0;
      border-bottom: 1px solid rgb(var(--glass) / 0.08);
    }
    tr { transition: background 0.15s; }
    tr:hover { background: rgb(var(--glass) / 0.03); }
    td {
      padding: 0.55rem 0;
      border-bottom: 1px solid rgb(var(--glass) / 0.04);
      font-size: 0.9rem;
      vertical-align: middle;
    }
    td:first-child { display: flex; align-items: center; gap: 0.5rem; }
    .icon { color: rgb(var(--stone-500)); font-size: 0.85rem; flex-shrink: 0; width: 1.2rem; text-align: center; }
    td a { color: rgb(var(--fg) / 0.9); text-decoration: none; transition: color 0.15s; }
    td a:hover { color: rgb(var(--accent)); }
    .dir { color: rgb(var(--stone-500)); }
    .size { text-align: right; color: rgb(var(--stone-500)); font-size: 0.85rem; font-variant-numeric: tabular-nums; white-space: nowrap; }
    th.size { text-align: right; }
    .actions {
      width: 1%;
      white-space: nowrap;
      text-align: right;
    }
    .file-action {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0.35rem 0.65rem;
      border: 1px solid rgb(var(--glass) / 0.12);
      border-radius: 999px;
      background: rgb(var(--glass) / 0.04);
      color: rgb(var(--fg) / 0.82);
      font-size: 0.76rem;
      margin-left: 0.45rem;
    }
    .file-action:hover {
      color: rgb(var(--bg));
      background: rgb(var(--accent));
      border-color: rgb(var(--accent));
    }
    .file-action-disabled {
      opacity: 0.45;
      pointer-events: none;
    }
    @keyframes fade-up {
      from { opacity: 0; transform: translateY(24px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @media (max-width: 720px) {
      .container { padding: 1.5rem; }
      .header { align-items: stretch; }
      .header-main { flex-direction: column; gap: 0.35rem; }
      .download-zip-btn { width: 100%; justify-content: center; }
      th.actions, td.actions { display: none; }
    }
  </style>
</head>
<body>
  <div class="bg-glow"><div class="glow-orb"></div></div>
  <div class="container">
    <div class="header">
      <div class="header-main">
        <span class="logo"><span>f</span>share</span>
        <span class="title">Shared Folder</span>
      </div>
      <button id="downloadZipBtn" class="download-zip-btn" type="button">Download ZIP</button>
    </div>
    <div class="meta">
      <span>${manifest.fileCount} files</span>
      <span>${totalSize}</span>
      <span>${uploadDate}</span>
    </div>
    <div id="downloadStatus" class="download-status"></div>
    <table>
      <thead><tr><th>Name</th><th class="size">Size</th><th class="actions">Actions</th></tr></thead>
      <tbody>${fileRows}</tbody>
    </table>
  </div>
  <script>
    (() => {
      const files = ${manifestJson};
      const folderId = ${JSON.stringify(id)};
      const zipFilename = ${JSON.stringify(zipFilename)};
      const button = document.getElementById('downloadZipBtn');
      const statusEl = document.getElementById('downloadStatus');
      let downloading = false;

      function setStatus(message) {
        statusEl.textContent = message;
      }

      function encodePath(path) {
        return path.split('/').map(encodeURIComponent).join('/');
      }

      function localFileHeader(entry) {
        const buf = new ArrayBuffer(30 + entry.nameBytes.length);
        const view = new DataView(buf);
        const out = new Uint8Array(buf);
        view.setUint32(0, 0x04034b50, true);
        view.setUint16(4, 20, true);
        view.setUint16(6, 0, true);
        view.setUint16(8, 0, true);
        view.setUint16(10, 0, true);
        view.setUint16(12, 0, true);
        view.setUint32(14, entry.crc, true);
        view.setUint32(18, entry.compressedSize, true);
        view.setUint32(22, entry.uncompressedSize, true);
        view.setUint16(26, entry.nameBytes.length, true);
        view.setUint16(28, 0, true);
        out.set(entry.nameBytes, 30);
        return out;
      }

      function centralDirHeader(entry) {
        const buf = new ArrayBuffer(46 + entry.nameBytes.length);
        const view = new DataView(buf);
        const out = new Uint8Array(buf);
        view.setUint32(0, 0x02014b50, true);
        view.setUint16(4, 20, true);
        view.setUint16(6, 20, true);
        view.setUint16(8, 0, true);
        view.setUint16(10, 0, true);
        view.setUint16(12, 0, true);
        view.setUint16(14, 0, true);
        view.setUint32(16, entry.crc, true);
        view.setUint32(20, entry.compressedSize, true);
        view.setUint32(24, entry.uncompressedSize, true);
        view.setUint16(28, entry.nameBytes.length, true);
        view.setUint16(30, 0, true);
        view.setUint16(32, 0, true);
        view.setUint16(34, 0, true);
        view.setUint16(36, 0, true);
        view.setUint32(38, 0, true);
        view.setUint32(42, entry.offset, true);
        out.set(entry.nameBytes, 46);
        return out;
      }

      function endOfCentralDir(count, cdSize, cdOffset) {
        const buf = new ArrayBuffer(22);
        const view = new DataView(buf);
        view.setUint32(0, 0x06054b50, true);
        view.setUint16(4, 0, true);
        view.setUint16(6, 0, true);
        view.setUint16(8, count, true);
        view.setUint16(10, count, true);
        view.setUint32(12, cdSize, true);
        view.setUint32(16, cdOffset, true);
        view.setUint16(20, 0, true);
        return new Uint8Array(buf);
      }

      const crc32Table = new Uint32Array(256);
      for (let i = 0; i < 256; i++) {
        let c = i;
        for (let j = 0; j < 8; j++) {
          c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        }
        crc32Table[i] = c >>> 0;
      }

      function crc32(data) {
        let crc = 0xFFFFFFFF;
        for (let i = 0; i < data.length; i++) {
          crc = (crc >>> 8) ^ crc32Table[(crc ^ data[i]) & 0xFF];
        }
        return (crc ^ 0xFFFFFFFF) >>> 0;
      }

      async function buildZipBlob() {
        const encoder = new TextEncoder();
        const entries = [];
        let offset = 0;
        let totalFetched = 0;

        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          setStatus('Fetching ' + (i + 1) + '/' + files.length + ': ' + file.path);
          const response = await fetch('/f/' + folderId + '/' + encodePath(file.path) + '?download=1');
          if (!response.ok) {
            throw new Error('Failed to fetch ' + file.path + ' (' + response.status + ')');
          }
          const data = new Uint8Array(await response.arrayBuffer());
          totalFetched += data.byteLength;
          setStatus('Packing ' + (i + 1) + '/' + files.length + ' · ' + Math.round((totalFetched / Math.max(1, ${manifest.totalSize})) * 100) + '%');

          const nameBytes = encoder.encode(file.path);
          const entry = {
            nameBytes,
            crc: crc32(data),
            compressedSize: data.byteLength,
            uncompressedSize: data.byteLength,
            offset,
            data,
          };
          entries.push(entry);
          offset += 30 + nameBytes.length + data.byteLength;
        }

        const parts = [];
        for (const entry of entries) {
          parts.push(localFileHeader(entry));
          parts.push(entry.data);
        }

        const cdOffset = offset;
        let cdSize = 0;
        for (const entry of entries) {
          const header = centralDirHeader(entry);
          parts.push(header);
          cdSize += header.byteLength;
        }
        parts.push(endOfCentralDir(entries.length, cdSize, cdOffset));

        return new Blob(parts, { type: 'application/zip' });
      }

      button.addEventListener('click', async () => {
        if (downloading || files.length === 0) return;
        downloading = true;
        button.disabled = true;

        try {
          setStatus('Preparing ZIP...');
          const blob = await buildZipBlob();
          const href = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = href;
          link.download = zipFilename;
          document.body.appendChild(link);
          link.click();
          link.remove();
          setTimeout(() => URL.revokeObjectURL(href), 60000);
          setStatus('ZIP ready. Download started.');
        } catch (error) {
          setStatus(error instanceof Error ? error.message : 'Failed to prepare ZIP');
        } finally {
          downloading = false;
          button.disabled = false;
        }
      });
    })();
  </script>
</body>
</html>`;
}

export function folderFilePreviewPageHtml(
  path: string,
  size: number,
  contentType: string,
  previewUrl: string,
  downloadUrl: string,
  backUrl: string,
): string {
  const previewKind = getPreviewKind(contentType, path);
  const previewable = previewKind !== null;
  const previewMarkup = previewKind ? renderPreviewMarkupForKind(previewKind, previewUrl) : renderUnavailablePreviewMarkup();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(path)} - fshare preview</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    :root {
      --bg: 12 10 9;
      --fg: 255 255 255;
      --accent: 251 191 36;
      --accent-hover: 252 211 77;
      --glass: 255 255 255;
      --stone-400: 168 162 158;
      --stone-500: 120 113 108;
    }
    body {
      font-family: 'Inter', system-ui, sans-serif;
      background: rgb(var(--bg));
      color: rgb(var(--fg));
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem 1rem;
    }
    .shell {
      max-width: 1100px;
      margin: 0 auto;
    }
    .card {
      background: rgb(var(--glass) / 0.03);
      border: 1px solid rgb(var(--glass) / 0.08);
      border-radius: 24px;
      padding: 1.5rem;
      backdrop-filter: blur(20px);
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      margin-bottom: 1.25rem;
      flex-wrap: wrap;
    }
    .logo {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1rem;
      color: rgb(var(--stone-500));
      margin-bottom: 0.55rem;
    }
    .logo span { color: rgb(var(--accent)); }
    .title {
      font-size: 1.2rem;
      font-weight: 600;
      line-height: 1.45;
      word-break: break-word;
      margin-bottom: 0.55rem;
    }
    .meta {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
      color: rgb(var(--stone-400));
      font-size: 0.88rem;
    }
    .actions {
      display: flex;
      gap: 0.7rem;
      flex-wrap: wrap;
    }
    .action {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 9rem;
      padding: 0.8rem 1rem;
      border-radius: 12px;
      text-decoration: none;
      font-weight: 600;
      transition: all 0.2s ease;
    }
    .action-primary {
      background: rgb(var(--accent));
      color: rgb(var(--bg));
    }
    .action-primary:hover { background: rgb(var(--accent-hover)); }
    .action-secondary {
      border: 1px solid rgb(var(--glass) / 0.12);
      color: rgb(var(--fg));
      background: rgb(var(--glass) / 0.04);
    }
    .action-secondary:hover {
      border-color: rgb(var(--accent));
      color: rgb(var(--accent));
    }
    .preview {
      min-height: 60vh;
      border: 1px solid rgb(var(--glass) / 0.08);
      border-radius: 18px;
      background: rgb(7 6 6);
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .preview img,
    .preview video,
    .preview audio,
    .preview iframe,
    .preview object {
      width: 100%;
      max-width: 100%;
      border: 0;
      display: block;
    }
    .preview img {
      width: auto;
      max-height: 78vh;
      object-fit: contain;
    }
    .preview video,
    .preview iframe,
    .preview object {
      min-height: 70vh;
    }
    .preview audio {
      max-width: 720px;
      padding: 0 1rem;
    }
    .preview-empty {
      padding: 2rem;
      text-align: center;
      color: rgb(var(--stone-400));
      line-height: 1.6;
      max-width: 42rem;
    }
    @media (max-width: 720px) {
      .card { padding: 1rem; }
      .action { width: 100%; }
      .preview video,
      .preview iframe,
      .preview object { min-height: 55vh; }
    }
  </style>
</head>
<body>
  <div class="shell">
    <div class="card">
      <div class="header">
        <div>
          <div class="logo"><span>f</span>share preview</div>
          <div class="title">${escapeHtml(path)}</div>
          <div class="meta">
            <span>${formatBytes(size)}</span>
            <span>${escapeHtml(contentType || 'application/octet-stream')}</span>
          </div>
        </div>
        <div class="actions">
          <a href="${escapeHtml(downloadUrl)}" class="action action-primary">Download</a>
          <a href="${escapeHtml(backUrl)}" class="action action-secondary">Back</a>
        </div>
      </div>
      <div class="preview">${previewMarkup}</div>
    </div>
  </div>
</body>
</html>`;
}

function getPreviewKind(contentType: string, path: string): "image" | "video" | "audio" | "pdf" | "svg" | "text" | null {
  const type = (contentType || '').toLowerCase();
  if (type.startsWith('image/') && type !== 'image/svg+xml') return 'image';
  if (type.startsWith('video/')) return 'video';
  if (type.startsWith('audio/')) return 'audio';
  if (type === 'application/pdf') return 'pdf';
  if (type === 'image/svg+xml') return 'svg';
  if (type.startsWith('text/')) return 'text';
  if (type === 'application/json' || type === 'application/xml') return 'text';
  const ext = path.includes('.') ? path.slice(path.lastIndexOf('.')).toLowerCase() : '';
  if (['.md', '.txt', '.json', '.xml', '.svg', '.html', '.htm', '.css', '.js', '.mjs', '.ts', '.tsx', '.jsx', '.py', '.rs', '.go', '.java', '.c', '.cpp', '.h', '.sh', '.toml', '.yaml', '.yml', '.csv', '.log'].includes(ext)) {
    return ext === '.svg' ? 'svg' : 'text';
  }
  return null;
}

function isPreviewableFile(contentType: string, path: string): boolean {
  return getPreviewKind(contentType, path) !== null;
}

function renderUnavailablePreviewMarkup(): string {
  return `<div class="preview-empty">Preview isn’t available for this file type yet. Use Download to save the file locally.</div>`;
}

function renderPreviewMarkupForKind(previewKind: "image" | "video" | "audio" | "pdf" | "svg" | "text", previewUrl: string): string {
  if (previewKind === 'image') {
    return `<img src="${escapeHtml(previewUrl)}" alt="Preview">`;
  }
  if (previewKind === 'video') {
    return `<video controls preload="metadata" src="${escapeHtml(previewUrl)}"></video>`;
  }
  if (previewKind === 'audio') {
    return `<audio controls preload="metadata" src="${escapeHtml(previewUrl)}"></audio>`;
  }
  if (previewKind === 'pdf') {
    return `<iframe src="${escapeHtml(previewUrl)}" title="PDF preview"></iframe>`;
  }
  if (previewKind === 'svg') {
    return `<img src="${escapeHtml(previewUrl)}" alt="SVG preview">`;
  }
  return `<iframe sandbox src="${escapeHtml(previewUrl)}" title="File preview"></iframe>`;
}

function renderPreviewMarkup(contentType: string, previewUrl: string, previewable: boolean): string {
  if (!previewable) {
    return renderUnavailablePreviewMarkup();
  }

  const previewKind = getPreviewKind(contentType, previewUrl);
  return previewKind ? renderPreviewMarkupForKind(previewKind, previewUrl) : renderUnavailablePreviewMarkup();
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
