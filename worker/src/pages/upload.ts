import { escapeHtml } from "./escape";

export function uploadPageHtml(email: string, logoutUrl: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Upload - fshare</title>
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
      --green: 52 211 153;
      --green-dark: 6 95 70;
      --red: 252 165 165;
      --red-dark: 127 29 29;
    }

    body {
      font-family: 'Inter', system-ui, sans-serif;
      background: rgb(var(--bg));
      color: rgb(var(--fg));
      min-height: 100vh;
      display: flex;
      justify-content: center;
      padding: 2rem 1rem;
    }

    .bg-glow {
      position: fixed; inset: 0;
      pointer-events: none; z-index: 0; overflow: hidden;
    }
    .glow-orb {
      position: absolute; border-radius: 50%;
      filter: blur(100px); opacity: 0.06;
    }
    .glow-orb-1 {
      width: 500px; height: 500px;
      background: rgb(var(--accent));
      top: -200px; right: -100px;
    }
    .glow-orb-2 {
      width: 350px; height: 350px;
      background: rgb(var(--accent));
      bottom: 5%; left: -80px;
      opacity: 0.04;
    }

    .container {
      width: 100%;
      max-width: 640px;
      align-self: flex-start;
      position: relative;
      z-index: 1;
      animation: fade-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    .header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      margin-bottom: 2rem;
    }
    .header h1 {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.6rem;
      font-weight: 700;
    }
    .header h1 .accent { color: rgb(var(--accent)); }
    .header h1 span.sub {
      color: rgb(var(--stone-500));
      font-family: 'Inter', system-ui, sans-serif;
      font-weight: 400;
      font-size: 1rem;
      margin-left: 0.5rem;
    }
    .user-info { color: rgb(var(--stone-500)); font-size: 0.85rem; }
    .user-info a {
      color: rgb(var(--accent));
      text-decoration: none;
      transition: color 0.15s;
    }
    .user-info a:hover { color: rgb(var(--accent-hover)); }

    /* Tabs */
    .tabs {
      display: flex;
      gap: 0.25rem;
      margin-bottom: 1.25rem;
      background: rgb(var(--glass) / 0.03);
      border-radius: 14px;
      padding: 0.3rem;
      border: 1px solid rgb(var(--glass) / 0.08);
      backdrop-filter: blur(12px);
    }
    .tab {
      flex: 1;
      padding: 0.6rem 0.75rem;
      background: none;
      border: none;
      color: rgb(var(--stone-400));
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 0.85rem;
      font-weight: 500;
      cursor: pointer;
      border-radius: 10px;
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .tab:hover { color: rgb(var(--fg) / 0.8); }
    .tab.active {
      background: rgb(var(--glass) / 0.08);
      color: rgb(var(--fg));
      box-shadow: 0 1px 3px rgb(0 0 0 / 0.2);
    }

    /* Dropzone */
    .dropzone {
      background: rgb(var(--glass) / 0.02);
      border: 2px dashed rgb(var(--glass) / 0.12);
      border-radius: 20px;
      padding: 3.5rem 2rem;
      text-align: center;
      cursor: pointer;
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
      backdrop-filter: blur(12px);
    }
    .dropzone:hover {
      border-color: rgb(var(--accent) / 0.4);
      background: rgb(var(--accent) / 0.03);
    }
    .dropzone.drag-over {
      border-color: rgb(var(--accent) / 0.6);
      background: rgb(var(--accent) / 0.06);
      transform: scale(1.01);
    }
    .dropzone .drop-icon {
      width: 56px; height: 56px;
      margin: 0 auto 1rem;
      background: rgb(var(--accent) / 0.1);
      border: 1px solid rgb(var(--accent) / 0.2);
      border-radius: 16px;
      display: flex; align-items: center; justify-content: center;
    }
    .dropzone .drop-icon svg { color: rgb(var(--accent)); }
    .dropzone p { color: rgb(var(--stone-400)); margin-bottom: 0.5rem; font-size: 0.95rem; }
    .dropzone p:last-child { margin-bottom: 0; }
    .dropzone .browse-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      margin-top: 1rem;
      padding: 0.6rem 1.5rem;
      background: rgb(var(--glass) / 0.06);
      color: rgb(var(--fg) / 0.8);
      border: 1px solid rgb(var(--glass) / 0.12);
      border-radius: 10px;
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 0.85rem;
      cursor: pointer;
      transition: all 0.2s;
    }
    .dropzone .browse-btn:hover {
      background: rgb(var(--glass) / 0.1);
      border-color: rgb(var(--glass) / 0.2);
    }

    /* File list */
    .file-list {
      background: rgb(var(--glass) / 0.03);
      border: 1px solid rgb(var(--glass) / 0.08);
      border-radius: 16px;
      margin-top: 1rem;
      max-height: 300px;
      overflow-y: auto;
      backdrop-filter: blur(12px);
    }
    .file-list table { width: 100%; border-collapse: collapse; }
    .file-list th {
      text-align: left;
      color: rgb(var(--stone-500));
      font-size: 0.7rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      padding: 0.7rem 1.25rem;
      border-bottom: 1px solid rgb(var(--glass) / 0.08);
      position: sticky;
      top: 0;
      background: rgb(var(--bg));
    }
    .file-list th.size { text-align: right; }
    .file-list td {
      padding: 0.45rem 1.25rem;
      font-size: 0.85rem;
      border-bottom: 1px solid rgb(var(--glass) / 0.04);
    }
    .file-list td.path { color: rgb(var(--fg) / 0.75); word-break: break-all; }
    .file-list td.size { text-align: right; color: rgb(var(--stone-500)); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .file-list .summary {
      padding: 0.7rem 1.25rem;
      color: rgb(var(--stone-400));
      font-size: 0.8rem;
      border-top: 1px solid rgb(var(--glass) / 0.08);
      display: flex;
      justify-content: space-between;
    }

    /* Controls */
    .controls {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-top: 1rem;
    }
    .controls label { color: rgb(var(--stone-400)); font-size: 0.85rem; white-space: nowrap; }
    .controls select {
      padding: 0.5rem 0.75rem;
      background: rgb(var(--glass) / 0.05);
      border: 1px solid rgb(var(--glass) / 0.12);
      border-radius: 10px;
      color: rgb(var(--fg));
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 0.85rem;
      outline: none;
      transition: border-color 0.15s;
    }
    .controls select:focus { border-color: rgb(var(--accent) / 0.5); }

    .upload-btn {
      margin-left: auto;
      padding: 0.6rem 1.75rem;
      background: rgb(var(--accent));
      color: rgb(var(--bg));
      border: none;
      border-radius: 10px;
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 0.9rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .upload-btn:hover {
      background: rgb(var(--accent-hover));
      transform: translateY(-1px);
      box-shadow: 0 4px 16px rgb(var(--accent) / 0.2);
    }
    .upload-btn:disabled {
      background: rgb(var(--glass) / 0.1);
      color: rgb(var(--stone-500));
      cursor: not-allowed;
      transform: none;
      box-shadow: none;
    }

    .clear-btn {
      padding: 0.6rem 1.25rem;
      background: none;
      color: rgb(var(--stone-400));
      border: 1px solid rgb(var(--glass) / 0.12);
      border-radius: 10px;
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 0.85rem;
      cursor: pointer;
      transition: all 0.15s;
    }
    .clear-btn:hover {
      background: rgb(var(--glass) / 0.06);
      color: rgb(var(--fg) / 0.8);
      border-color: rgb(var(--glass) / 0.2);
    }

    /* Progress */
    .progress-section {
      background: rgb(var(--glass) / 0.03);
      border: 1px solid rgb(var(--glass) / 0.08);
      border-radius: 16px;
      padding: 1.5rem;
      margin-top: 1rem;
      backdrop-filter: blur(12px);
    }
    .progress-bar {
      width: 100%;
      height: 6px;
      background: rgb(var(--glass) / 0.08);
      border-radius: 3px;
      overflow: hidden;
      margin-bottom: 0.75rem;
    }
    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, rgb(var(--accent)), rgb(var(--accent-hover)));
      border-radius: 3px;
      transition: width 0.15s;
      width: 0%;
    }
    .progress-text { font-size: 0.8rem; color: rgb(var(--stone-400)); }
    .progress-meta {
      margin-top: 0.4rem;
      font-size: 0.78rem;
      color: rgb(var(--stone-500));
      font-variant-numeric: tabular-nums;
    }
    .progress-status { font-size: 0.85rem; color: rgb(var(--fg) / 0.75); margin-bottom: 0.6rem; }

    /* Results */
    .results {
      background: rgb(var(--glass) / 0.03);
      border: 1px solid rgb(var(--green) / 0.15);
      border-radius: 16px;
      padding: 1.5rem;
      margin-top: 1rem;
      backdrop-filter: blur(12px);
    }
    .results h3 {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.1rem;
      font-weight: 600;
      margin-bottom: 1rem;
      color: rgb(var(--green));
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .result-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.6rem 0;
      border-bottom: 1px solid rgb(var(--glass) / 0.04);
    }
    .result-item:last-child { border-bottom: none; }
    .result-item a {
      color: rgb(var(--accent));
      text-decoration: none;
      font-size: 0.85rem;
      word-break: break-all;
      flex: 1;
      transition: color 0.15s;
    }
    .result-item a:hover { color: rgb(var(--accent-hover)); }
    .copy-btn {
      padding: 0.35rem 0.75rem;
      background: rgb(var(--glass) / 0.06);
      color: rgb(var(--stone-400));
      border: 1px solid rgb(var(--glass) / 0.12);
      border-radius: 8px;
      font-family: 'Inter', system-ui, sans-serif;
      font-size: 0.75rem;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.15s;
    }
    .copy-btn:hover {
      background: rgb(var(--glass) / 0.1);
      color: rgb(var(--fg) / 0.8);
    }
    .copy-btn.copied {
      background: rgb(var(--green-dark));
      color: rgb(var(--green));
      border-color: rgb(var(--green-dark));
    }

    /* Error */
    .error-msg {
      background: rgb(var(--red-dark) / 0.5);
      border: 1px solid rgb(var(--red-dark));
      color: rgb(var(--red));
      padding: 0.85rem 1.25rem;
      border-radius: 14px;
      font-size: 0.85rem;
      margin-top: 1rem;
      backdrop-filter: blur(12px);
    }

    .hidden { display: none !important; }

    @keyframes fade-up {
      from { opacity: 0; transform: translateY(24px); }
      to { opacity: 1; transform: translateY(0); }
    }
  </style>
