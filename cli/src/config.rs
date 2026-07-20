use anyhow::Result;
use serde::{Deserialize, Serialize};
#[cfg(unix)]
use std::fs::OpenOptions;
#[cfg(unix)]
use std::io::Write;
#[cfg(unix)]
use std::os::unix::fs::{OpenOptionsExt, PermissionsExt};
use std::path::PathBuf;

const DEFAULT_SERVER: &str = "https://share.lilbillbiscuit.com";
const DEFAULT_AUTH_SERVER: &str = "https://auth.lilbillbiscuit.com";

#[derive(Debug, Serialize, Deserialize)]
pub struct Config {
    pub server_url: String,
    #[serde(default = "default_auth_url")]
    pub auth_url: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub auth_token: Option<String>,
}

fn default_auth_url() -> String {
    DEFAULT_AUTH_SERVER.to_string()
}

impl Default for Config {
    fn default() -> Self {
        Self {
            server_url: DEFAULT_SERVER.to_string(),
            auth_url: DEFAULT_AUTH_SERVER.to_string(),
            auth_token: None,
        }
    }
}

fn config_path() -> Result<PathBuf> {
    let proj = directories::ProjectDirs::from("", "", "fshare")
        .ok_or_else(|| anyhow::anyhow!("Could not determine config directory"))?;
    Ok(proj.config_dir().join("config.toml"))
}

pub fn load_config() -> Config {
    let path = match config_path() {
        Ok(p) => p,
        Err(_) => return Config::default(),
    };

    match std::fs::read_to_string(&path) {
        Ok(contents) => toml::from_str(&contents).unwrap_or_default(),
        Err(_) => Config::default(),
    }
}

pub fn save_config(config: &Config) -> Result<()> {
    let path = config_path()?;
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent)?;
        #[cfg(unix)]
        {
            std::fs::set_permissions(parent, std::fs::Permissions::from_mode(0o700))?;
        }
    }
    let contents = toml::to_string_pretty(config)?;
    #[cfg(unix)]
    {
        let mut file = OpenOptions::new()
            .create(true)
            .truncate(true)
            .write(true)
            .mode(0o600)
            .open(&path)?;
        file.write_all(contents.as_bytes())?;
        file.flush()?;
    }
    #[cfg(not(unix))]
    {
        std::fs::write(&path, contents)?;
    }
    Ok(())
}
