export function homepageHtml(baseUrl: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>fshare - fast file sharing</title>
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
      overflow-x: hidden;
    }

    .bg-glow {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 0;
      overflow: hidden;
    }
    .glow-orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(100px);
      opacity: 0.08;
    }
    .glow-orb-1 {
      width: 600px; height: 600px;
      background: rgb(var(--accent));
      top: -200px; right: -100px;
    }
    .glow-orb-2 {
      width: 400px; height: 400px;
      background: rgb(var(--accent));
      bottom: 10%; left: -100px;
      opacity: 0.05;
    }

    .container {
      max-width: 800px;
      margin: 0 auto;
      padding: 4rem 1.5rem 3rem;
      position: relative;
      z-index: 1;
    }

    /* Hero */
    .hero {
      text-align: center;
      margin-bottom: 4rem;
      animation: fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
    }
    .hero h1 {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 4rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      margin-bottom: 0.75rem;
    }
    .hero h1 .accent {
      color: rgb(var(--accent));
    }
    .hero .tagline {
      color: rgb(var(--stone-400));
      font-size: 1.15rem;
      font-weight: 300;
      max-width: 480px;
      margin: 0 auto 2rem;
      line-height: 1.6;
    }

    .hero-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
    }
    .btn-primary {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.85rem 2rem;
      background: rgb(var(--accent));
      color: rgb(var(--bg));
      text-decoration: none;
      border-radius: 12px;
      font-weight: 600;
      font-size: 1rem;
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
      border: none;
      cursor: pointer;
    }
    .btn-primary:hover {
      background: rgb(var(--accent-hover));
      transform: translateY(-2px);
      box-shadow: 0 8px 32px rgb(var(--accent) / 0.25);
    }
    .btn-secondary {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.85rem 2rem;
      background: rgb(var(--glass) / 0.05);
      color: rgb(var(--fg) / 0.8);
      text-decoration: none;
      border-radius: 12px;
      font-weight: 500;
      font-size: 1rem;
      border: 1px solid rgb(var(--glass) / 0.1);
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
      backdrop-filter: blur(12px);
    }
    .btn-secondary:hover {
      background: rgb(var(--glass) / 0.1);
      border-color: rgb(var(--glass) / 0.2);
      transform: translateY(-2px);
    }

    /* Section dividers */
    .section-divider {
      height: 1px;
      background: linear-gradient(90deg, transparent, rgb(var(--glass) / 0.08), transparent);
      margin: 3rem 0;
    }

    /* Section headings */
    h2 {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 1.8rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
    }
    .heading-accent {
      height: 3px;
      width: 48px;
      background: linear-gradient(90deg, rgb(var(--accent)), transparent);
      border-radius: 2px;
      margin-bottom: 1.5rem;
    }

    .section {
      margin-bottom: 3rem;
      animation: fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
    }
    .section:nth-child(3) { animation-delay: 0.1s; }
    .section:nth-child(4) { animation-delay: 0.15s; }
    .section:nth-child(5) { animation-delay: 0.2s; }
    .section:nth-child(6) { animation-delay: 0.25s; }

    /* Glass cards */
    .downloads {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
      gap: 0.75rem;
    }
    .dl-card {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      background: rgb(var(--glass) / 0.03);
      border: 1px solid rgb(var(--glass) / 0.08);
      border-radius: 16px;
      padding: 1rem 1.25rem;
      text-decoration: none;
      color: rgb(var(--fg) / 0.9);
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
      backdrop-filter: blur(12px);
    }
    .dl-card:hover {
      border-color: rgb(var(--accent) / 0.4);
      background: rgb(var(--accent) / 0.05);
      transform: translateY(-2px);
      box-shadow: 0 4px 20px rgb(var(--accent) / 0.08);
    }
    .dl-icon {
      font-size: 1.5rem;
      flex-shrink: 0;
      width: 2.5rem;
      height: 2.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgb(var(--glass) / 0.06);
      border-radius: 10px;
    }
    .dl-info .dl-os {
      font-weight: 600;
      font-size: 0.95rem;
    }
    .dl-info .dl-arch {
      color: rgb(var(--stone-400));
      font-size: 0.8rem;
    }

    /* Code blocks */
    code, .code-block {
      font-family: "SF Mono", Menlo, Consolas, monospace;
    }
    code {
      background: rgb(var(--glass) / 0.06);
      padding: 0.15em 0.4em;
      font-size: 0.88em;
      border-radius: 6px;
    }
    .code-block {
      background: rgb(var(--glass) / 0.03);
      border: 1px solid rgb(var(--glass) / 0.08);
      border-radius: 16px;
      padding: 1.25rem 1.5rem;
      overflow-x: auto;
      font-size: 0.88rem;
      line-height: 1.7;
      color: rgb(var(--fg) / 0.7);
      white-space: pre;
      backdrop-filter: blur(12px);
    }
    .code-block .comment { color: rgb(var(--stone-500)); }
    .code-block .prompt { color: rgb(var(--accent)); }

    /* Features */
    .features {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
      gap: 1rem;
    }
    .feature {
      background: rgb(var(--glass) / 0.03);
      border: 1px solid rgb(var(--glass) / 0.08);
      border-radius: 16px;
      padding: 1.5rem;
      backdrop-filter: blur(12px);
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .feature:hover {
      border-color: rgb(var(--glass) / 0.15);
      transform: translateY(-2px);
    }
    .feature-title {
      font-weight: 600;
      font-size: 0.95rem;
      margin-bottom: 0.4rem;
      color: rgb(var(--fg));
    }
    .feature-desc {
      color: rgb(var(--stone-400));
      font-size: 0.85rem;
      line-height: 1.55;
    }

    /* Footer */
    .footer {
      margin-top: 4rem;
      padding-top: 2rem;
      border-top: 1px solid rgb(var(--glass) / 0.06);
      color: rgb(var(--stone-500));
      font-size: 0.85rem;
      text-align: center;
    }
    .footer a {
      color: rgb(var(--accent));
      text-decoration: none;
    }
    .footer a:hover {
      color: rgb(var(--accent-hover));
    }

    /* Animations */
    @keyframes fade-up {
      from { opacity: 0; transform: translateY(24px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @media (max-width: 640px) {
      .hero h1 { font-size: 2.5rem; }
      .hero .tagline { font-size: 1rem; }
      .container { padding: 2.5rem 1rem; }
    }
  </style>
</head>
<body>
  <div class="bg-glow">
    <div class="glow-orb glow-orb-1"></div>
    <div class="glow-orb glow-orb-2"></div>
  </div>

  <div class="container">
    <div class="hero">
      <h1><span class="accent">f</span>share</h1>
      <p class="tagline">Fast, simple file sharing from the command line. Upload a file, get a link.</p>
      <div class="hero-actions">
        <a href="/upload" class="btn-primary">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          Upload Files
        </a>
        <a href="#download" class="btn-secondary">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Get CLI
        </a>
      </div>
    </div>

    <div class="section-divider"></div>

    <div class="section" id="download">
      <h2>Download CLI</h2>
      <div class="heading-accent"></div>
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

    <div class="section-divider"></div>

    <div class="section">
      <h2>Quick Start</h2>
      <div class="heading-accent"></div>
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

    <div class="section-divider"></div>

    <div class="section">
      <h2>Features</h2>
      <div class="heading-accent"></div>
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
      <a href="/upload">Upload via browser</a> &middot; fshare &mdash; invite-only file sharing. Files auto-expire.
    </div>
  </div>
</body>
</html>`;
}