</head>
<body>
  <div class="bg-glow">
    <div class="glow-orb glow-orb-1"></div>
    <div class="glow-orb glow-orb-2"></div>
  </div>

  <div class="container">
    <div class="header">
      <h1><span class="accent">f</span>share<span class="sub">upload</span></h1>
      <div class="user-info">
        ${escapeHtml(email)} &middot; <a href="${escapeHtml(logoutUrl)}">logout</a>
      </div>
    </div>

    <div class="tabs" id="tabs">
      <button class="tab active" data-mode="files">Files</button>
      <button class="tab" data-mode="folder">Folder</button>
      <button class="tab" data-mode="zip">Folder as ZIP</button>
    </div>

    <div class="dropzone" id="dropzone">
      <div class="drop-icon">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
      </div>
      <p id="dropLabel">Drop files here, or click to browse</p>
      <p style="font-size:0.8rem;color:rgb(var(--stone-500))" id="dropHint">Supports files up to any size</p>
      <button class="browse-btn" id="browseBtn">Browse Files</button>
      <input type="file" id="fileInput" multiple hidden>
      <input type="file" id="folderInput" webkitdirectory hidden>
    </div>

    <div class="file-list hidden" id="fileList">
      <table>
        <thead><tr><th>File</th><th class="size">Size</th></tr></thead>
        <tbody id="fileListBody"></tbody>
      </table>
      <div class="summary" id="fileListSummary"></div>
    </div>

    <div class="controls hidden" id="controls">
      <label for="expiry">Expires in:</label>
      <select id="expiry">
        <option value="1">1 hour</option>
        <option value="6">6 hours</option>
        <option value="12">12 hours</option>
        <option value="24" selected>24 hours</option>
        <option value="48">2 days</option>
        <option value="168">7 days</option>
      </select>
      <button class="clear-btn" id="clearBtn">Clear</button>
      <button class="upload-btn" id="uploadBtn">Upload</button>
    </div>

    <div class="progress-section hidden" id="progressSection">
      <div class="progress-status" id="progressStatus">Preparing...</div>
      <div class="progress-bar"><div class="progress-fill" id="progressFill"></div></div>
      <div class="progress-text" id="progressText">0%</div>
      <div class="progress-meta" id="progressMeta">Speed 0 B/s · ETA calculating…</div>
    </div>

    <div class="results hidden" id="results">
      <h3>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        Upload complete
      </h3>
      <div id="resultLinks"></div>
    </div>

    <div class="error-msg hidden" id="errorMsg"></div>
  </div>

