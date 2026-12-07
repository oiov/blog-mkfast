---
{
  "title": "Self-Host WR.DO with Vercel or Docker Compose (v1.1.8 Complete Guide)",
  "slug": "wr-do-step-by-step-deploy",
  "description": "Deploy WR.DO v1.1.8 to turn any idle domain into a self-hosted URL shortener, custom-domain email, subdomain manager, and S3/R2 storage platform using Vercel or Docker Compose.",
  "publishedAt": "2026-12-07T02:32:00.000Z",
  "updatedAt": "2026-12-07T02:32:00.000Z",
  "categories": ["Self-Hosting", "Cloudflare"],
  "cover": "/media/24bc5398ddf1009ecddf.webp",
  "faq": [
    {
      "question": "Should I deploy WR.DO on Vercel or Docker Compose?",
      "answer": "Pick Vercel + Neon/Supabase Postgres for quick personal deployments with minimal ops. Pick Docker Compose with the official ghcr.io/oiov/wr.do/wrdo:main image for higher redirect traffic, predictable VPS costs, and the built-in GeoLite2 City database."
    },
    {
      "question": "How do I create the first admin account in WR.DO v1.1.8?",
      "answer": "WR.DO v1.1.8 removed hardcoded default credentials. Set BOOTSTRAP_ADMIN_EMAIL and a strong BOOTSTRAP_ADMIN_PASSWORD (at least 16 characters with 8+ unique characters) on first boot, sign in to confirm access, then remove BOOTSTRAP_ADMIN_PASSWORD from your environment."
    },
    {
      "question": "Why did changing NEXT_PUBLIC_* variables in Docker not update the frontend?",
      "answer": "Next.js inlines NEXT_PUBLIC_* values at build time, so prebuilt images from GHCR cannot override them at container startup. If you need custom frontend branding or public URLs baked in, build the Docker image from source with your own .env."
    },
    {
      "question": "How do I fix ERR_TOO_MANY_REDIRECTS after pointing a Cloudflare domain to WR.DO?",
      "answer": "That loop happens when Cloudflare SSL/TLS encryption mode is set to Flexible. Open SSL/TLS → Overview in Cloudflare and switch it to Full or Full (strict)."
    }
  ]
}
---

