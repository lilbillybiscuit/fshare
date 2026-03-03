export function homepageHtml(baseUrl: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>fshare - fast file sharing</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #0f172a;
      color: #e2e8f0;
      min-height: 100vh;
    }
    .container {
      max-width: 720px;
      margin: 0 auto;
      padding: 4rem 1.5rem;
    }
    h1 {
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 0.5rem;
    }
    .tagline {
      color: #94a3b8;
      font-size: 1.15rem;
      margin-bottom: 3rem;
    }
    h2 {
      font-size: 1.3rem;
      font-weight: 600;
      margin-bottom: 1rem;
      color: #f1f5f9;
    }
    .section { margin-bottom: 2.5rem; }
    .downloads {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 0.75rem;
    }
    .dl-card {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 8px;
      padding: 1rem 1.25rem;
      text-decoration: none;
      color: #e2e8f0;
      transition: border-color 0.2s, background 0.2s;
    }
    .dl-card:hover {
      border-color: #3b82f6;
      background: #1e3a5f;
    }
    .dl-icon {
      font-size: 1.5rem;
      flex-shrink: 0;
      width: 2rem;
      text-align: center;
    }
    .dl-info .dl-os { font-weight: 600; font-size: 0.95rem; }
    .dl-info .dl-arch { color: #94a3b8; font-size: 0.8rem; }
    code, .code-block {
      font-family: "SF Mono", Menlo, Consolas, monospace;
      background: #1e293b;
      border-radius: 6px;
    }
    code {
      padding: 0.15em 0.4em;
      font-size: 0.88em;
    }
    .code-block {
      padding: 1rem 1.25rem;
      overflow-x: auto;
      font-size: 0.88rem;
      line-height: 1.6;
      color: #cbd5e1;
      border: 1px solid #334155;
      white-space: pre;
    }
    .code-block .comment { color: #64748b; }
    .code-block .prompt { color: #94a3b8; }
    .features {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 1rem;
    }
    .feature {
      background: #1e293b;
      border-radius: 8px;
      padding: 1.25rem;
    }
    .feature-title {
      font-weight: 600;
      font-size: 0.95rem;
      margin-bottom: 0.3rem;
    }
    .feature-desc {
      color: #94a3b8;
      font-size: 0.85rem;
      line-height: 1.5;
    }
    .footer {
      margin-top: 4rem;
      padding-top: 2rem;
      border-top: 1px solid #1e293b;
      color: #64748b;
      font-size: 0.85rem;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>fshare</h1>
    <p class="tagline">Fast, simple file sharing from the command line. Upload a file, get a link.</p>

    <div class="section">
      <h2>Download</h2>
      <div class="downloads">
        <a href="${baseUrl}/releases/fshare-macos-arm64" class="dl-card">
          <div class="dl-icon">\u{F8FF}</div>
          <div class="dl-info">
            <div class="dl-os">macOS</div>
            <div class="dl-arch">Apple Silicon (arm64)</div>
          </div>
        </a>
        <a href="${baseUrl}/releases/fshare-macos-amd64" class="dl-card">
          <div class="dl-icon">\u{F8FF}</div>
          <div class="dl-info">
            <div class="dl-os">macOS</div>
            <div class="dl-arch">Intel (x86_64)</div>
          </div>
        </a>
        <a href="${baseUrl}/releases/fshare-linux-arm64" class="dl-card">
          <div class="dl-icon">&#x1F427;</div>
          <div class="dl-info">
            <div class="dl-os">Linux</div>
            <div class="dl-arch">arm64</div>
          </div>
        </a>
        <a href="${baseUrl}/releases/fshare-linux-amd64" class="dl-card">
          <div class="dl-icon">&#x1F427;</div>
          <div class="dl-info">
            <div class="dl-os">Linux</div>
            <div class="dl-arch">x86_64</div>
          </div>
        </a>
        <a href="${baseUrl}/releases/fshare-windows-amd64.exe" class="dl-card">
          <div class="dl-icon">&#x1F3AA;</div>
          <div class="dl-info">
            <div class="dl-os">Windows</div>
            <div class="dl-arch">x86_64</div>
          </div>
        </a>
      </div>
    </div>

    <div class="section">
      <h2>Quick Start</h2>
      <div class="code-block">
<span class="comment"># Install (macOS & Linux)</span>
<span class="prompt">$</span> curl -fsSL ${baseUrl}/install.sh | sh

<span class="comment"># Or install manually</span>
<span class="prompt">$</span> curl -fsSL ${baseUrl}/releases/fshare-macos-arm64 -o fshare
<span class="prompt">$</span> chmod +x fshare
<span class="prompt">$</span> sudo mv fshare /usr/local/bin/

<span class="comment"># Share a file</span>
<span class="prompt">$</span> fshare upload myfile.zip
  Share URL:    ${baseUrl}/f/AbCdEfGhIjKlMnOp
  Direct URL:   ${baseUrl}/d/AbCdEfGhIjKlMnOp/myfile.zip
  Expires at:   2025-01-02T12:00:00Z

<span class="comment"># Custom expiry (up to 168 hours / 7 days)</span>
<span class="prompt">$</span> fshare upload myfile.zip --expire 72

<span class="comment"># Share an entire folder (served as a static site)</span>
<span class="prompt">$</span> fshare upload ./my-site/
  Site URL:     ${baseUrl}/f/AbCdEfGhIjKlMnOp/

<span class="comment"># Share a folder as a zip file</span>
<span class="prompt">$</span> fshare upload ./my-folder/ --zip
      </div>
    </div>

    <div class="section">
      <h2>Features</h2>
      <div class="features">
        <div class="feature">
          <div class="feature-title">Simple</div>
          <div class="feature-desc">One command, one link. Invite-only access keeps things clean.</div>
        </div>
        <div class="feature">
          <div class="feature-title">Fast</div>
          <div class="feature-desc">Powered by Cloudflare's global edge network with R2 storage.</div>
        </div>
        <div class="feature">
          <div class="feature-title">Folder Upload</div>
          <div class="feature-desc">Upload entire folders as static sites, or zip them with --zip.</div>
        </div>
        <div class="feature">
          <div class="feature-title">Large Files</div>
          <div class="feature-desc">Supports files over 1GB via automatic multipart uploads.</div>
        </div>
        <div class="feature">
          <div class="feature-title">Ephemeral</div>
          <div class="feature-desc">Files auto-expire after 24h by default (configurable up to 7 days).</div>
        </div>
        <div class="feature">
          <div class="feature-title">Progress Bar</div>
          <div class="feature-desc">Real-time upload progress with speed and ETA.</div>
        </div>
        <div class="feature">
          <div class="feature-title">Cross-platform</div>
          <div class="feature-desc">Native binaries for macOS, Linux, and Windows.</div>
        </div>
      </div>
    </div>

    <div class="footer">
      fshare &mdash; invite-only file sharing. Files auto-expire.
    </div>
  </div>
</body>
</html>`;
}
