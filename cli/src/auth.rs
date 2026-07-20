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
struct SessionResponse {
    user: Option<UserInfo>,
}

#[derive(Deserialize)]
struct UserInfo {
    email: String,
}

const MAX_POLL_DURATION_SECS: u64 = 900; // 15 minutes

pub async fn login(client: &Client, auth_server: &str) -> Result<()> {
    let resp = client
        .post(format!("{auth_server}/api/device/code"))
        .send()
        .await
        .context("Failed to connect to auth server")?;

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

    let deadline =
        std::time::Instant::now() + std::time::Duration::from_secs(MAX_POLL_DURATION_SECS);

    loop {
        tokio::time::sleep(std::time::Duration::from_secs(interval)).await;

        if std::time::Instant::now() > deadline {
            bail!("Timed out waiting for authorization. Please try again.");
        }

        let poll_resp = client
            .post(format!("{auth_server}/api/device/poll"))
            .json(&serde_json::json!({ "device_code": device.device_code }))
            .send()
            .await;

        let poll_resp = match poll_resp {
            Ok(r) => r,
            Err(_) => continue,
        };

        let status = poll_resp.status();

        if status.as_u16() == 410 {
            bail!("Device code expired. Please try again.");
        }

        if status.as_u16() == 404 {
            bail!("Invalid device code. Please try again.");
        }

        if !status.is_success() {
            continue;
        }

        let poll: PollResponse = poll_resp.json().await?;

        if poll.status == "authorized" {
            if let Some(token) = poll.token {
                let mut config = config::load_config();
                config.auth_token = Some(token);
                config::save_config(&config)?;
                eprintln!("  Logged in successfully!");
                return Ok(());
            }
        }
    }
}

pub async fn logout(auth_server: &str) -> Result<()> {
    let mut config = config::load_config();

    if let Some(token) = &config.auth_token {
        let client = Client::new();
        let _ = client
            .post(format!("{auth_server}/api/auth/sign-out"))
            .header("authorization", format!("Bearer {token}"))
            .send()
            .await;
    }

    config.auth_token = None;
    config::save_config(&config)?;
    eprintln!("  Logged out.");
    Ok(())
}

pub async fn whoami(client: &Client, auth_server: &str, token: Option<&str>) -> Result<()> {
    let Some(token) = token else {
        eprintln!("  Not logged in. Run `fshare login` to authenticate.");
        return Ok(());
    };

    let resp = client
        .get(format!("{auth_server}/api/auth/get-session"))
        .header("authorization", format!("Bearer {token}"))
        .send()
        .await
        .context("Failed to connect to auth server")?;

    if resp.status().as_u16() == 401 {
        eprintln!("  Session expired or invalid. Run `fshare login` to re-authenticate.");
        return Ok(());
    }

    if !resp.status().is_success() {
        let body = resp.text().await.unwrap_or_default();
        bail!("Failed to get user info: {body}");
    }

    let session: SessionResponse = resp.json().await?;
    if let Some(user) = session.user {
        eprintln!("  Email: {}", user.email);
    } else {
        eprintln!("  Session expired or invalid. Run `fshare login` to re-authenticate.");
    }
    Ok(())
}

pub async fn invite(_client: &Client, _auth_server: &str, token: Option<&str>) -> Result<()> {
    let Some(_token) = token else {
        bail!("Not logged in. Run `fshare login` first.");
    };

    bail!("Invite codes are no longer supported. Users can sign up directly at auth.lilbillbiscuit.com");
}