<script>
(function() {
  'use strict';

  // --- Constants ---
  const SIMPLE_LIMIT = 95 * 1024 * 1024;
  const PART_SIZE = 10 * 1024 * 1024;
  const INITIAL_CONCURRENT = 8;
  const MAX_CONCURRENT = 16;
  const CONCURRENCY_RAMP_EVERY_PARTS = 2;
  const CONCURRENCY_RAMP_INTERVAL_MS = 750;

  // --- State ---
  let mode = 'files';
  let selectedFiles = []; // [{file: File, path: string}]
  let uploading = false;

  // --- DOM ---
  const $tabs = document.getElementById('tabs');
  const $dropzone = document.getElementById('dropzone');
  const $dropLabel = document.getElementById('dropLabel');
  const $dropHint = document.getElementById('dropHint');
  const $browseBtn = document.getElementById('browseBtn');
  const $fileInput = document.getElementById('fileInput');
  const $folderInput = document.getElementById('folderInput');
  const $fileList = document.getElementById('fileList');
  const $fileListBody = document.getElementById('fileListBody');
  const $fileListSummary = document.getElementById('fileListSummary');
  const $controls = document.getElementById('controls');
  const $expiry = document.getElementById('expiry');
  const $clearBtn = document.getElementById('clearBtn');
  const $uploadBtn = document.getElementById('uploadBtn');
  const $progressSection = document.getElementById('progressSection');
  const $progressStatus = document.getElementById('progressStatus');
  const $progressFill = document.getElementById('progressFill');
  const $progressText = document.getElementById('progressText');
  const $progressMeta = document.getElementById('progressMeta');
  const $results = document.getElementById('results');
  const $resultLinks = document.getElementById('resultLinks');
  const $errorMsg = document.getElementById('errorMsg');

  // --- Helpers ---
  function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
    return (bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1) + ' ' + units[i];
  }

  function formatRate(bytesPerSecond) {
    if (!Number.isFinite(bytesPerSecond) || bytesPerSecond <= 0) return '0 B/s';
    return formatBytes(bytesPerSecond) + '/s';
  }

  function formatDuration(seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0) return 'calculating…';
    if (seconds < 1) return '<1s';

    const totalSeconds = Math.ceil(seconds);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    if (hours > 0) return hours + 'h ' + String(minutes).padStart(2, '0') + 'm';
    if (minutes > 0) return minutes + 'm ' + String(secs).padStart(2, '0') + 's';
    return secs + 's';
  }

  function show(el) { el.classList.remove('hidden'); }
  function hide(el) { el.classList.add('hidden'); }

  function setError(msg) {
    $errorMsg.textContent = msg;
    show($errorMsg);
  }

  function clearError() { hide($errorMsg); }

  // --- Mode switching ---
  $tabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab');
    if (!btn || uploading) return;
    $tabs.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    mode = btn.dataset.mode;
    updateDropLabel();
    clearSelection();
  });

  function updateDropLabel() {
    if (mode === 'files') {
      $dropLabel.textContent = 'Drop files here, or click to browse';
      $dropHint.textContent = 'Supports files up to any size';
    } else {
      $dropLabel.textContent = 'Drop a folder here, or click to browse';
      $dropHint.textContent = mode === 'zip' ? 'Folder will be compressed as ZIP' : 'All files in the folder will be uploaded';
    }
  }

  // --- File selection ---
  $browseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (uploading) return;
    if (mode === 'files') {
      $fileInput.click();
    } else {
      $folderInput.click();
    }
  });

  $dropzone.addEventListener('click', () => {
    if (uploading) return;
    if (mode === 'files') {
      $fileInput.click();
    } else {
      $folderInput.click();
    }
  });

  $fileInput.addEventListener('change', () => {
    const files = Array.from($fileInput.files);
    if (files.length === 0) return;
    selectedFiles = files.map(f => ({ file: f, path: f.name }));
    renderFileList();
    $fileInput.value = '';
  });

  $folderInput.addEventListener('change', () => {
    const files = Array.from($folderInput.files);
    if (files.length === 0) return;
    selectedFiles = files.map(f => ({ file: f, path: f.webkitRelativePath || f.name }));
    renderFileList();
    $folderInput.value = '';
  });

  // --- Drag & drop ---
  $dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    $dropzone.classList.add('drag-over');
  });
  $dropzone.addEventListener('dragleave', () => {
    $dropzone.classList.remove('drag-over');
  });
  $dropzone.addEventListener('drop', async (e) => {
    e.preventDefault();
    $dropzone.classList.remove('drag-over');
    if (uploading) return;

    const items = Array.from(e.dataTransfer.items || []);
    const entries = items.map(i => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean);

    if (entries.length > 0 && (mode === 'folder' || mode === 'zip')) {
      // Try to traverse directories
      const files = [];
      for (const entry of entries) {
        await traverseEntry(entry, '', files);
      }
      if (files.length > 0) {
        selectedFiles = files;
        renderFileList();
        return;
      }
    }

    // Fallback: regular file list
    const dtFiles = Array.from(e.dataTransfer.files);
    if (dtFiles.length > 0) {
      if (mode === 'files') {
        selectedFiles = dtFiles.map(f => ({ file: f, path: f.name }));
      } else {
        // Dropped files without directory info
        selectedFiles = dtFiles.map(f => ({ file: f, path: f.webkitRelativePath || f.name }));
      }
      renderFileList();
    }
  });

  async function traverseEntry(entry, basePath, result) {
    if (entry.isFile) {
      const file = await new Promise((resolve, reject) => entry.file(resolve, reject));
      const path = basePath ? basePath + '/' + entry.name : entry.name;
      result.push({ file, path });
    } else if (entry.isDirectory) {
      const dirPath = basePath ? basePath + '/' + entry.name : entry.name;
      const reader = entry.createReader();
      let entries = [];
      // readEntries may not return all entries at once
      let batch;
      do {
        batch = await new Promise((resolve, reject) => reader.readEntries(resolve, reject));
        entries = entries.concat(batch);
      } while (batch.length > 0);
      for (const child of entries) {
        await traverseEntry(child, dirPath, result);
      }
    }
  }

  // --- File list rendering ---
  function renderFileList() {
    if (selectedFiles.length === 0) {
      hide($fileList);
      hide($controls);
      return;
    }
    clearError();

    const totalSize = selectedFiles.reduce((s, f) => s + f.file.size, 0);
    $fileListBody.innerHTML = selectedFiles.map(f =>
      '<tr><td class="path">' + escapeH(f.path) + '</td><td class="size">' + formatBytes(f.file.size) + '</td></tr>'
    ).join('');
    $fileListSummary.textContent = selectedFiles.length + ' file' + (selectedFiles.length !== 1 ? 's' : '') + ' \\u00B7 ' + formatBytes(totalSize);

    show($fileList);
    show($controls);
    hide($progressSection);
    hide($results);
  }

  function escapeH(s) {
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  // --- Clear ---
  $clearBtn.addEventListener('click', clearSelection);
  function clearSelection() {
    selectedFiles = [];
    hide($fileList);
    hide($controls);
    stopProgressTicker();
    hide($progressSection);
    hide($results);
    clearError();
  }

  // --- Upload ---
  $uploadBtn.addEventListener('click', startUpload);

  async function startUpload() {
    if (uploading || selectedFiles.length === 0) return;
    uploading = true;
    clearError();
    $uploadBtn.disabled = true;
    show($progressSection);
    hide($results);

    const expireHours = parseInt($expiry.value, 10);

    try {
      if (mode === 'files') {
        await uploadFiles(expireHours);
      } else if (mode === 'folder') {
        await uploadFolder(expireHours);
      } else if (mode === 'zip') {
        await uploadFolderAsZip(expireHours);
      }
    } catch (err) {
      setError('Upload failed: ' + (err.message || err));
    } finally {
      stopProgressTicker();
      uploading = false;
      $uploadBtn.disabled = false;
    }
  }

  // --- Progress ---
  let totalBytes = 0;
  let uploadedBytes = 0;
  let activeTransfers = 0;
  let progressSamples = [];
  let progressTicker = null;

  function resetProgress(total) {
    totalBytes = total;
    uploadedBytes = 0;
    activeTransfers = 0;
    progressSamples = [];
    recordProgressSample();
    startProgressTicker();
    updateProgress(0);
  }

  function stopProgressTicker() {
    if (progressTicker !== null) {
      clearInterval(progressTicker);
      progressTicker = null;
    }
  }

  function startProgressTicker() {
    stopProgressTicker();
    progressTicker = setInterval(() => {
      pruneProgressSamples(performance.now());
      updateProgress(uploadedBytes);
    }, 250);
  }

  function pruneProgressSamples(now) {
    const cutoff = now - 10000;
    while (progressSamples.length > 1 && progressSamples[0].time < cutoff) {
      progressSamples.shift();
    }
  }

  function recordProgressSample() {
    const now = performance.now();
    progressSamples.push({ time: now, bytes: uploadedBytes });
    pruneProgressSamples(now);
  }

  function addProgress(bytes) {
    if (!bytes || bytes <= 0) return;
    uploadedBytes += bytes;
    recordProgressSample();
    updateProgress(uploadedBytes);
  }

  function setActiveTransfers(count) {
    activeTransfers = Math.max(0, count);
    updateProgress(uploadedBytes);
  }

  function adjustActiveTransfers(delta) {
    setActiveTransfers(activeTransfers + delta);
  }

  function currentBytesPerSecond() {
    if (progressSamples.length === 0) return 0;

    const now = performance.now();
    pruneProgressSamples(now);
    const windowStart = now - 4000;
    let baseline = progressSamples[0];

    for (let i = progressSamples.length - 1; i >= 0; i--) {
      if (progressSamples[i].time <= windowStart) {
        baseline = progressSamples[i];
        break;
      }
    }

    const elapsedSeconds = (now - baseline.time) / 1000;
    const transferred = uploadedBytes - baseline.bytes;
    if (elapsedSeconds <= 0 || transferred <= 0) return 0;
    return transferred / elapsedSeconds;
  }

  function updateProgress(current) {
    const pct = totalBytes > 0 ? Math.min(100, (current / totalBytes) * 100) : 0;
    $progressFill.style.width = pct.toFixed(1) + '%';
    $progressText.textContent = pct.toFixed(0) + '% \u00B7 ' + formatBytes(current) + ' / ' + formatBytes(totalBytes);

    const bytesPerSecond = currentBytesPerSecond();
    const remainingBytes = Math.max(0, totalBytes - current);
    const eta = current >= totalBytes && totalBytes > 0
      ? 'done'
      : bytesPerSecond > 0
        ? formatDuration(remainingBytes / bytesPerSecond)
        : 'calculating…';
    const transferLabel = activeTransfers === 1 ? '1 active transfer' : activeTransfers + ' active transfers';
    $progressMeta.textContent = 'Speed ' + formatRate(bytesPerSecond) + ' · ETA ' + eta + ' · ' + transferLabel;
  }

  function setStatus(text) {
    $progressStatus.textContent = text;
  }

  async function xhrJsonUpload(method, url, body, options) {
    options = options || {};
    const headers = options.headers || {};
    const countAsActiveTransfer = options.countAsActiveTransfer !== false;

    const xhr = new XMLHttpRequest();
    return new Promise((resolve, reject) => {
      xhr.open(method, url);
      for (const [name, value] of Object.entries(headers)) {
        xhr.setRequestHeader(name, value);
      }

      let prevLoaded = 0;
      let finalized = false;
      const finalize = () => {
        if (finalized) return;
        finalized = true;
        if (countAsActiveTransfer) adjustActiveTransfers(-1);
      };

      if (countAsActiveTransfer) adjustActiveTransfers(1);

      xhr.upload.addEventListener('progress', (e) => {
        if (!e.lengthComputable) return;
        const delta = e.loaded - prevLoaded;
        prevLoaded = e.loaded;
        if (delta > 0) addProgress(delta);
      });

      xhr.onload = () => {
        finalize();
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve(JSON.parse(xhr.responseText));
          } catch {
            resolve({});
          }
          return;
        }

        let msg = 'Upload failed (' + xhr.status + ')';
        try { msg = JSON.parse(xhr.responseText).error || msg; } catch {}
        reject(new Error(msg));
      };

      xhr.onerror = () => {
        finalize();
        reject(new Error('Network error'));
      };

      xhr.onabort = () => {
        finalize();
        reject(new Error('Upload aborted'));
      };

      xhr.send(body);
    });
  }

  function uploadMultipartParts(totalParts, uploadPart, onPartComplete) {
    return new Promise((resolve, reject) => {
      const parts = [];
      const maxConcurrency = Math.min(MAX_CONCURRENT, totalParts);
      let targetConcurrency = Math.min(INITIAL_CONCURRENT, maxConcurrency);
      let nextPart = 1;
      let active = 0;
      let completed = 0;
      let rejected = false;
      const rampTimer = setInterval(() => {
        if (rejected || completed >= totalParts) {
          clearInterval(rampTimer);
          return;
        }
        if (targetConcurrency < maxConcurrency && active >= targetConcurrency && nextPart <= totalParts) {
          targetConcurrency += 1;
          pump();
        }
      }, CONCURRENCY_RAMP_INTERVAL_MS);

      function maybeRamp() {
        if (
          targetConcurrency < maxConcurrency &&
          completed % CONCURRENCY_RAMP_EVERY_PARTS === 0 &&
          nextPart <= totalParts
        ) {
          targetConcurrency += 1;
        }
      }

      function pump() {
        if (rejected) return;

        while (active < targetConcurrency && nextPart <= totalParts) {
          const partNum = nextPart++;
          active += 1;

          uploadPart(partNum)
            .then((part) => {
              active -= 1;
              completed += 1;
              parts.push(part);
              maybeRamp();
              if (onPartComplete) onPartComplete(completed, targetConcurrency);

              if (completed >= totalParts) {
                clearInterval(rampTimer);
                parts.sort((a, b) => a.partNumber - b.partNumber);
                resolve(parts);
                return;
              }

              pump();
            })
            .catch((err) => {
              active -= 1;
              rejected = true;
              clearInterval(rampTimer);
              reject(err);
            });
        }
      }

      pump();
    });
  }

  // --- Upload: individual files ---
  async function uploadFiles(expireHours) {
    const results = [];
    const total = selectedFiles.reduce((s, f) => s + f.file.size, 0);
    resetProgress(total);

    for (let i = 0; i < selectedFiles.length; i++) {
      const { file, path } = selectedFiles[i];
      setStatus('Uploading ' + (i + 1) + '/' + selectedFiles.length + ': ' + path);

      let result;
      if (file.size < SIMPLE_LIMIT) {
        result = await simpleUpload(file, path, expireHours);
      } else {
        result = await multipartUpload(file, path, expireHours);
      }
      results.push({ name: path, url: result.url, directUrl: result.directUrl });
    }

    showResults(results);
  }

  async function simpleUpload(file, filename, expireHours) {
    return xhrJsonUpload('POST', '/upload', file, {
      headers: {
        'x-filename': filename,
        'x-content-type': file.type || 'application/octet-stream',
        'x-expire-hours': String(expireHours),
      },
    });
  }

  async function multipartUpload(file, filename, expireHours) {
    setStatus('Creating multipart upload: ' + filename);

    // Create
    const createRes = await fetch('/mpu/create', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        filename,
        contentType: file.type || 'application/octet-stream',
        size: file.size,
        expireHours,
      }),
    });
    if (!createRes.ok) {
      const err = await createRes.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to create multipart upload');
    }
    const { id, key, uploadId } = await createRes.json();

    // Upload parts with adaptive concurrency
    const totalParts = Math.ceil(file.size / PART_SIZE);
    const parts = await uploadMultipartParts(
      totalParts,
      async (partNum) => {
        const start = (partNum - 1) * PART_SIZE;
        const end = Math.min(start + PART_SIZE, file.size);
        const blob = file.slice(start, end);

        const partData = await xhrJsonUpload(
          'PUT',
          '/mpu/upload?key=' + encodeURIComponent(key) + '&uploadId=' + encodeURIComponent(uploadId) + '&partNumber=' + partNum,
          blob
        );
        return { partNumber: partData.partNumber, etag: partData.etag };
      },
      (completed, lanes) => {
        setStatus('Uploading ' + filename + ' (' + completed + '/' + totalParts + ' parts complete, ' + lanes + ' lanes)');
      }
    );

    // Complete
    const completeRes = await fetch('/mpu/complete', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ key, uploadId, id, filename, parts }),
    });
    if (!completeRes.ok) {
      const err = await completeRes.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to complete multipart upload');
    }
    return completeRes.json();
  }

  // --- Upload: folder ---
  async function uploadFolder(expireHours) {
    const total = selectedFiles.reduce((s, f) => s + f.file.size, 0);
    resetProgress(total);

    setStatus('Creating folder...');
    const createRes = await fetch('/folder/create', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ expireHours }),
    });
    if (!createRes.ok) {
      const err = await createRes.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to create folder');
    }
    const { id } = await createRes.json();

    // Strip common prefix from paths
    const paths = selectedFiles.map(f => f.path);
    const prefix = commonPrefix(paths);
    const adjustedFiles = selectedFiles.map(f => ({
      file: f.file,
      path: f.path.slice(prefix.length),
    }));

    // Upload each file
    for (let i = 0; i < adjustedFiles.length; i++) {
      const { file, path } = adjustedFiles[i];
      setStatus('Uploading ' + (i + 1) + '/' + adjustedFiles.length + ': ' + path);

      if (file.size >= SIMPLE_LIMIT) {
        await folderMultipartUpload(id, file, path);
      } else {
        await folderSimpleUpload(id, file, path);
      }
    }

    // Complete
    setStatus('Finalizing folder...');
    const completeRes = await fetch('/folder/complete', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (!completeRes.ok) {
      const err = await completeRes.json().catch(() => ({}));
      throw new Error(err.error || 'Failed to complete folder');
    }
    const result = await completeRes.json();
    showResults([{ name: 'Folder (' + result.fileCount + ' files)', url: result.url }]);
  }

  async function folderSimpleUpload(folderId, file, path) {
    return xhrJsonUpload('PUT', '/folder/upload?id=' + encodeURIComponent(folderId) + '&path=' + encodeURIComponent(path), file);
  }

  async function folderMultipartUpload(folderId, file, path) {
    // Create MPU
    const createRes = await fetch('/folder/mpu/create', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ folderId, path }),
    });
    if (!createRes.ok) throw new Error('Failed to create folder multipart upload');
    const { key, uploadId } = await createRes.json();

    // Upload parts with adaptive concurrency
    const totalParts = Math.ceil(file.size / PART_SIZE);
    const parts = await uploadMultipartParts(
      totalParts,
      async (partNum) => {
        const start = (partNum - 1) * PART_SIZE;
        const end = Math.min(start + PART_SIZE, file.size);
        const blob = file.slice(start, end);

        const data = await xhrJsonUpload(
          'PUT',
          '/folder/mpu/upload?folderId=' + encodeURIComponent(folderId) + '&key=' + encodeURIComponent(key) + '&uploadId=' + encodeURIComponent(uploadId) + '&partNumber=' + partNum,
          blob
        );
        return { partNumber: data.partNumber, etag: data.etag };
      },
      (completed, lanes) => {
        setStatus('Uploading ' + path + ' (' + completed + '/' + totalParts + ' parts complete, ' + lanes + ' lanes)');
      }
    );

    // Complete
    const completeRes = await fetch('/folder/mpu/complete', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ folderId, path, key, uploadId, parts, size: file.size }),
    });
    if (!completeRes.ok) throw new Error('Failed to complete folder multipart upload');
  }

  // --- Upload: folder as ZIP ---
  async function uploadFolderAsZip(expireHours) {
    setStatus('Compressing folder...');
    resetProgress(0); // will be set after zip is built

    // Strip common prefix
    const paths = selectedFiles.map(f => f.path);
    const prefix = commonPrefix(paths);
    const adjustedFiles = selectedFiles.map(f => ({
      file: f.file,
      path: f.path.slice(prefix.length),
    }));

    // Build ZIP
    const zipBlob = await buildZip(adjustedFiles, (pct) => {
      $progressFill.style.width = (pct * 50).toFixed(1) + '%'; // first 50% for compression
      $progressText.textContent = 'Compressing: ' + (pct * 100).toFixed(0) + '%';
      $progressMeta.textContent = 'Preparing archive…';
    });

    // Determine folder name for the zip filename
    const firstPath = paths[0] || 'folder';
    const folderName = firstPath.split('/')[0] || 'folder';
    const zipName = folderName + '.zip';

    // Upload the zip
    resetProgress(zipBlob.size);
    const zipFile = new File([zipBlob], zipName, { type: 'application/zip' });

    let result;
    if (zipFile.size < SIMPLE_LIMIT) {
      result = await simpleUpload(zipFile, zipName, expireHours);
    } else {
      result = await multipartUpload(zipFile, zipName, expireHours);
    }
    showResults([{ name: zipName + ' (' + formatBytes(zipFile.size) + ')', url: result.url }]);
  }

  // --- ZIP builder ---
  async function buildZip(files, onProgress) {
    const entries = [];
    let offset = 0;

    for (let i = 0; i < files.length; i++) {
      const { file, path } = files[i];
      const data = new Uint8Array(await file.arrayBuffer());
      const crc = crc32(data);
      const nameBytes = new TextEncoder().encode(path);

      let compressed;
      let method;
      try {
        compressed = await deflateRaw(data);
        method = 8; // deflate
        // Only use compression if it actually saves space
        if (compressed.byteLength >= data.byteLength) {
          compressed = data;
          method = 0;
        }
      } catch {
        compressed = data;
        method = 0; // stored
      }

      entries.push({
        nameBytes,
        crc,
        compressedData: compressed,
        uncompressedSize: data.byteLength,
        compressedSize: compressed.byteLength,
        method,
        offset,
      });

      offset += 30 + nameBytes.length + compressed.byteLength;
      if (onProgress) onProgress((i + 1) / files.length);
    }

    // Build parts
    const parts = [];

    // Local file headers + data
    for (const e of entries) {
      parts.push(localFileHeader(e));
      parts.push(e.compressedData);
    }

    // Central directory
    const cdOffset = offset;
    let cdSize = 0;
    for (const e of entries) {
      const cd = centralDirHeader(e);
      parts.push(cd);
      cdSize += cd.byteLength;
    }

    // End of central directory
    parts.push(endOfCentralDir(entries.length, cdSize, cdOffset));

    return new Blob(parts, { type: 'application/zip' });
  }

  function localFileHeader(e) {
    const buf = new ArrayBuffer(30 + e.nameBytes.length);
    const v = new DataView(buf);
    const u = new Uint8Array(buf);
    v.setUint32(0, 0x04034b50, true);  // signature
    v.setUint16(4, 20, true);           // version needed
    v.setUint16(6, 0, true);            // flags
    v.setUint16(8, e.method, true);     // compression
    v.setUint16(10, 0, true);           // mod time
    v.setUint16(12, 0, true);           // mod date
    v.setUint32(14, e.crc, true);       // crc32
    v.setUint32(18, e.compressedSize, true);
    v.setUint32(22, e.uncompressedSize, true);
    v.setUint16(26, e.nameBytes.length, true);
    v.setUint16(28, 0, true);           // extra length
    u.set(e.nameBytes, 30);
    return u;
  }

  function centralDirHeader(e) {
    const buf = new ArrayBuffer(46 + e.nameBytes.length);
    const v = new DataView(buf);
    const u = new Uint8Array(buf);
    v.setUint32(0, 0x02014b50, true);  // signature
    v.setUint16(4, 20, true);           // version made by
    v.setUint16(6, 20, true);           // version needed
    v.setUint16(8, 0, true);            // flags
    v.setUint16(10, e.method, true);    // compression
    v.setUint16(12, 0, true);           // mod time
    v.setUint16(14, 0, true);           // mod date
    v.setUint32(16, e.crc, true);       // crc32
    v.setUint32(20, e.compressedSize, true);
    v.setUint32(24, e.uncompressedSize, true);
    v.setUint16(28, e.nameBytes.length, true);
    v.setUint16(30, 0, true);           // extra length
    v.setUint16(32, 0, true);           // comment length
    v.setUint16(34, 0, true);           // disk start
    v.setUint16(36, 0, true);           // internal attrs
    v.setUint32(38, 0, true);           // external attrs
    v.setUint32(42, e.offset, true);    // local header offset
    u.set(e.nameBytes, 46);
    return u;
  }

  function endOfCentralDir(count, cdSize, cdOffset) {
    const buf = new ArrayBuffer(22);
    const v = new DataView(buf);
    v.setUint32(0, 0x06054b50, true);   // signature
    v.setUint16(4, 0, true);             // disk number
    v.setUint16(6, 0, true);             // cd disk
    v.setUint16(8, count, true);         // entries on disk
    v.setUint16(10, count, true);        // total entries
    v.setUint32(12, cdSize, true);       // cd size
    v.setUint32(16, cdOffset, true);     // cd offset
    v.setUint16(20, 0, true);            // comment length
    return new Uint8Array(buf);
  }

  // --- CRC32 ---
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

  // --- Deflate ---
  async function deflateRaw(data) {
    const cs = new CompressionStream('deflate-raw');
    const writer = cs.writable.getWriter();
    writer.write(data);
    writer.close();
    const reader = cs.readable.getReader();
    const chunks = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
    }
    const total = chunks.reduce((s, c) => s + c.byteLength, 0);
    const result = new Uint8Array(total);
    let pos = 0;
    for (const chunk of chunks) {
      result.set(chunk, pos);
      pos += chunk.byteLength;
    }
    return result;
  }

  // --- Utility ---
  function commonPrefix(paths) {
    if (paths.length === 0) return '';
    if (paths.length === 1) {
      const idx = paths[0].lastIndexOf('/');
      return idx >= 0 ? paths[0].slice(0, idx + 1) : '';
    }
    // Find common directory prefix
    const parts = paths.map(p => p.split('/'));
    const common = [];
    for (let i = 0; i < parts[0].length - 1; i++) {
      const seg = parts[0][i];
      if (parts.every(p => p[i] === seg)) {
        common.push(seg);
      } else {
        break;
      }
    }
    return common.length > 0 ? common.join('/') + '/' : '';
  }

  function toAbsoluteUrl(value) {
    const rawUrl = String(value || '');
    return /^https?:\/\//i.test(rawUrl)
      ? rawUrl
      : new URL(rawUrl, location.origin).toString();
  }

  function renderResultLink(label, url) {
    return '<div class="result-link-row">' +
      '<a href="' + escapeH(url) + '" target="_blank" rel="noopener noreferrer">' + escapeH(label) + ': ' + escapeH(url) + '</a>' +
      '<button class="copy-btn" data-url="' + escapeH(url) + '">Copy</button>' +
      '</div>';
  }

  function showResults(items) {
    stopProgressTicker();
    hide($progressSection);
    hide($controls);
    hide($fileList);

    $resultLinks.innerHTML = items.map(function (item) {
      const fullUrl = toAbsoluteUrl(item.url);
      const rows = [renderResultLink(item.name, fullUrl)];

      if (item.directUrl) {
        rows.push(renderResultLink(item.name + ' direct', toAbsoluteUrl(item.directUrl)));
      }

      return '<div class="result-item">' + rows.join('') + '</div>';
    }).join('');

    show($results);
  }

  $resultLinks.addEventListener('click', (e) => {
    const btn = e.target.closest('.copy-btn');
    if (!btn) return;
    const url = btn.dataset.url;
    navigator.clipboard.writeText(url).then(() => {
      btn.textContent = 'Copied!';
      btn.classList.add('copied');
      setTimeout(() => {
        btn.textContent = 'Copy';
        btn.classList.remove('copied');
      }, 2000);
    });
  });
})();
</script>
</body>
</html>`;
}
