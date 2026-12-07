---
{
  "title": "Self-Host Vmail Temporary Email on Cloudflare Workers & D1 (v3.2 Guide)",
  "slug": "deploy-vmail",
  "description": "Deploy Vmail v3.2.x as a serverless self-hosted temporary email service using Cloudflare Workers, D1, Durable Objects, and Email Routing — with GitHub Actions, OAuth, and REST API.",
  "publishedAt": "2026-12-07T02:12:00.000Z",
  "updatedAt": "2026-12-07T02:12:00.000Z",
  "categories": ["Cloudflare", "Self-Hosting"],
  "cover": "/media/8b6f39dcaf041ab355b3.png",
  "faq": [
    {
      "question": "Does Vmail v3.2 still require Turso, Remix, Vercel, or Cloudflare Pages?",
      "answer": "No. Vmail v3.2 was rebuilt as a pure Cloudflare Workers + Cloudflare D1 + SQLite Durable Objects application. The Vite + React frontend is served directly from the same Worker, with no external database or VPS required."
    },
    {
      "question": "Do I need GitHub and Google OAuth just for anonymous temporary mailboxes?",
      "answer": "No. Anonymous mailbox creation and inbound email receiving only require four variables: D1_DATABASE_NAME, D1_DATABASE_ID, EMAIL_DOMAIN, and MAILBOX_TOKEN_SECRET. OAuth is only needed for user logins, API keys, outbound sending, and the admin dashboard."
    },
    {
      "question": "Why are inbound emails not showing up in my Vmail inbox?",
      "answer": "First check that Cloudflare Email Routing has a Catch-all rule sending mail to your Vmail Worker and that MX/TXT records are active. Second, starting in v3.2, inbound emails are only stored for active, non-expired mailboxes (up to 24 hours) — mail sent to uncreated random addresses is intentionally dropped."
    },
    {
      "question": "How do I grant myself admin access in Vmail?",
      "answer": "Vmail does not automatically promote the first signed-in user. Add your verified GitHub or Google email address to ADMIN_EMAILS (comma-separated for multiple admins), redeploy, and sign in to access /dashboard/admin."
    }
  ]
}
---

