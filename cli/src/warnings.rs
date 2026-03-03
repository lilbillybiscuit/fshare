use std::path::Path;

const SENSITIVE_NAMES: &[&str] = &[
    ".env",
    ".env.local",
    ".env.production",
    "credentials.json",
    "service-account.json",
    ".npmrc",
    ".pypirc",
    "id_rsa",
    "id_ed25519",
    "id_ecdsa",
    ".htpasswd",
    "shadow",
    "secrets.yaml",
    "secrets.yml",
    ".aws",
];

const SENSITIVE_DIRS: &[&str] = &[".git", ".ssh", ".gnupg"];

const BLOAT_DIRS: &[&str] = &[
    "node_modules",
    "__pycache__",
    ".git",
    "target",
    ".venv",
    "venv",
];

const SKIP_NAMES: &[&str] = &[".DS_Store", "Thumbs.db", "desktop.ini"];

const SKIP_DIRS: &[&str] = &[".git", "node_modules", "__pycache__", ".DS_Store"];

const ACTIVE_CONTENT_EXTS: &[&str] = &[".html", ".htm", ".js", ".mjs", ".jsx", ".tsx", ".svg"];

pub fn should_skip(path: &Path) -> bool {
    for component in path.components() {
        let name = component.as_os_str().to_string_lossy();
        if SKIP_DIRS.contains(&name.as_ref())
            || SENSITIVE_DIRS.contains(&name.as_ref())
            || BLOAT_DIRS.contains(&name.as_ref())
        {
            return true;
        }
    }
    if let Some(name) = path.file_name() {
        let name = name.to_string_lossy();
        if SKIP_NAMES.contains(&name.as_ref()) || SENSITIVE_NAMES.contains(&name.as_ref()) {
            return true;
        }
    }
    false
}

pub fn scan_and_warn(files: &[String]) {
    let mut has_active_content = false;
    let mut sensitive_files: std::collections::BTreeSet<&str> = std::collections::BTreeSet::new();
    let mut bloat_paths: std::collections::BTreeSet<&str> = std::collections::BTreeSet::new();

    for file in files {
        let path = Path::new(file);

        // Check for active content
        if !has_active_content {
            if let Some(ext) = path.extension() {
                let ext_str = format!(".{}", ext.to_string_lossy().to_lowercase());
                if ACTIVE_CONTENT_EXTS.contains(&ext_str.as_str()) {
                    has_active_content = true;
                }
            }
        }

        // Check for sensitive files
        if let Some(name) = path.file_name() {
            let name_str = name.to_string_lossy();
            if SENSITIVE_NAMES.contains(&name_str.as_ref()) {
                sensitive_files.insert(file);
            }
        }

        // Check for sensitive/bloat directories
        for component in path.components() {
            let name = component.as_os_str().to_string_lossy();
            if SENSITIVE_DIRS.contains(&name.as_ref()) {
                sensitive_files.insert(file);
            } else if BLOAT_DIRS.contains(&name.as_ref()) {
                bloat_paths.insert(file);
            }
        }
    }

    if !sensitive_files.is_empty() {
        eprintln!("\x1b[31mWarning: Sensitive files detected (auto-excluded):\x1b[0m");
        for f in sensitive_files {
            eprintln!("  \x1b[31m- {}\x1b[0m", f);
        }
    }

    if has_active_content {
        eprintln!(
            "\x1b[33mWarning: Folder contains HTML/JS files that will execute in the browser.\x1b[0m"
        );
    }

    if !bloat_paths.is_empty() {
        eprintln!("\x1b[33mWarning: Bloated directories detected (auto-excluded):\x1b[0m");
        for f in bloat_paths {
            eprintln!("  \x1b[33m- {}\x1b[0m", f);
        }
    }
}
