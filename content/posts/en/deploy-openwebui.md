---
{
  "title": "Deploy Open WebUI with Docker Compose & Nginx WebSocket Proxy (v0.13.x)",
  "slug": "deploy-openwebui",
  "description": "Self-host Open WebUI v0.13.x using Docker Compose v2, choose between :slim, :main, and :ollama tags, fix Nginx WebSocket streaming hangs, and back up SQLite data safely.",
  "publishedAt": "2026-12-07T02:04:00.000Z",
  "updatedAt": "2026-12-09T02:30:00.000Z",
  "categories": ["Self-Hosting", "AI Tools"],
  "cover": "/media/de302988b19d4f48aa5f.png",
  "faq": [
    {
      "question": "What is the difference between Open WebUI :main, :slim, and :ollama Docker tags?",
      "answer": ":main is the full image with local embeddings and document parsing bundled. :slim strips heavy local dependencies and is ideal for small VPS instances that connect to external OpenAI-compatible APIs. :ollama bundles both Ollama and Open WebUI in a single container."
    },
    {
      "question": "Why does Open WebUI hang or fail to stream responses behind Nginx?",
      "answer": "Streaming hangs almost always happen when Nginx does not forward WebSocket upgrade headers or keeps response buffering enabled. Set proxy_http_version 1.1, pass Upgrade and Connection headers, set proxy_buffering off, and raise proxy_read_timeout to at least 300s."
    },
    {
      "question": "Why did my login session expire or chat history disappear after recreating the container?",
      "answer": "Session resets happen when WEBUI_SECRET_KEY is not pinned in your environment variables, causing a new random secret on every restart. Missing chats mean /app/backend/data was not mounted to a persistent host directory or volume."
    },
    {
      "question": "How do I reset a forgotten Open WebUI admin password?",
      "answer": "Back up ./data/webui.db first, then follow the Open WebUI troubleshooting docs to generate a bcrypt hash and update the admin record in the auth table before restarting the container."
    }
  ]
}
---

