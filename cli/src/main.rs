mod api;
mod auth;
mod config;
mod progress;
mod upload;
mod warnings;

use anyhow::Result;
use clap::{Parser, Subcommand};
use std::path::PathBuf;

#[derive(Parser)]
#[command(name = "fshare", about = "Upload files and get shareable URLs")]
struct Cli {
    #[command(subcommand)]
    command: Commands,
}

#[derive(Subcommand)]
enum Commands {
    /// Upload a file or directory
    Upload {
        /// File or directory to upload
        file: PathBuf,

        /// Expiration time in hours (1-168, default 24)
        #[arg(short, long, default_value = "24")]
        expire: u32,

        /// Server URL
        #[arg(short, long)]
        server: Option<String>,

        /// Zip the folder before uploading (only for directories)
        #[arg(long)]
        zip: bool,
    },
    /// Login via device code flow
    Login {
        /// Server URL
        #[arg(short, long)]
        server: Option<String>,
    },
    /// Logout and clear stored token
    Logout {
        /// Server URL
        #[arg(short, long)]
        server: Option<String>,
    },
    /// Show current user info
    Whoami {
        /// Server URL
        #[arg(short, long)]
        server: Option<String>,
    },
    /// Create an invite code (admin only)
    Invite {
        /// Server URL
        #[arg(short, long)]
        server: Option<String>,
    },
}

#[tokio::main]
async fn main() -> Result<()> {
    let cli = Cli::parse();
    let config = config::load_config();

    let resolve_server = |s: Option<String>| -> String {
        s.unwrap_or(config.server_url.clone())
            .trim_end_matches('/')
            .to_string()
    };

    let client = reqwest::Client::new();
    let token = config.auth_token.as_deref();

    match cli.command {
        Commands::Login { server } => {
            let server = resolve_server(server);
            auth::login(&client, &server).await
        }
        Commands::Logout { server } => {
            let server = resolve_server(server);
            auth::logout(&server).await
        }
        Commands::Whoami { server } => {
            let server = resolve_server(server);
            auth::whoami(&client, &server, token).await
        }
        Commands::Invite { server } => {
            let server = resolve_server(server);
            auth::invite(&client, &server, token).await
        }
        Commands::Upload {
            file,
            expire,
            server,
            zip,
        } => {
            let server = resolve_server(server);
            let expire = expire.clamp(1, 168);

            if file.is_dir() {
                if zip {
                    let result =
                        upload::zip_folder(&client, &server, &file, expire, token).await?;
                    println!("\n  Share URL:    {}", result.url);
                    println!("  Direct URL:   {}", result.direct_url);
                    println!("  Expires at:   {}", result.expires_at);
                } else {
                    let result =
                        upload::upload_folder(&client, &server, &file, expire, token).await?;
                    let site_url = if result.url.starts_with('/') {
                        format!("{server}{}", result.url)
                    } else {
                        result.url
                    };
                    println!("\n  Site URL:     {}", site_url);
                    println!("  Files:        {}", result.file_count);
                    println!("  Expires at:   {}", result.expires_at);
                }
            } else {
                if zip {
                    eprintln!("\x1b[33mWarning: --zip is only for directories, ignoring.\x1b[0m");
                }
                let result = upload::upload_file(&client, &server, &file, expire, token).await?;
                println!("\n  Share URL:    {}", result.url);
                println!("  Direct URL:   {}", result.direct_url);
                println!("  Expires at:   {}", result.expires_at);
            }

            Ok(())
        }
    }
}