[WR.DO](https://github.com/oiov/wr.do) (hosted version: [wr.do](https://wr.do)) is an all-in-one open-source domain platform built with Next.js, Prisma, and NextAuth.js v5. It lets you turn an idle domain into a **URL shortener, custom-domain email hub, subdomain distributor, S3/R2 cloud storage gateway, and developer API**.

This guide covers both **Vercel** and **Docker Compose** deployments for `v1.1.8`, including the bootstrap admin flow, Cloudflare Email Worker wiring, and R2 attachment domains.

## Prerequisites

1. **PostgreSQL database**: Serverless Postgres (Neon or Supabase) or self-hosted Postgres on your VPS.
2. **A Cloudflare-managed domain**: Used for short links, DNS subdomain records, and Email Routing.
3. **A 32-byte `AUTH_SECRET`**: Generate once and keep stable across restarts so sessions stay valid:
   ```bash
   openssl rand -base64 32
   ```

## Core Environment Variables

Below is the minimal required set plus optional integrations (full reference in [`.env.example`](https://github.com/oiov/wr.do/blob/main/.env.example)):

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string (`postgres://user:pass@host:5432/dbname`) |
| `AUTH_SECRET` | Yes | NextAuth.js session signing key (32+ bytes) |
| `AUTH_URL` | Yes | Canonical site URL, e.g. `https://wr.example.com` (no trailing slash) |
| `NEXT_PUBLIC_APP_URL` | Yes | Public app URL matching `AUTH_URL` |
| `BOOTSTRAP_ADMIN_EMAIL` | First boot | Admin email used during initial setup |
| `BOOTSTRAP_ADMIN_PASSWORD` | First boot | 16+ chars with 8+ unique characters; remove after first login |
| `GITHUB_ID` / `GITHUB_SECRET` | Optional | GitHub OAuth login |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth login |
| `RESEND_API_KEY` / `BREVO_API_KEY` | Optional | Outbound email provider (`EMAIL_FROM`, `EMAIL_FROM_NAME`) |
| `NEXT_PUBLIC_EMAIL_R2_DOMAIN` | Attachments | Public custom domain bound to your Cloudflare R2 bucket |

> Note: Resend magic-link sign-in was removed after `v1.1.5`. Use email/password or OAuth (GitHub, Google, LinuxDO). Multiple domains and Cloudflare zones can now be configured dynamically inside the admin dashboard.

## Option 1: Deploy on Vercel (Fastest Start)

1. Fork [oiov/wr.do](https://github.com/oiov/wr.do) and import the repository in Vercel.
2. Under **Settings → Environment Variables**, add `DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`, `NEXT_PUBLIC_APP_URL`, `BOOTSTRAP_ADMIN_EMAIL`, and `BOOTSTRAP_ADMIN_PASSWORD`.
3. Click **Deploy**. The build runs Prisma generation and bootstraps the admin account automatically.
4. Attach your custom domain in Vercel **Domains**, sign in as admin, and delete `BOOTSTRAP_ADMIN_PASSWORD` from Vercel environment variables.

## Option 2: Deploy with Docker Compose (Best for High Traffic)

Official images are published at `ghcr.io/oiov/wr.do/wrdo:main` (and `:latest`) with the GeoLite2 City database bundled for link analytics — no MaxMind license key required.

```bash
mkdir -p ~/wrdo && cd ~/wrdo
curl -fsSLO https://raw.githubusercontent.com/oiov/wr.do/main/docker-compose.yml
curl -fsSL https://raw.githubusercontent.com/oiov/wr.do/main/.env.example -o .env
```

Edit `.env` with your database URL, `AUTH_SECRET`, site URL, and bootstrap admin credentials, then start the stack:

```bash
docker compose pull
docker compose up -d
docker compose logs -f app
```

The app listens on port `3000`. After verifying your first admin login, remove `BOOTSTRAP_ADMIN_PASSWORD` from `.env` and recreate the container (`docker compose up -d --force-recreate`).

### Note on `NEXT_PUBLIC_*` Variables

Because Next.js compiles `NEXT_PUBLIC_*` into client bundles at build time, prebuilt GHCR images cannot change them via runtime `.env`. To customize public branding or public URLs at build time, clone the repo, populate `.env`, and run `docker build` or `pnpm build` yourself.

## Wire Up Cloudflare Email Worker & R2 Attachments

1. **Inbound Email Worker**: Follow the [WR.DO Cloudflare Email Worker docs](https://likedo.vercel.app/docs/developer/cloudflare-email-worker) to deploy the forwarding Worker, then point your domain's **Email Routing → Catch-all** rule to it.
2. **R2 Custom Domain**: In Cloudflare **R2 → Bucket → Settings → Custom Domains**, attach a public domain (such as `email-attachment.example.com`) and set `NEXT_PUBLIC_EMAIL_R2_DOMAIN` to that URL.
3. **SSL/TLS Mode**: Set Cloudflare **SSL/TLS → Overview** to **Full** or **Full (strict)** to avoid redirect loops.

## Local Development

```bash
git clone https://github.com/oiov/wr.do
cd wr.do
pnpm install
cp .env.example .env
pnpm postinstall
pnpm db:push
pnpm bootstrap-admin
pnpm dev
```

## Choosing Between WR.DO, Vmail, and Sink

| Project | Focus | Stack | Best Fit |
| --- | --- | --- | --- |
| **WR.DO** | Short links + email + subdomains + R2 storage + API | Next.js + PostgreSQL + Cloudflare | All-in-one multi-user domain platform |
| **[Vmail](/en/blog/deploy-vmail)** | Disposable email + REST API | Pure Cloudflare Workers + D1 | Zero-server temp mail without Postgres |
| **[Sink](/en/blog/sink-deploy)** | Fast short links + click analytics | Pure Cloudflare Workers + D1 + KV | Lightweight zero-server URL shortener |
