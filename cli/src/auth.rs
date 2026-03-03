use anyhow::{bail, Context, Result};
use reqwest::Client;
use serde::Deserialize;

use crate::config;

#[derive(Deserialize)]
struct DeviceCodeResponse {
    device_code: String,
    user_code: String,
    verification_url: String,
    #[allow(dead_code)]
    expires_at: String,
    interval: u64,
}

#[derive(Deserialize)]
struct PollResponse {
    status: String,
    token: Option<String>,
}

#[derive(Deserialize)]
struct MeResponse {
    email: String,
    is_admin: bool,
}

#[derive(Deserialize)]
struct InviteResponse {
    code: String,
}

const MAX_POLL_DURATION_SECS: u64 = 900; // 15 minutes

pub async fn login(client: &Client, server: &str) -> Result<()> {
    // Step 1: Request device code
    let resp = client
        .post(format!("{server}/auth/device/code"))
        .send()
        .await
        .context("Failed to connect to server")?;

    if !resp.status().is_success() {
        let body = resp.text().await.unwrap_or_default();
        bail!("Failed to start login: {body}");
    }

    let device: DeviceCodeResponse = resp.json().await?;
    let interval = device.interval.clamp(2, 30);

    eprintln!();
    eprintln!("  Open this URL in your browser:");
    eprintln!("  {}", device.verification_url);
    eprintln!();
    eprintln!("  Enter code: {}", device.user_code);
    eprintln!();
    eprintln!("  Waiting for authorization...");

    // Step 2: Poll for authorization with timeout
    let deadline = std::time::Instant::now() + std::time::Duration::from_secs(MAX_POLL_DURATION_SECS);

    loop {
        tokio::time::sleep(std::time::Duration::from_secs(interval)).await;

        if std::time::Instant::now() > deadline {
            bail!("Timed out waiting for authorization. Please try again.");
        }

        let poll_resp = client
            .post(format!("{server}/auth/device/poll"))
            .json(&serde_json::json!({ "device_code": device.device_code }))
            .send()
            .await;

        let poll_resp = match poll_resp {
            Ok(r) => r,
            Err(_) => continue, // Retry on network error
        };

        let status = poll_resp.status();

        if status.as_u16() == 410 {
            bail!("Device code expired. Please try again.");
        }

        if status.as_u16() == 404 {
            bail!("Invalid device code. Please try again.");
        }

        if !status.is_success() {
            continue; // Retry on other errors
        }

        let poll: PollResponse = poll_resp.json().await?;

        if poll.status == "authorized" {
            if let Some(token) = poll.token {
                // Save token to config
                let mut config = config::load_config();
                config.auth_token = Some(token);
                config::save_config(&config)?;
                eprintln!("  Logged in successfully!");
                return Ok(());
            }
        }
        // status == "pending" → keep polling
    }
}

pub async fn logout(server: &str) -> Result<()> {
    let mut config = config::load_config();

    if let Some(token) = &config.auth_token {
        // Try to invalidate on server (best effort)
        let client = Client::new();
        let _ = client
            .post(format!("{server}/auth/logout"))
            .header("authorization", format!("Bearer {token}"))
            .send()
            .await;
    }

    config.auth_token = None;
    config::save_config(&config)?;
    eprintln!("  Logged out.");
    Ok(())
}

pub async fn whoami(client: &Client, server: &str, token: Option<&str>) -> Result<()> {
    let Some(token) = token else {
        eprintln!("  Not logged in. Run `fshare login` to authenticate.");
        return Ok(());
    };

    let resp = client
        .get(format!("{server}/auth/me"))
        .header("authorization", format!("Bearer {token}"))
        .send()
        .await
        .context("Failed to connect to server")?;

    if resp.status().as_u16() == 401 {
        eprintln!("  Session expired or invalid. Run `fshare login` to re-authenticate.");
        return Ok(());
    }

    if !resp.status().is_success() {
        let body = resp.text().await.unwrap_or_default();
        bail!("Failed to get user info: {body}");
    }

    let me: MeResponse = resp.json().await?;
    eprintln!("  Email: {}", me.email);
    if me.is_admin {
        eprintln!("  Role:  admin");
    }
    Ok(())
}

pub async fn invite(client: &Client, server: &str, token: Option<&str>) -> Result<()> {
    let Some(token) = token else {
        bail!("Not logged in. Run `fshare login` first.");
    };

    let resp = client
        .post(format!("{server}/auth/invite"))
        .header("authorization", format!("Bearer {token}"))
        .send()
        .await
        .context("Failed to connect to server")?;

    if resp.status().as_u16() == 401 {
        bail!("Session expired or invalid. Run `fshare login` to re-authenticate.");
    }

    if resp.status().as_u16() == 403 {
        bail!("Admin access required to create invites.");
    }

    if !resp.status().is_success() {
        let body = resp.text().await.unwrap_or_default();
        bail!("Failed to create invite: {body}");
    }

    let invite: InviteResponse = resp.json().await?;
    eprintln!("  Invite code: {}", invite.code);
    Ok(())
}