[Vmail](https://github.com/oiov/vmail) (live demo: [vmail.dev](https://vmail.dev)) is an open-source temporary email service I maintain. Starting with `v3.2` (verified at `v3.2.3`), it runs entirely on **Cloudflare Workers + Cloudflare D1 + SQLite Durable Objects** — replacing the older Turso + Remix + Vercel stack with a single serverless deployment and zero VPS overhead.

## Architecture Overview

- **Single Cloudflare Worker**: Handles inbound mail via Cloudflare Email Routing, serves the Vite + React UI as Static Assets, and exposes REST endpoints.
- **Cloudflare D1 + SQLite Durable Objects**: Stores mailboxes and messages in D1 while enforcing per-minute and daily rate limits in Durable Objects.
- **Anonymous by Default, Optional Accounts**: Visitors can generate disposable mailboxes immediately. Enabling GitHub and Google OAuth unlocks persistent user dashboards, 24-hour mailbox reactivation, REST API keys, outbound sending (Resend / MailChannels / Cloudflare), and `/dashboard/admin`.

## Prerequisites

1. A Cloudflare account with at least one domain managed by Cloudflare DNS.
2. A Cloudflare plan supporting Workers, D1, and SQLite Durable Objects.
3. Node.js `>= 22` and `pnpm` for local deployment (or skip local setup entirely with GitHub Actions).

## Option 1: Deploy from Your Machine

### 1. Clone and Prepare `.env`

```bash
git clone https://github.com/oiov/vmail
cd vmail
pnpm install --frozen-lockfile
cp .env.example .env
```

### 2. Create a D1 Database and Signing Secret

In the Cloudflare dashboard, open **Storage & Databases → D1 SQL Database**, create a database named `vmail`, and copy its **Database ID**.

Generate a 32+ character random secret for `MAILBOX_TOKEN_SECRET` (if you also enable OAuth and API keys, generate separate random secrets for each):

```bash
openssl rand -base64 48
```

Fill in the four required variables in `.env` (authenticate via `pnpm exec wrangler login` or set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`):

```bash
D1_DATABASE_NAME=vmail
D1_DATABASE_ID=your-d1-database-id
EMAIL_DOMAIN=mail.example.com
MAILBOX_TOKEN_SECRET=your-random-secret-at-least-32-chars
```

### 3. Validate and Deploy

```bash
pnpm setup:check
pnpm deploy
```

`pnpm setup:check` verifies required keys, secret entropy, and paired settings (such as Turnstile keys). `pnpm deploy` generates a gitignored `wrangler.deploy.toml`, runs checks and builds the frontend, applies pending D1 migrations, uploads secrets, and deploys the Worker.

## Option 2: Deploy with GitHub Actions

Fork [oiov/vmail](https://github.com/oiov/vmail), then add your secrets under **Settings → Secrets and variables → Actions** and run the `Deploy to Cloudflare` workflow:

- Required Secrets: `CF_API_TOKEN`, `CF_ACCOUNT_ID`, `D1_DATABASE_NAME`, `D1_DATABASE_ID`, `EMAIL_DOMAIN`, `MAILBOX_TOKEN_SECRET`.
- GitHub disallows secret names starting with `GITHUB_`, so GitHub OAuth credentials use `GH_OAUTH_CLIENT_ID` and `GH_OAUTH_CLIENT_SECRET` (see the [GitHub Actions tutorial](https://github.com/oiov/vmail/blob/main/docs/github-action-tutorial.md)).
- Outbound quotas (`SEND_USER_DAILY_LIMIT` default `10`, `SEND_GLOBAL_DAILY_LIMIT` default `100`) go under repository **Variables**, not Secrets.

## Connect Your Custom Domain & Email Routing

1. **Bind your web domain**: In your Worker's **Settings → Domains & Routes**, add your custom domain (for example `mail.example.com`). If OAuth is enabled, this must match `BETTER_AUTH_URL`.
2. **Enable Email Routing Catch-all**: Open **Email → Email Routing** on your email domain, add the automatic MX/TXT records, then edit the **Catch-all address** rule to **Send to a Worker** and select your Vmail Worker.

## Optional: OAuth, Outbound Sending & REST API

| Feature | Key Variables | Notes |
| --- | --- | --- |
| Auth & Admin | `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `API_KEY_SECRET`, `ADMIN_EMAILS` | Use distinct 32+ char secrets; `ADMIN_EMAILS` grants `/dashboard/admin` |
| OAuth Providers | `GITHUB_CLIENT_ID`/`SECRET`, `GOOGLE_CLIENT_ID`/`SECRET` | Callback URLs: `https://your-domain/api/auth/callback/github` and `/google` |
| OpenAPI | `ENABLE_OPENAPI=true` | Disabled by default; exposes interactive docs at `/api-docs` |
| Outbound Mail | `SEND_CHANNEL`, `SENDER_EMAIL`, `RESEND_API_KEY` (or `MAILCHANNELS_API_KEY`) | Supports `resend`, `mailchannels`, or `cloudflare` |
| Bot Protection | `TURNSTILE_KEY`, `TURNSTILE_SECRET` | Optional; configure both or leave both empty |

With `ENABLE_OPENAPI=true`, signed-in users can create up to 3 API keys (90-day expiry) at `/dashboard/keys` for automated QA or signup flows:

```bash
# Create a disposable mailbox
curl -X POST https://your-domain/api/v1/mailboxes \
  -H "X-API-Key: your-api-key" \
  -H "Content-Type: application/json"

# Fetch inbound messages
curl https://your-domain/api/v1/mailboxes/<mailbox-id>/messages \
  -H "X-API-Key: your-api-key"
```

## Local Development

Keep local development variables in `.dev.vars` rather than `.env`. Wrangler emulates D1 and Durable Objects locally:

```bash
cp .dev.vars.example .dev.vars
pnpm exec wrangler d1 migrations apply DB --local
pnpm dev
```

Visit `http://localhost:8787` (and optionally run `pnpm frontend:dev` in a second terminal for Vite HMR).

## Vmail vs. WR.DO vs. Sink

- **Only need serverless temporary email?** Use **Vmail** (pure Cloudflare Workers + D1). To understand Cloudflare's free limits before scaling, read [Cloudflare Workers Free Tier: What's Actually Free and How to Host Your First Tool](/en/blog/cloudflare-workers-free-tool).
- **Want short links + custom-domain email + subdomain management + R2 storage in one app?** Check out [Self-Host WR.DO with Vercel or Docker Compose](/en/blog/wr-do-step-by-step-deploy).
- **Only need a serverless URL shortener?** See [Deploy Sink URL Shortener on Cloudflare Workers + D1](/en/blog/sink-deploy).
