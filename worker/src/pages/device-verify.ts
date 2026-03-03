import { escapeHtml } from "./escape";

export function deviceVerifyPageHtml(error?: string, success?: boolean): string {
  const errorHtml = error
    ? `<div class="error">${escapeHtml(error)}</div>`
    : "";
  const successHtml = success
    ? `<div class="success">Device authorized! You can close this page.</div>`
    : "";

  const formHtml = success
    ? ""
    : `<form method="POST" action="/auth/device/authorize">
      <label for="user_code">Device Code</label>
      <input type="text" id="user_code" name="user_code" required
        placeholder="XXXX-XXXX" maxlength="9" autocomplete="off"
        style="text-align:center; font-size:1.5rem; letter-spacing:0.15em; text-transform:uppercase;">
      <button type="submit">Authorize Device</button>
    </form>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Authorize Device - fshare</title>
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
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 2.5rem;
      width: 100%;
      max-width: 400px;
      margin: 1rem;
      text-align: center;
    }
    h1 {
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 0.25rem;
    }
    .subtitle {
      color: #94a3b8;
      font-size: 0.9rem;
      margin-bottom: 1.5rem;
    }
    label {
      display: block;
      font-size: 0.85rem;
      font-weight: 500;
      margin-bottom: 0.4rem;
      color: #cbd5e1;
      text-align: left;
    }
    input {
      width: 100%;
      padding: 0.75rem;
      background: #0f172a;
      border: 1px solid #475569;
      border-radius: 6px;
      color: #e2e8f0;
      font-family: "SF Mono", Menlo, Consolas, monospace;
      margin-bottom: 1rem;
      outline: none;
    }
    input:focus {
      border-color: #3b82f6;
    }
    button {
      width: 100%;
      padding: 0.65rem;
      background: #3b82f6;
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover { background: #2563eb; }
    .error {
      background: #7f1d1d;
      border: 1px solid #991b1b;
      color: #fca5a5;
      padding: 0.6rem 0.75rem;
      border-radius: 6px;
      font-size: 0.85rem;
      margin-bottom: 1rem;
    }
    .success {
      background: #14532d;
      border: 1px solid #166534;
      color: #86efac;
      padding: 0.6rem 0.75rem;
      border-radius: 6px;
      font-size: 0.85rem;
      margin-bottom: 1rem;
    }
  </style>
</head>
<body>
  <div class="card">
    <h1>fshare</h1>
    <p class="subtitle">Enter the code shown on your device</p>
    ${errorHtml}
    ${successHtml}
    ${formHtml}
  </div>
  <script>
    const input = document.getElementById('user_code');
    if (input) {
      input.addEventListener('input', function(e) {
        let v = this.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
        if (v.length > 4) v = v.slice(0, 4) + '-' + v.slice(4, 8);
        this.value = v;
      });
    }
  </script>
</body>
</html>`;
}