The most reliable way to self-host [Open WebUI](https://github.com/open-webui/open-webui) (verified against `v0.13.5`) on a Linux VPS is running `docker compose` with a bind-mounted `/app/backend/data` directory, a fixed `WEBUI_SECRET_KEY`, and an HTTPS Nginx reverse proxy configured for WebSockets.

This guide covers image tag selection (`:slim` vs `:main` vs `:ollama`), a hardened `docker-compose.yml`, the exact Nginx directives needed to prevent streaming stalls, and zero-drama upgrades.

## Prerequisites

- A Linux VPS (Ubuntu 22.04/24.04 or Debian 12) with Docker and Docker Compose v2 (`docker compose version`).
- For external OpenAI-compatible APIs only, a 1 vCPU / 2 GB RAM VPS runs `:slim` smoothly. For local embeddings or Ollama, use at least 4 GB RAM or a GPU host.
- A domain name pointing to your server IP for HTTPS termination.

## Choose the Right Docker Image Tag

Pulling `:main` on a small VPS often causes unnecessary memory pressure if you only call remote APIs. Pick the tag that matches your setup (from the [Open WebUI Quick Start](https://docs.openwebui.com/getting-started/quick-start/)):

| Image Tag | Best For | Notes |
| --- | --- | --- |
| `ghcr.io/open-webui/open-webui:slim` | External OpenAI-compatible APIs | Smallest footprint; omits heavy local ML dependencies |
| `ghcr.io/open-webui/open-webui:main` | Standard all-around self-hosting | Includes local embeddings, document extraction, and audio helpers |
| `ghcr.io/open-webui/open-webui:ollama` | Local models in one container | Bundles Ollama runtime alongside Open WebUI |
| `ghcr.io/open-webui/open-webui:cuda` | NVIDIA GPU hosts | Enables CUDA acceleration with NVIDIA Container Toolkit |

If you only want a quick local test without Docker, Open WebUI also supports launching with `uv` (Python 3.12 required):

```bash
DATA_DIR=~/.open-webui uvx --python 3.12 open-webui@latest serve
```

Open `http://localhost:8080` to test locally. For long-running production servers, stick with Docker Compose below.

## Deploy Open WebUI with Docker Compose

Create a dedicated directory on your server:

```bash
mkdir -p ~/openwebui && cd ~/openwebui
```

Generate a persistent `WEBUI_SECRET_KEY` so container recreations do not invalidate login sessions:

```bash
openssl rand -hex 32
```

Create `docker-compose.yml` (defaulting to `:slim` for external APIs):

```yaml
services:
  open-webui:
    image: ghcr.io/open-webui/open-webui:${WEBUI_DOCKER_TAG:-slim}
    container_name: open-webui
    volumes:
      - ./data:/app/backend/data
    ports:
      - "127.0.0.1:8080:8080"
    environment:
      - WEBUI_SECRET_KEY=replace-with-your-32-byte-hex-secret
      - OPENAI_API_BASE_URL=https://api.openai.com/v1
      - OPENAI_API_KEY=sk-your-api-key
      - WEBUI_AUTH=true
      - ENABLE_SIGNUP=false
      - DEFAULT_USER_ROLE=pending
      - WEBUI_NAME=MyChat
    restart: unless-stopped
```

Key configuration choices:

1. **Bind only to `127.0.0.1:8080`**: Keep port 8080 private behind Nginx TLS instead of exposing plain HTTP to the internet. If Ollama runs on the same host, add `extra_hosts: ["host.docker.internal:host-gateway"]` and `OLLAMA_BASE_URL=http://host.docker.internal:11434`.
2. **Lock down signups after creating your admin account**: Temporarily set `ENABLE_SIGNUP=true` for the first registration, then switch it back to `false` (or keep `DEFAULT_USER_ROLE=pending`) so strangers cannot burn your API credits.
3. **Full variable reference**: See the [Open WebUI Environment Configuration docs](https://docs.openwebui.com/getting-started/env-configuration) for offline mode (`HF_HUB_OFFLINE=1`), image generation, and model allowlists.

Start the container and watch initialization logs:

```bash
docker compose up -d
docker compose logs -f open-webui
```

Once you see `Uvicorn running on http://0.0.0.0:8080`, the backend is ready.

## Configure Nginx Reverse Proxy with WebSockets

The most frequent post-install bug is logging in successfully, sending a prompt, and watching the spinner hang forever. That happens when Nginx strips WebSocket headers or buffers streaming tokens.

Inside your HTTPS `server` block, configure `location /` with these directives:

```nginx
location / {
    proxy_pass http://127.0.0.1:8080;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;

    proxy_buffering off;
    proxy_read_timeout 300s;
    proxy_send_timeout 300s;
    client_max_body_size 50m;
}
```

If Cloudflare proxies your domain, verify that **WebSockets** is enabled in the Cloudflare dashboard and set **SSL/TLS** to **Full (strict)**.

## Backups, Password Resets, and Upgrades

Open WebUI stores users, conversations, and settings in `./data/webui.db` (SQLite) alongside uploaded files under `./data`.

Before every upgrade, snapshot `./data` first:

```bash
cd ~/openwebui
cp -a ./data ./data-backup-$(date +%F)

docker compose pull
docker compose up -d
docker image prune -f
```

If you ever lose admin access, back up `webui.db` and follow the [Open WebUI Troubleshooting Guide](https://docs.openwebui.com/troubleshooting/) to replace the admin bcrypt hash in the `auth` table.

## Related Self-Hosting Guides

- Add a public status page and verify down/recovery alerts with [Uptime Kuma setup and an HTTP outage test](/en/blog/uptime-kuma-status-page).
- Need encrypted off-site backups for `./data`? See [Encrypt Files Before Uploading: Practicing a Full rclone crypt Restore](/en/blog/rclone-crypt-restore).
- Want to self-host more developer tools on your own domain? Check out [Self-Host Vmail on Cloudflare Workers + D1](/en/blog/deploy-vmail) or [Self-Host WR.DO with Vercel or Docker Compose](/en/blog/wr-do-step-by-step-deploy).
